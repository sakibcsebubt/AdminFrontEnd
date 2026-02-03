import {Component, Input, OnInit} from '@angular/core';
import {FormBuilder, FormGroup, Validators} from '@angular/forms';
import {NgbActiveModal} from '@ng-bootstrap/ng-bootstrap';
import {DatePipe} from '@angular/common';
import {NotificationService} from '../../../shared/service/notification.service';
import {CommonService} from '../../../shared/service/common.service';
import {environment} from '../../../../environments/environment';

@Component({
  selector: 'app-process-ticket-direct',
  templateUrl: './process-ticket-direct.component.html',
  styleUrls: ['./process-ticket-direct.component.scss']
})


export class ProcessTicketDirectComponent implements OnInit {

  @Input() title: string;
  @Input() btnOkText: string;
  @Input() btnCancelText: string;
  @Input() passengerList: any;
  @Input() pnr: any;
  @Input() isPaid: boolean;


  public modalForm: FormGroup;
  public passengerEditedList = [];
  isPageLoading = 0;
  ticketStatus = false;

  constructor(
    private activeModal: NgbActiveModal,
    private datePipe: DatePipe,
    private formBuilder: FormBuilder,
    private notifyService: NotificationService,
    private commonService: CommonService,
  ) {
    this.createForm();
  }

  ngOnInit(): void {

    console.log(this.passengerList);
    this.createForm();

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
      pnr: [''],
      transactionId: [''],
      ticketNumbers: [''],
      isticketStatus: [false]
    });
  }

  ticketNumberChange(event, ticketId) {
    console.log(event, ticketId);
    console.log(this.passengerList);
    this.passengerEditedList.find(x => x.ticketId === ticketId).ticketNumbers = event.target.value;
    console.log(this.passengerEditedList);
  }

  onSubmit() {
    if (this.modalForm.valid) {
      if (this.passengerEditedList.find(x => !x.ticketNumbers || x.ticketNumbers.trim() === '')) {
        this.notifyService.showWarning('Please Insert Ticket Number(s). One or More Ticket Number Is Empty', 'Invalid Data!');
        return;
      } else if (this.modalForm.controls.pnr.value.trim() === '') {
        this.notifyService.showWarning('Please Insert PNR', 'Invalid Data!');
        return;
      } else if (this.modalForm.controls.pnr.value.trim().length < 6) {
        this.notifyService.showWarning('PNR Must Be Equal Or Greater Than 6 Character In Length', 'Invalid Data!');
        return;
      } else {
        console.log(this.modalForm.value);
        this.passengerEditedList.forEach(item => {
          item.pnr = this.modalForm.controls.pnr.value;
        });
        console.log(this.passengerEditedList);

        this.commonService.postData(environment.ticketOrderDirectProcessList, this.passengerEditedList).subscribe(
          (res: any) => {
            if (res.isSuccess) {
              this.notifyService.showSuccess('Operation Successful', 'Success!');
              this.activeModal.close(true);
            } else {
              this.notifyService.showError('Operation Failed', 'Please Try again!');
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

  pnrChange(data) {
    this.modalForm.controls.pnr.setValue(data.toUpperCase());
    (document.getElementById('pnr') as HTMLInputElement).value = this.modalForm.controls.pnr.value;
  }

  disableField(checked) {
    this.ticketStatus = checked;
    console.log(this.ticketStatus);
  }
}
