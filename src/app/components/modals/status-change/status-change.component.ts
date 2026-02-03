import { Component, Input, OnInit } from '@angular/core';
import { NgbActiveModal, NgbCalendar } from '@ng-bootstrap/ng-bootstrap';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { environment } from '../../../../environments/environment';
import { NotificationService } from '../../../shared/service/notification.service';
import { CommonService } from '../../../shared/service/common.service';
import { Router } from '@angular/router';

@Component({
  selector: 'app-status-change',
  templateUrl: './status-change.component.html',
  styleUrls: ['./status-change.component.scss']
})
export class StatusChangeComponent implements OnInit {

  @Input() title: string;
  @Input() btnOkText: string;
  @Input() btnCancelText: string;
  @Input() data: any;
  @Input() passengerInfos: any;
  @Input() segmentInfos: any;
  @Input() urlStatus: any;
  @Input() fromList: any;

  public changeStatusForm: FormGroup;
  public agentCurrentBalance = 0;

  public currentItem = null;
  public currentStatus;
  public changeStatusList = [];
  public adminPin = '';
  public selectedPassengerList = [];
  public totalPrice = 0;

  public newBasePrice = 0;
  public newTax = 0;
  public newTicketingPrice = 0;
  public totalBasePrice = 0;
  public totalTax = 0;
  OriginalSelectedPassengerList = [];
  loadingTitle = 'Please Wait. Loading Data';

  pnrInfo: any = null;

  // Void_Ticket_Auto_Refund
  autoRefund = false;
  refundForm: FormGroup;
  ticketingPrice = 0;
  adjustmentDate;

  // End

  constructor(
    private activeModal: NgbActiveModal,
    private formBuilder: FormBuilder,
    private notifyService: NotificationService,
    private commonService: CommonService,
    private router: Router,
    private calendar: NgbCalendar
  ) {
  }

  ngOnInit(): void {
    if (this.fromList !== undefined) {
      this.passengerInfos = null;
      this.data = null;
      this.segmentInfos = null;
      this.pnrInfo = null;
      this.commonService.getData(environment.airTicketingDetails + '/' + this.fromList.uniqueTransID + '/' + 'Confirmed').subscribe(
        (res: any) => {
          this.passengerInfos = res.passengerInfo;
          this.data = res.ticketInfo;
          this.pnrInfo = res.pnrInfo;
          console.log('pnrInfo', this.pnrInfo);
          this.segmentInfos = res.segments;
          this.InitialProcess();
        },
        () => {
          this.notifyService.showError('No ticket found with ' + this.fromList.uniqueTransID, 'Please Try again!');
        }
      );
    } else {
      this.InitialProcess();
    }
  }

  getAgentById(id) {
    console.log('Agent ID: ', id)

    this.commonService.getData(environment.getAgentCurrentBalanceById + `?agentId=${id}`).subscribe(
      (res: any) => {

        this.agentCurrentBalance = res?.data;

      });
  }

