import { Component, Input, OnInit } from '@angular/core';
import { NgbActiveModal, NgbCalendar, NgbDateStruct } from '@ng-bootstrap/ng-bootstrap';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { NotificationService } from '../../../shared/service/notification.service';
import { CommonService } from '../../../shared/service/common.service';
import { NgxSpinnerService } from 'ngx-spinner';
import { environment } from '../../../../environments/environment';

@Component({
  selector: 'app-ticket-refund',
  templateUrl: './ticket-refund.component.html',
  styleUrls: ['./ticket-refund.component.scss']
})
export class TicketRefundComponent implements OnInit {

  @Input() title: string;
  @Input() btnOkText: string;
  @Input() btnCancelText: string;
  @Input() agentInfo: any;
  @Input() data: any;
  @Input() segmentInfos: any;
  @Input() passengerInfos: any;
  @Input() urlStatus: any;
  @Input() fromList: any;
  @Input() matchingValues: any;
  @Input() fareBreakdown: any;
  @Input() partialPaymentInfo: any;

  public refundForm: FormGroup;
  public ticketingPrice = 0;
  public additionalPrice = 0;
  currentItem: any;
  public adjustmentDate;
  public now = new Date();
  public agentCurrentBalance=0;
  currentDate: NgbDateStruct = { year: this.now.getFullYear(), month: this.now.getMonth() + 1, day: this.now.getDate() };
  totalReissueCharge = 0;
  originalTicketingPrice = 0;

  constructor(
    private activeModal: NgbActiveModal,
    private formBuilder: FormBuilder,
    private notifyService: NotificationService,
    private commonService: CommonService,
    private ngSpinner: NgxSpinnerService,
    private calendar: NgbCalendar,
  ) {
    this.createForm();
  }

  ngOnInit(): void {
    if (this.fromList !== undefined) {
      this.passengerInfos = null;
      this.data = null;
      this.segmentInfos = null;
      this.commonService.getData(environment.airTicketingDetails + '/' + this.fromList.uniqueTransID + '/' + 'Failed').subscribe(
        (res: any) => {
          this.passengerInfos = res.passengerInfo;
          this.data = res.ticketInfo;
          this.segmentInfos = res.segments;
          this.fareBreakdown = res.fareBreakdown;
          this.partialPaymentInfo = res.partialPaymentInfo;
          console.log(this.partialPaymentInfo);
          console.log(res);
          this.getAgentInfo(this.data.agentId);
        }, () => {
          this.notifyService.showError('No ticket found with ' + this.fromList.uniqueTransID, 'Please Try again!');
        });
    } else {
      this.InitialProcess();
    }
  }

