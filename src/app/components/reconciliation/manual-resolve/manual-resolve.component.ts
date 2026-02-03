import { Component, Input, OnInit } from "@angular/core";
import { FormBuilder, FormGroup, Validators } from "@angular/forms";
import { NgbActiveModal, NgbModal } from "@ng-bootstrap/ng-bootstrap";
import { CommonService } from 'src/app/shared/service/common.service';
import { environment } from "src/environments/environment";
import { NotificationService } from 'src/app/shared/service/notification.service';
import { ReconciliationManualResolveHistoryComponent } from "./manual-resolve-history/manual-resolve-history.component";
import { id } from "@swimlane/ngx-datatable";

@Component({
  selector: 'app-manual-resolve',
  templateUrl: './manual-resolve.component.html',
  styleUrls: ['./manual-resolve.component.scss']
})

export class ReconciliationManualResolveComponent implements OnInit {
  @Input() data: any;

  public updateTicketInfoForm: FormGroup;
  reissueHistoryDropdown: any[] = [];
  passengerInfo: any[] = [];
  reissueNo: number = -1;
  isChangedReissue: boolean = false;
  bookingInfoId: number = 0;

  constructor(
    private activeModal: NgbActiveModal,
    private formBuilder: FormBuilder,
    private commonService: CommonService,
    private notifyService: NotificationService,
    private modalService: NgbModal) { }

  createForm() {
    this.updateTicketInfoForm = this.formBuilder.group({
      pnr: [this.data.pnr, Validators.compose([Validators.required, Validators.minLength(6), Validators.maxLength(6)])],
      reissueNo: [this.reissueNo],
      pin: ['', Validators.required],
      remarks: ['']
    });
  }

  ngOnInit(): void {
    this.createForm();
    console.log('Ticket Info: ', this.data);
    this.getTicketingDetails();
  }

  public decline() {
    this.activeModal.close(false);
  }

  public accept() {
    this.activeModal.close(true);
  }

  public dismiss() {
    this.activeModal.dismiss();
  }

  getTicketingDetails() {
    const uniqueTransID1 = this.data.uniqueTransId;

    this.commonService.getData(environment.airTicketingDetails + '/' + uniqueTransID1 + '/' + 'Confirmed' + `?reissueNo=-1`).subscribe(
      (res: any) => {
        console.log('Response: ', res);
          this.passengerInfo = res.passengerInfo;
          this.bookingInfoId = res.ticketInfo.bookingId;
          this.updateTicketInfoForm.get('pnr').setValue(res.pnrInfo.pnr);

          if (this.reissueHistoryDropdown.length < 1 || this.reissueHistoryDropdown == null) {
            this.reissueHistoryDropdown = res.reissueHistoryDropdown;
          }

          if (this.isChangedReissue === false) {
            this.updateTicketInfoForm.get('reissueNo').setValue(this.reissueHistoryDropdown.length - 1);
          }
          else {
            this.updateTicketInfoForm.get('reissueNo').setValue(this.reissueNo);
            this.isChangedReissue = false;
          }        
      },
      error => {
        this.notifyService.showError('Something went wrong!', 'Error');
      }
    );
  }

  loadInitialData() {
    this.updateTicketInfoForm.controls.pnr.setValue(this.data.pnr);
    this.updateTicketInfoForm.controls.reissueNo.setValue(this.reissueNo);
  }

  onTicketNoChange(index, value) {
    this.passengerInfo[index].ticketNumbers = value;
  }

  reissueOnChange(event) {
    console.log('Reissue Event: ', event);

    if (this.reissueHistoryDropdown.length - 1 === event) {
      this.isChangedReissue = false;
      this.reissueNo = -1;
    } else {
      this.reissueNo = event;
      this.isChangedReissue = true;
    }

    this.getTicketingDetails();
  }

  submit() {
    if (!this.updateTicketInfoForm.get('pin').value) {
      return this.notifyService.showWarning('Please Insert Admin Pin!', 'Invalid Data');
    }

    if (!this.updateTicketInfoForm.get('remarks').value) {
      return this.notifyService.showWarning('Please Insert Remarks!', 'Invalid Data');
    }

    if (!this.updateTicketInfoForm.get('pnr').value) {
      return this.notifyService.showWarning('Please Insert Admin Pin!', 'Invalid Data');
    }

    const isDuplicateTicket = this.checkDuplicateTickets(this.passengerInfo);

    if(isDuplicateTicket === false){
      
      const obj = {
        uniqueTransId: this.data.uniqueTransId,
        pnr: this.updateTicketInfoForm.get('pnr').value,
        passengerList: this.passengerInfo,
        reissueNo: this.reissueNo,
        adminPin: this.updateTicketInfoForm.get('pin').value,
        bookingInfoId: this.bookingInfoId,
        reconciliationMismatchTicketsId: this.data.id,
        remarks: this.updateTicketInfoForm.get('remarks').value,
      }
      console.log('Object: ', obj);
      var url = '';
      if(this.data.reconciliationTypeId === 1){
        url = environment.manualResolveTicket;
      }
      else if(this.data.reconciliationTypeId === 2){
        url = environment.manualResolveRefund;
      }

      this.commonService.postData(url, obj).subscribe(
        (res: any) => {
          if (res.isSuccess === true) {
            this.accept();
            this.notifyService.showSuccess(res.message, 'Success');
          } else {
            this.notifyService.showError(res.message, 'Failed')
          }
        },
        error => {
          this.notifyService.showError('Something went wrong!', 'Error');
        });
  
      console.log('submitted');
    }
  }

  checkDuplicateTickets(passengerInfo: any[]) {
    const ticketNumbers = passengerInfo.map(pax => pax.ticketNumbers);
    const duplicates = ticketNumbers.filter((ticket, index) => ticketNumbers.indexOf(ticket) !== index);

    if (duplicates.length > 0) {
      return this.notifyService.showWarning(`Duplicate ticket numbers found: ${[...new Set(duplicates)].join(", ")}`, 'Duplicate Tickets');
    } else {
      console.log("No duplicate ticket numbers found.");
      return false;
    }
  }

  getManualResolveHistory(){
    const modalRef = this.modalService.open(ReconciliationManualResolveHistoryComponent, {
      size: 'xl',
      backdrop: 'static',
      scrollable: true
    });
    modalRef.componentInstance.uniqueTransId = this.data.uniqueTransId;
    modalRef.componentInstance.reissueNo = -1;

    modalRef.result.then(() => {
    });
  }
}