  InitialProcess() {
    console.log('agent Id', this.data.agentId);
    this.getAgentById(this.data.agentId);
    console.log('passenger info', this.passengerInfos);
    console.log('this.data', this.data);
    this.createForm();
    this.currentItem = this.data;
    if (this.data?.statusFor === 'Booking') {
      if (this.data?.status === 'Booked') {
        this.changeStatusList = [
          { id: 'BookingCancelled', name: 'Booking Cancelled' },
          { id: 'TicketConfirmed', name: 'Ticket Confirmed' },
        ];
      } else if (this.data?.status === 'Failed') {
        this.changeStatusList = [
          { id: 'TicketConfirmed', name: 'Ticket Confirmed' },
        ];
      } else if (this.data?.status === 'Cancelled') {
        this.changeStatusList = [
          { id: 'BookingConfirmed', name: 'Booking Confirmed' },
          { id: 'BookingExpired', name: 'Booking Expired' },
        ];
      }
    } else if (this.data?.statusFor === 'Ticket') {
      console.log(this.data?.isPartiallyCanceled);
      if (this.data?.status === 'Issued') {
        this.changeStatusList = [
          { id: 'TicketCancelled', name: 'Ticket Cancelled' },
          { id: 'TicketVoid', name: 'Ticket Void' },
        ];
        // if (this.data?.isReissued === true || this.data?.isPartiallyCanceled === true) {
        if (this.data?.isReissued === true) {
          this.changeStatusList = [
            { id: 'TicketCancelled', name: 'Ticket Cancelled' },
          ];
        }
      } else if (this.data?.status === 'Cancelled') {
        this.changeStatusList = [
          { id: 'TicketConfirmed', name: 'Ticket Reissue' },
        ];
      } else if (this.data?.status === 'Failed') {
        this.changeStatusList = [
          { id: 'TicketConfirmed', name: 'Ticket Confirmed' },
        ];
      } else if (this.data?.status === 'Confirmed' && (this.data?.ticketType === 'Manual' || this.data?.ticketType === 'Import')) {
        this.changeStatusList = [
          { id: 'TicketCancelled', name: 'Ticket Cancelled' },
        ];
      }

      this.totalBasePrice = 0;
      this.totalPrice = 0;
      this.totalBasePrice = 0;
      this.newBasePrice = 0;
      this.newTax = 0;
      this.newTicketingPrice = 0;
      this.selectedPassengerList = [];

      this.passengerInfos.forEach(item => {
        this.totalBasePrice += item.basePrice;
        this.totalTax += item.tax;
        this.totalPrice += item.totalPrice;
      });
      this.newBasePrice = this.totalBasePrice;
      this.newTax = this.totalTax;
      this.OriginalSelectedPassengerList = this.selectedPassengerList;
    }
    this.changeStatusForm.controls.pnr.setValue(this.currentItem?.pnr);
    this.getUserAdminPin();
    this.createRefundForm();
  }

  public decline() {
    this.activeModal.close(false);
  }

  getUserAdminPin() {
    this.commonService.getData(environment.adminpinByUser).subscribe(
      (res: any) => {
        this.adminPin = res?.pin;
      });
  }

  createForm() {
    this.changeStatusForm = this.formBuilder.group({
      id: [0],
      uniqueTransID: [this.data?.uniqueTransID],
      status: [null],
      remarks: [''],
      pin: [''],
      payMode: [false],
      pnr: ['', Validators.compose([Validators.required, Validators.minLength(6)])],
      cancelFromApi: [true, Validators.required],
      newPnr: [this.data?.pnr],
      newAirlinePnr: [this.data?.airlinePNRs],
    });
  }

  createRefundForm() {
    this.refundForm = this.formBuilder.group({
      agentId: [null],
      pnr: [null],
      transactionId: [null],
      ticketNumbers: [null],
      ticketIds: [null],
      serviceCharge: [0],
      cancellationCharge: [0],
      amount: [0],
      isInstantAdjustment: [true],
      adjustmentDate: [null, Validators.required],
      remarks: ['']
    });
  }

  statusOnChangeBooking(event) {
    this.currentStatus = event;
  }

  statusOnChangeTicket(event) {
    this.currentStatus = event;
    if (event === 'TicketVoid') {
      this.OriginalSelectedPassengerList = this.selectedPassengerList;
      this.selectedPassengerList = this.passengerInfos;
      this.VoidTicketRefundProcess();
    } else {
      if (event === 'TicketCancelled') {
        this.selectedPassengerList = [];
      } else {
        this.selectedPassengerList = this.OriginalSelectedPassengerList;
      }
    }
    this.newTicketingPrice = 0;
    this.passengerInfos.forEach(x => {
      this.newTicketingPrice += x.totalPrice;
    });
    this.selectedPassengerList.forEach(x => {
      this.newTicketingPrice -= x.totalPrice;
    });
  }

  onRBDChange(index, value) {
    this.segmentInfos[index].bookingCode = value;
  }

  onTicketNoChange(index, value) {
    this.passengerInfos[index].ticketNumbers = value;
  }

