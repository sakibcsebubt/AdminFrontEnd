import { Component, Input, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
import { NotificationService } from '../../../shared/service/notification.service';
import { CommonService } from '../../../shared/service/common.service';
import { environment } from '../../../../environments/environment';
import { ClientSettings } from 'src/settings/clientSettings';

@Component({
  selector: 'app-process-ticket',
  templateUrl: './process-ticket.component.html',
  styleUrls: ['./process-ticket.component.scss']
})
export class ProcessTicketComponent implements OnInit {

  @Input() title: string;
  @Input() btnOkText: string;
  @Input() btnCancelText: string;
  @Input() passengerList: any;
  @Input() pnr: any;
  @Input() isPaid: boolean;

  client: ClientSettings = new ClientSettings();
  clientInfo: any;
  public modalForm: FormGroup;
  public passengerEditedList = [];
  public partialpaymentStatus: any;
  public noteforPartialPayment: string = '';
  public isEligible: boolean = false;
  public ledgerReport = [];
  agentPartialPaymentLimit: any;
  partialPaymentInfo: any;
  agentId = 0;

  constructor(
    private activeModal: NgbActiveModal,
    private formBuilder: FormBuilder,
    private notifyService: NotificationService,
    private commonService: CommonService,
  ) {
    this.createForm();
  }

  ngOnInit(): void {
    this.clientInfo = this.client.getClientInfo();
    console.log('passenger list showing: ', this.passengerList);

    this.commonService.getData(environment.getPartialinfobyUniquetransId + '?UniqueTransId=' + this.passengerList[0]?.uniqueTransID).subscribe(
      (res: any) => {
        this.partialPaymentInfo = res;
        this.partialpaymentStatus = this.partialPaymentInfo?.isApplied ?? false;
        this.isEligible = this.partialPaymentInfo?.isEligible ?? false;
        console.log('eligibility status ', this.isEligible)
        console.log('Paid status ', this.isPaid)
        // if (this.isEligible === true && this.isPaid === false) {
        if (this.isEligible === true && ((this.partialPaymentInfo?.dueAmount ?? 0) > 0)) {
          this.modalForm.controls.paymentType.setValue('PartialPayment')
          console.log('Due Amount Exists.')
          this.agentId = this.partialPaymentInfo?.agentId ?? 0;
          this.getAgentPartialPaymentLimit();
        }
        else {
          this.modalForm.controls.paymentType.setValue('FullPayment')
        }
        console.log(this.partialPaymentInfo, 'Partal payment information');
        if (this.partialpaymentStatus) {
          this.noteforPartialPayment = `This PNR tried with Partial Payment. Your paid Amount: ${this.partialPaymentInfo?.paidAmount ?? 0}`;
        }
      }, () => {
        this.notifyService.showError('No ticket found with ' + this.passengerList[0]?.uniqueTransID ?? "", 'Please Try again!');
      });

    let bookingid = this.passengerList[0]?.bookingId ?? 0;

    console.log('booking id from prev data ...', bookingid)
    this.GetLedger(bookingid, this.pnr);
    this.passengerList.map((item) => {
      if (item.ticketStatus !== 'Confirmed') {
        this.passengerEditedList.push({
          passengerId: item.paxId,
          agentId: item.agentId,
          oldTicketNumbers: item.ticketNumbers ?? '',
          ticketNumbers: item.ticketNumbers,
          pnr: this.pnr,
          uniqueTransID: item.uniqueTransID,
          ticketStatus: item.ticketStatus ?? '',
          ticketId: item.ticketId ?? 0
        });
      }
    });
  }

  createForm() {
    this.modalForm = this.formBuilder.group({
      bookingId: [null],
      agentId: [null],
      pnr: [this.pnr, Validators.compose([Validators.maxLength(6), Validators.minLength(6)])],
      transactionId: [''],
      ticketNumbers: [''],
      paymentType: ['FullPayment']
    });
  }

  GetpassengerInfos(ids, agentId, pnr, uniqueTransID) {
    this.passengerEditedList = [];
    this.commonService.getData(environment.passengerListByIds + '/' + ids + '/' + uniqueTransID).subscribe(
      (res: any) => {
        this.passengerList = res.passengers;
        console.log(res.passengers);
        this.passengerList.map((item) => {
          if (item.ticketStatus !== 'Confirmed') {
            this.passengerEditedList.push({
              passengerId: item.paxId,
              agentId,
              oldTicketNumbers: item.ticketNumbers ?? '',
              ticketNumbers: item.ticketNumbers,
              pnr,
              uniqueTransID,
              ticketStatus: item.ticketStatus ?? '',
              ticketId: item.ticketId ?? 0
            });
          }
        });
      }
    );
  }

  ticketNumberChange(event, ticketId) {
    console.log(event, ticketId);
    console.log(this.passengerList);
    this.passengerEditedList.find(x => x.ticketId === ticketId).ticketNumbers = event.target.value;
    console.log(this.passengerEditedList);
  }

  onSubmit() {
    if (this.modalForm.valid) {
      if (this.passengerEditedList.find(x => !x.ticketNumbers || x.ticketNumbers === '')) {
        this.notifyService.showWarning('Please Insert Ticket Number(s). One or More Ticket Number Is Empty', 'Invalid Data!');
      } else {
        console.log(this.modalForm.value);
        this.passengerEditedList.forEach(item => {
          // item.pnr = this.modalForm.controls.pnr.value;
          item.pnr = this.pnr;
        });
        console.log(this.passengerEditedList, 'cHECK PNR FOR PASSANGER LIST ');

        this.commonService.postData(environment.ticketOrderProcessList + `?paymentType=${this.modalForm.controls.paymentType.value}`, this.passengerEditedList).subscribe(
          (res: any) => {
            if (res.isSuccess) {
              this.notifyService.showSuccess('Operation Successful', 'Success!');
              this.activeModal.close(true);
            } else {
              this.notifyService.showError(res.message, 'Please Try again!');
            }
          },
          error => {
            this.notifyService.showWarning('Data not updated..', 'Fail!');
          }
        );
      }
    } else {
      this.notifyService.showWarning('Look for Red Messages', 'Invalid Data');
    }
  }

  public decline() {
    this.activeModal.close(false);
  }

  GetLedger(bookingId, pnr) {
    this.commonService.getData(environment.globalSearchLedger + '?BookingId=' + bookingId + '&Pnr=' + pnr)
      .subscribe((res: any) => {
        if (res.isSuccess === true) {
          this.ledgerReport = res.data;
        } else {
          this.ledgerReport = [];
        }
      }, () => {
        this.notifyService.showError('Something Went Wrong', 'Error');
      })
  }

  getAgentPartialPaymentLimit() {
    this.commonService.getData(environment.partialPaymentApplicationList + `?status=Approved&pageSize=1&currentPageNumber=1&agentId= ${this.agentId}`)
      .subscribe((res: any) => {
        if (res.isSuccess === true) {
          this.agentPartialPaymentLimit = res.data.data;
          console.log('agent partial payment limit', this.agentPartialPaymentLimit);
        } else {
          this.notifyService.showError('Something Went Wrong loading agent partial payment limit', 'Fail');
        }
      }, () => {
        this.notifyService.showError('Something Went Wrong loading agent partial payment limit', 'Error');
      })
  }
}