  InitialProcess() {
    this.currentItem = this.data;
    let ticketNumbers = '';
    let ticketPrice = 0;
    let serviceCharge = 0;
    let cancelCharge = 0;
    let ticketIds = '';
    const currItem = this.data;

    if (currItem?.status === 'Void') {
      this.passengerInfos.forEach((item) => {
        ticketNumbers += item.ticketNumbers + ',';
        ticketIds += item.ticketId + ',';
        ticketPrice += Number(item.totalPrice);
        serviceCharge += Number(item.serviceCharge ?? 0);
        cancelCharge += Number(item.cancellationCharge ?? 0);
      });

      this.calculatePartialPayment();
    } else if (currItem?.status === 'Cancelled') {
      let adultCount = 0;
      let cnnCount = 0;
      let infCount = 0;
      let chdCount = 0;
      this.passengerInfos.forEach((item) => {
        if (item.ticketId === (this.fromList.id ?? this.fromList.ticketId)) {
          if (item.passengerType === 'ADT') {
            adultCount++;
          }
          if (item.passengerType === 'CNN') {
            cnnCount++;
          }
          if (item.passengerType === 'CHD') {
            chdCount++;
          }
          if (item.passengerType === 'INF') {
            infCount++;
          }
          ticketNumbers += item.ticketNumbers + ',';
          ticketIds += item.ticketId + ',';
          ticketPrice += Number(item.totalPrice);
          serviceCharge += Number(item.serviceCharge ?? 0);
          cancelCharge += Number(item.cancellationCharge ?? 0);
        }
      });
      this.totalReissueCharge = 0;
      if (adultCount > 0) {
        this.totalReissueCharge += adultCount * (this.fareBreakdown.find(x => x.passengerType === 'ADT')?.reissueCharge);
      }
      if (cnnCount > 0) {
        this.totalReissueCharge += cnnCount * (this.fareBreakdown.find(x => x.passengerType === 'CNN')?.reissueCharge);
      }
      if (chdCount > 0) {
        this.totalReissueCharge += chdCount * (this.fareBreakdown.find(x => x.passengerType === 'CHD')?.reissueCharge);
      }
      if (infCount > 0) {
        this.totalReissueCharge += infCount * (this.fareBreakdown.find(x => x.passengerType === 'INF')?.reissueCharge);
      }
    }
    this.refundForm.controls.ticketNumbers.setValue(ticketNumbers.substring(0, ticketNumbers.length - 1));
    this.refundForm.controls.ticketIds.setValue(ticketIds.substring(0, ticketIds.length - 1));
    console.log('Ticket Price', ticketPrice);
    this.ticketingPrice = ticketPrice - this.totalReissueCharge;

    this.calculatePartialPayment();

    this.refundForm.controls.amount.setValue(this.ticketingPrice - cancelCharge - serviceCharge + this.totalReissueCharge);
    this.refundForm.controls.cancellationCharge.setValue(cancelCharge);
    this.refundForm.controls.serviceCharge.setValue(serviceCharge);
    this.refundForm.controls.additionalPrice.setValue(this.totalReissueCharge);
    this.additionalPrice = this.totalReissueCharge;

    this.refundForm.controls.remarks.setValue(this.data.refundRemarks);
    this.refundForm.controls.transactionId.setValue(this.data.uniqueTransID);
    this.refundForm.controls.pnr.setValue(this.data.pnr);
    this.adjustmentDate = this.calendar.getToday();
    this.refundForm.controls.adjustmentDate.setValue(this.adjustmentDate);
    this.refundForm.controls.agentId.setValue(this.agentInfo.id);
  }

  calculatePartialPayment() {
    if (this.partialPaymentInfo != null
      && this.partialPaymentInfo?.bookingId !== null
      && this.partialPaymentInfo?.bookingId !== undefined
      && this.partialPaymentInfo?.isApplied === true
      && (this.partialPaymentInfo.isFullPaid !== true || (this.partialPaymentInfo.dueAmount ?? 0) > 1)
    ) {
      this.originalTicketingPrice = this.ticketingPrice;
      console.log('Original Price', this.originalTicketingPrice);
      this.ticketingPrice = Math.floor(this.ticketingPrice / 100 * this.partialPaymentInfo.percentage);
    }
  }

  createForm() {
    this.refundForm = this.formBuilder.group({
      agentId: [null],
      pnr: [null],
      transactionId: [null],
      ticketNumbers: [null],
      ticketIds: [null],
      serviceCharge: [0],
      cancellationCharge: [0],
      additionalPrice: [0],
      reissueCharge: [0],
      amount: [0],
      isInstantAdjustment: [true],
      adjustmentDate: [null, Validators.required],
      remarks: ['']
    });
  }