  onBookingChangeStatusSubmit() {
    if (this.currentStatus === 'TicketConfirmed' && this.passengerInfos.find(x => !x.ticketNumbers)) {
      this.notifyService.showWarning('Please Insert Ticket Number(s), One or More Ticket Does Not Have Ticket Number', 'Invalid Data');
      return;
    }

    if (!this.changeStatusForm.get('pin').value) {
      this.notifyService.showWarning('Please Insert Admin Pin!', 'Invalid Data');
    } else if ((this.currentStatus === 'BookingConfirmed' || this.currentStatus === 'TicketConfirmed')
      && !this.changeStatusForm.get('pnr').value) {
      this.notifyService.showWarning('Please Insert PNR!', 'Invalid Data');
    }
    // else if (this.currentStatus === 'TicketConfirmed' && this.segmentInfos.find(x => !x.bookingCode)) {
    //   this.notifyService.showWarning('Please Insert RBD, One or More Ticket Does Not Have RBD', 'Invalid Data');
    // } 
    else if (this.changeStatusForm.get('pnr').value?.length !== 6) {
      this.notifyService.showWarning('PNR Must Be 6 Digit', 'Invalid PNR');
    }
    // else if (this.currentStatus === 'TicketConfirmed' && this.passengerInfos.find(x => !x.ticketNumbers)) {
    //   this.notifyService.showWarning('Please Insert Ticket Number(s), One or More Ticket Does Not Have Ticket Number', 'Invalid Data');
    // } 
    // else if (this.currentStatus === 'TicketConfirmed' && this.changeStatusForm.get('payMode').value === null) {
    //   this.notifyService.showWarning('Please Select A pay Mode!', 'Invalid Data');
    // } 
    else {
      // let status = false;
      // console.log(this.currentStatus);
      // if (this.currentStatus !== 'BookingCancelled' && this.currentStatus !== 'BookingExpired') {
      //   this.passengerInfos.forEach(item => {
      //     const passengerList = this.passengerInfos.filter(x => x.ticketNumbers === item.ticketNumbers);
      //     if (passengerList.length > 1) {
      //       status = true;
      //     }
      //   });
      //   if (status) {
      //     console.log(this.passengerInfos);
      //     this.notifyService.showWarning('Please Insert Different Ticket Number.', 'Invalid Data!');
      //     return;
      //   }
      // }
      if (this.changeStatusForm.controls.pin.value === this.adminPin) {
        if (this.changeStatusForm.controls.status.value == null) {
          this.notifyService.showWarning('Please select status.', 'Invalid Data!');
          return;
        }
        this.changeStatusForm.controls.uniqueTransID.setValue(this.currentItem?.uniqueTransID);

        const sendObj = {
          id: this.changeStatusForm.controls.id.value,
          uniqueTransID: this.currentItem?.uniqueTransID,
          status: this.changeStatusForm.controls.status.value,
          remarks: this.changeStatusForm.controls.remarks.value,
          payMode: this.changeStatusForm.controls.payMode.value ?? false,
          pnr: this.changeStatusForm.controls.pnr.value,
          passengerList: this.passengerInfos,
          segmentList: this.segmentInfos,
          cancelFromApi: this.changeStatusForm?.controls?.cancelFromApi?.value ?? true
        };
        console.log('apistate',)
        this.commonService.putData(environment.airTicketingChangeStatus, sendObj).subscribe(
          (res: any) => {
            if (res.isSuccess === true) {
              this.notifyService.showSuccess('Status has been changed.', 'Success');
              this.activeModal.close(true);
            } else {
              this.notifyService.showError(res.message, 'Error');
            }
          },
          (error) => {
            this.notifyService.showError('Status not changed Error Occurred.', 'Please Try again!');
          }
        );
      } else {
        this.notifyService.showWarning('Invalid Pin!', 'Please Try again');
      }
    }
  }

  onTicketChangeStatusSubmit() {
    if (!this.changeStatusForm.get('pin').value) {
      this.notifyService.showWarning('Please Insert Admin Pin!', 'Invalid Data');
    } else if ((this.currentStatus === 'BookingConfirmed' || this.currentStatus === 'TicketConfirmed')
      && !this.changeStatusForm.get('pnr').value) {
      this.notifyService.showWarning('Please Insert PNR!', 'Invalid Data');
    } else if (this.currentStatus === 'TicketConfirmed' && this.selectedPassengerList.find(x => !x.ticketNumbers)) {
      this.notifyService.showWarning('Please Insert Ticket Number(s), One or More Ticket Does Not Have Ticket Number', 'Invalid Data');
    } else if (!this.selectedPassengerList || this.selectedPassengerList.length < 1) {
      this.notifyService.showWarning('You Did Not Select Any Ticket To Precess!!', 'Slow Down!');
    } else {
      if (this.changeStatusForm.controls.pin.value === this.adminPin) {
        if (this.changeStatusForm.controls.status.value === null) {
          this.notifyService.showWarning('Please select status.', 'Invalid Data!');
          return;
        }
        if (this.autoRefund === true) {
          if (this.refundForm.controls.amount.value < 0) {
            this.notifyService.showWarning('Total Refund Can Not Be More Than Ticket Price', 'Invalid Data');
            return;
          }
        }
        let refundInfo = null;
        const adjustmentDate = this.refundForm.controls.adjustmentDate.value;
        if (this.autoRefund === true) {
          refundInfo = {
            agentId: this.refundForm.controls.agentId.value,
            uniqueTransID: this.refundForm.controls.transactionId.value,
            pnr: this.refundForm.controls.pnr.value,
            ticketNumber: this.refundForm.controls.ticketNumbers.value,
            ticketIds: this.refundForm.controls.ticketIds.value,
            cancellationCharge: this.refundForm.controls.cancellationCharge.value,
            serviceCharge: this.refundForm.controls.serviceCharge.value ?? 0,
            amount: this.refundForm.controls.amount.value,
            isInstantAdjustment: this.refundForm.controls.isInstantAdjustment.value,
            adjustmentDate: adjustmentDate.year + '/' + adjustmentDate.month + '/' + adjustmentDate.day,
            remarks: this.refundForm.controls.remarks.value ?? ''
          };
        }
        this.changeStatusForm.controls.uniqueTransID.setValue(this.currentItem?.uniqueTransID);
        const sendObj = {
          id: this.changeStatusForm.controls.id.value,
          uniqueTransID: this.currentItem?.uniqueTransID,
          status: this.changeStatusForm.controls.status.value,
          remarks: this.changeStatusForm.controls.remarks.value,
          payMode: this.changeStatusForm.controls.payMode.value,
          pnr: this.changeStatusForm.controls.pnr.value,
          basePrice: this.newBasePrice,
          tax: this.newTax,
          totalPrice: this.newTicketingPrice,
          passengerList: this.selectedPassengerList,
          refund: this.autoRefund,
          refundInfo,
          newPnr: this.changeStatusForm.controls.newPnr.value,
          newAirlinePnr: this.changeStatusForm.controls.newAirlinePnr.value,
        };
        this.commonService.putData(environment.airTicketingChangeStatus, sendObj).subscribe(
          (res: any) => {
            if (res.isSuccess === true) {
              this.notifyService.showSuccess('Status has been changed.', 'Success');
              this.activeModal.close(this.fromList !== undefined ? true : false);
              this.router.navigate(['/reports/airticketing/All']);
            } else {
              if (res.status) {
                this.commonService.MessageHandler(res);
              } else {
                this.notifyService.showError(res.message, 'Error');
              }
            }
          },
          () => {
            this.notifyService.showError('Status not changed Error Occurred.', 'Please Try again!');
          });
      } else {
        this.notifyService.showWarning('Invalid Pin!', 'Please Try again');
      }
    }
  }

  IfPassengerChecked(data): boolean {
    return this.selectedPassengerList.find(x => x.ticketId === data.ticketId);
  }