  onChargeChange() {
    const serviceCharge = this.refundForm.controls.serviceCharge.value;
    const cancellationCharge = this.refundForm.controls.cancellationCharge.value;
    const reissueCharge = this.refundForm.controls.reissueCharge.value;
    const additionalPrice = this.refundForm.controls.additionalPrice.value;

    this.refundForm.controls.amount.setValue(this.ticketingPrice - (serviceCharge >= 0 ? serviceCharge : 0)
      - (cancellationCharge >= 0 ? cancellationCharge : 0) - (reissueCharge >= 0 ? reissueCharge : 0) +
      (additionalPrice >= 0 ? additionalPrice : 0));

    this.refundForm.controls.serviceCharge.setValue(serviceCharge >= 0 ? serviceCharge : 0);
    this.refundForm.controls.cancellationCharge.setValue(cancellationCharge >= 0 ? cancellationCharge : 0);
    this.refundForm.controls.reissueCharge.setValue(reissueCharge >= 0 ? reissueCharge : 0);
    this.refundForm.controls.additionalPrice.setValue(additionalPrice >= 0 ? additionalPrice : 0);
  }

  onIsInstantAdjustmentChange(event) {
    if (event.target.checked === true) {
      const currentDate = this.calendar.getToday();
      this.refundForm.controls.adjustmentDate.setValue(currentDate);
    } else {
      const currentDate = this.calendar.getToday();
      const nextDate = this.calendar.getNext(this.calendar.getToday(), 'd', 1);
      this.refundForm.controls.adjustmentDate.setValue(nextDate);
    }
  }

  onAdjustmentDateChange(event) {
    const currentDate = this.calendar.getToday();
    if (event?.day + '' + event?.month + '' + event?.year === currentDate.day + '' + currentDate.month + '' + currentDate.year) {
      this.refundForm.controls.isInstantAdjustment.setValue(true);
    } else {
      this.refundForm.controls.isInstantAdjustment.setValue(false);
    }
  }

  onClickRefundSubmit() {
    const adjustmentDate = this.refundForm.controls.adjustmentDate.value;

    if (adjustmentDate.date < {
      year: this.now.getFullYear(),
      month: this.now.getMonth() + 1,
      day: this.now.getDate()
    }) {
      this.notifyService.showWarning('Adjustment Date Is Not Valid', 'Invalid Data');
    } else if (this.refundForm.controls.amount.value < 0) {
      this.notifyService.showWarning('Can Not Charge More Than Ticket Price', 'Invalid Data');
    } else {
      const sendObj = {
        agentId: this.refundForm.controls.agentId.value,
        uniqueTransID: this.refundForm.controls.transactionId.value,
        pnr: this.refundForm.controls.pnr.value,
        ticketNumber: this.refundForm.controls.ticketNumbers.value,
        ticketIds: this.refundForm.controls.ticketIds.value,
        cancellationCharge: this.refundForm.controls.cancellationCharge.value,
        serviceCharge: this.refundForm.controls.serviceCharge.value ?? 0,
        reissueCharge: this.refundForm.controls.reissueCharge.value ?? 0,
        additionalPrice: this.refundForm.controls.additionalPrice.value ?? 0,
        amount: this.refundForm.controls.amount.value,
        isInstantAdjustment: this.refundForm.controls.isInstantAdjustment.value,
        adjustmentDate: adjustmentDate.year + '/' + adjustmentDate.month + '/' + adjustmentDate.day,
        remarks: this.refundForm.controls.remarks.value ?? ''
      };

      this.commonService.postData(environment.ticketRefundProcess, sendObj).subscribe(
        (res: any) => {
          if (res.isSuccess) {
            this.notifyService.showSuccess('Refund Adjusted Successfully', 'Success!');
            this.activeModal.close(true);
          } else {
            this.notifyService.showError(res.message, 'Error');
          }
        },
        (error) => {
          this.ngSpinner.hide();
          if (error.status === 400) {
            this.notifyService.showError(error.error, 'error');
          } else {
            this.notifyService.showError('Refund Request was unsuccessful', 'Error');
          }
        }
      );
    }
  }

  getAgentInfo(agentId) {
    this.commonService.getData(environment.agentInfo + '/' + agentId).subscribe(
      (res: any) => {
        this.agentInfo = res;
        this.InitialProcess();
      });
  }

  public decline() {
    this.activeModal.close(false);
  }

}