  onTicketNoChecked(i, value, data) {
    const selectionStatus = this.changeStatusForm.get('status').value;
    if (value) {
      const adultPassengers = this.passengerInfos.filter(x => x.passengerType === 'ADT');
      const adultPassengersInSelectedList = this.selectedPassengerList.filter(x => x.passengerType === 'ADT');
      const infPassengers = this.passengerInfos.filter(x => x.passengerType === 'INF');
      const infPassengersInSelectedList = this.selectedPassengerList.filter(x => x.passengerType === 'INF');
      const unselectedInfCount = infPassengers?.length - (infPassengersInSelectedList?.length + (data.passengerType === 'INF' ? 1 : 0));
      const unselectedAdtCount = adultPassengers?.length - (adultPassengersInSelectedList?.length + (data.passengerType === 'ADT' ? 1 : 0));
      const difference = unselectedInfCount - unselectedAdtCount;
      if ((data.passengerType === 'ADT' || data.passengerType === 'INF') && difference > 0 && selectionStatus === 'TicketCancelled') {
        const box = document.getElementById('passenger' + data.ticketId) as HTMLInputElement;
        box.checked = false;
        this.notifyService.showWarning('Number Of Infant Can\'t Be More Than Number Of Adult. First Select Infant For Cancellation', 'Friendly Advise');
      } else {
        this.newBasePrice = this.newBasePrice - data.basePrice;
        this.newTax = this.newTax - data.tax;
        this.newTicketingPrice = this.newTicketingPrice - data.totalPrice;
        this.selectedPassengerList.push(data);
      }
    } else {
      const adultPassengers = this.passengerInfos.filter(x => x.passengerType === 'ADT');
      const adultPassengersInSelectedList = this.selectedPassengerList.filter(x => x.passengerType === 'ADT');
      const infPassengers = this.passengerInfos.filter(x => x.passengerType === 'INF');
      const infPassengersInSelectedList = this.selectedPassengerList.filter(x => x.passengerType === 'INF');
      const unselectedInfCount = infPassengers?.length - (infPassengersInSelectedList?.length - (data.passengerType === 'INF' ? 1 : 0));
      const unselectedAdtCount = adultPassengers?.length - (adultPassengersInSelectedList?.length - (data.passengerType === 'ADT' ? 1 : 0));
      const difference = unselectedInfCount - unselectedAdtCount;
      if ((data.passengerType === 'ADT' || data.passengerType === 'INF') && difference > 0 && selectionStatus === 'TicketCancelled') {
        const box = document.getElementById('passenger' + data.ticketId) as HTMLInputElement;
        box.checked = true;
        this.notifyService.showWarning('Number Of Infant Can\'t Be More Than Number Of Adult. First Unselect Adult From Cancellation', 'Friendly Advise');
      } else {
        const index: number = this.selectedPassengerList.indexOf(data);
        this.selectedPassengerList.splice(index, 1);
        this.newBasePrice = this.newBasePrice + data.basePrice;
        this.newTax = this.newTax + data.tax;
        this.newTicketingPrice = this.newTicketingPrice + data.totalPrice;
      }
    }
  }

  VoidTicketRefundProcess() {
    this.autoRefund = false;
    let ticketNumbers = '';
    let ticketPrice = 0;
    let serviceCharge = 0;
    let cancelCharge = 0;
    let ticketIds = '';

    this.passengerInfos.forEach((item) => {
      ticketNumbers += item.ticketNumbers + ',';
      ticketIds += item.ticketId + ',';
      ticketPrice += Number(item.totalPrice);
      serviceCharge += Number(item.serviceCharge ?? 0);
      cancelCharge += Number(item.cancellationCharge ?? 0);
    });
    this.refundForm.controls.ticketNumbers.setValue(ticketNumbers.substring(0, ticketNumbers.length - 1));
    this.refundForm.controls.ticketIds.setValue(ticketIds.substring(0, ticketIds.length - 1));
    this.ticketingPrice = ticketPrice;
    this.refundForm.controls.amount.setValue(ticketPrice - cancelCharge - serviceCharge);
    this.refundForm.controls.cancellationCharge.setValue(cancelCharge);
    this.refundForm.controls.serviceCharge.setValue(serviceCharge);

    this.refundForm.controls.remarks.setValue(this.data.refundRemarks);
    this.refundForm.controls.transactionId.setValue(this.data.uniqueTransID);
    this.refundForm.controls.pnr.setValue(this.data.pnr);
    this.adjustmentDate = this.calendar.getToday();
    console.log(this.adjustmentDate);
    this.refundForm.controls.adjustmentDate.setValue(this.adjustmentDate);
    this.refundForm.controls.agentId.setValue(this.data.agentId);
  }

  onChargeChange() {
    const serviceCharge = this.refundForm.controls.serviceCharge.value;
    const cancellationCharge = this.refundForm.controls.cancellationCharge.value;
    console.log('serviceCharge', serviceCharge, 'cancellationCharge', cancellationCharge);

    this.refundForm.controls.amount.setValue(this.ticketingPrice - (serviceCharge >= 0 ? serviceCharge : 0)
      - (cancellationCharge >= 0 ? cancellationCharge : 0));

    this.refundForm.controls.serviceCharge.setValue(serviceCharge >= 0 ? serviceCharge : 0);
    this.refundForm.controls.cancellationCharge.setValue(cancellationCharge >= 0 ? cancellationCharge : 0);
  }
}
