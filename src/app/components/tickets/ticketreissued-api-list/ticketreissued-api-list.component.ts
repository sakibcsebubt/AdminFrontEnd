import {DatePipe} from '@angular/common';
import {Component, HostListener, OnDestroy, OnInit} from '@angular/core';
import {FormBuilder, FormGroup, Validators} from '@angular/forms';
import {ActivatedRoute, Router} from '@angular/router';
import {NgbCalendar, NgbDateStruct, NgbModal} from '@ng-bootstrap/ng-bootstrap';
import {CommonService} from 'src/app/shared/service/common.service';
import {NotificationService} from 'src/app/shared/service/notification.service';
import {environment} from 'src/environments/environment';
import {ClientSettings} from 'src/settings/clientSettings';
import {Subscription} from "rxjs";
import { DataValidationService } from 'src/app/shared/service/data-validation.service';

@Component({
  selector: 'app-ticketreissued-api-list',
  templateUrl: './ticketreissued-api-list.component.html',
  styleUrls: ['./ticketreissued-api-list.component.scss']
})
export class TicketreissuedApiListComponent implements OnInit, OnDestroy {
  paramsSubscription: Subscription;
  // ------------for mail invoice test----------------
  public passengerList1 = [{first: '', middle: '', last: '', phone: '', totalPrice: 0, totalPriceEdited: 0}];
  public segmentList = [{createdDate: '', cabinClass: '', origin: '', destination: '', departure: ''}];
  public agentInfo = {name: '', address: '', mobileNo: '', email: '', code: '', tnxNumber: ''};
  public ticketDetails = {pnr: '', uniqueTransID: '', bookingDate: '', leadPaxName: ''};
  public totalPrice = 0;
  // ----------------------------------------------------

  client: ClientSettings = new ClientSettings();
  public reportForm: FormGroup;
  public mailInvoiceForm: FormGroup;
  public mailVoucharForm: FormGroup;
  public changeStatusForm: FormGroup;
  public refundForm: FormGroup;
  public userList = [];
  public agentList = [];
  public airportList = [];
  public airlineList = [];
  public reportList = [];
  public statusList = [];
  pageNo = 1;
  pageSize = 30;
  totalRecords: number;
  isPageLoading = false;
  isCollapsed = false;
  public closeResult: string;
  public adminPin = '';
  public currentItem;
  public cancellationServiceCharge = 0;
  public adjustmentDate;
  public ticketingPrice = 0;
  public changeStatusList = [];
  public passengerList = [];
  public currentStatus = 'All';
  public urlStatus = '';
  public toDate = '';
  public selectedPassengerList = [];
  public newBasePrice = 0;
  public newTax = 0;
  public newTicketingPrice = 0;
  public totalBasePrice = 0;
  public totalTax = 0;
  clientInfo: any;
  public now = new Date();
  currentDate: NgbDateStruct = {year: this.now.getFullYear(), month: this.now.getMonth() + 1, day: this.now.getDate()};
  OriginalselectedPassengerList = [];
  urlStatusPerior = '';
  public agentId = 0;
  pageSizeList = [];
  searchValueChanged = false;
  pageNoChanged = false;

  constructor(private calendar: NgbCalendar,
              private modalService: NgbModal,
              private datePipe: DatePipe,
              private formBuilder: FormBuilder,
              private dateValidation: DataValidationService,
              private router: Router,
              private route: ActivatedRoute,
              private commonService: CommonService,
              private notifyService: NotificationService,
  ) {
    this.createForm();
    this.statusList = [
      {id: '', name: 'All'},
      {id: 'Hold', name: 'Hold'},
      {id: 'Pending', name: 'Pending'},
      {id: 'Failed', name: 'Failed'},
      {id: 'Cancelled', name: 'Cancelled'},
      {id: 'Issued', name: 'Issued'},
      {id: 'Ordered', name: 'Ticket Ordered'}
    ];

    this.paramsSubscription = this.route.params.subscribe(() => {
      this.urlStatus = this.route.snapshot.params.status;
      this.urlStatus = this.urlStatus === undefined ? 'All' : this.urlStatus;
      this.loadReportByStatus();
    });
  }

  loadReportByStatus() {
    if (this.urlStatus === 'Failed') {
      this.reportForm.controls.status.setValue('Failed');
      this.getReport();
    }
    if (this.urlStatus === 'Cancel') {
      this.reportForm.controls.status.setValue('Cancelled');
      this.getReport();
    }
    if (this.urlStatus === 'Manual') {
      this.reportForm.controls.status.setValue('Manual');
      this.getReport();
    } else if (this.urlStatus === 'All') {
      this.reportForm.controls.status.setValue(null);
      this.getReport();
    } else if (this.urlStatus === 'Void') {
      this.reportForm.controls.status.setValue('Void');
      this.getReport();
    } else if (this.urlStatus === 'Details') {
      this.reportForm.controls.status.setValue('Issued');
      const currentdate = new Date();
      this.toDate = this.datePipe.transform(currentdate, 'yyyy-MM-dd');
      this.reportForm.controls.fromDate.setValue(this.toDate);
      this.reportForm.controls.toDate.setValue(this.toDate);
      this.getReport();
    }
  }

  createForm() {
    this.reportForm = this.formBuilder.group({
      agentId: [null],
      status: [''],
      fromDate: [''],
      toDate: [''],
      pnr: [''],
      uniqueTransId: [''],
      pageSize: [30],
      pageNo: [1]
    });

    this.mailInvoiceForm = this.formBuilder.group({
      id: [0],
      mailTo: [''],
      ccTo: [''],
      subject: [''],
      mailBody: [''],
      uniqueTransId: ['']
    });
    this.mailVoucharForm = this.formBuilder.group({
      id: [0],
      mailTo: [''],
      ccTo: [''],
      subject: [''],
      mailBody: [''],
      uniqueTransId: ['']
    });

    this.changeStatusForm = this.formBuilder.group({
      id: [0],
      uniqueTransID: [''],
      status: [null],
      remarks: [''],
      pin: [''],
      payMode: [false],
      pnr: ['']
    });

    this.refundForm = this.formBuilder.group({
      agentId: [null],
      pnr: [''],
      transactionId: [''],
      ticketNumbers: [''],
      serviceCharge: [0],
      cancellationCharge: [0],
      amount: [0],
      isInstantAdjustment: [true],
      adjustmentDate: [null, Validators.required],
      remarks: ['']
    });
  }

  ngOnInit(): void {
    this.urlStatus = this.route.snapshot.params.status;
    this.urlStatus = this.urlStatus === undefined ? 'All' : this.urlStatus;
    console.log('url', this.urlStatus);
    this.changeStatusList = [
      {id: 'TicketConfirmed', name: 'Ticket Confirmed'},
      {id: 'TicketCancelled', name: 'Ticket Cancelled'},
    ];
    this.reportForm.controls.status.setValue(null);
    this.getAgentList();
    this.isPageLoading = true;
    this.getUserAdminPin();
    this.clientInfo = this.client.getClientInfo();
    console.log('client information :', this.clientInfo);
    this.pageSizeList = this.commonService.GetItemPerPage();
    this.setDate(0);
    this.reportForm.valueChanges.subscribe(() => {
      this.searchValueChanged = true;
    });
    this.onResize();
  }

  getUserList() {
    this.commonService.getData(environment.userList).subscribe(
      (res: any) => {
        this.userList = res;
        console.log(this.userList);
      });
  }

  getAgentList() {
    this.commonService.getData(environment.agentinfoDrpodownList).subscribe(
      (res: any) => {
        this.agentList = res;
        console.log(this.agentList);
      });
  }

  getAirlineList() {
    this.commonService.getData(environment.airlineList).subscribe(
      (res: any) => {
        this.airlineList = res;
        console.log(this.airlineList);
      });
  }

  clearForm() {
    this.reportForm.reset();
    if (this.urlStatus === 'Manual') {
      this.reportForm.controls.status.setValue('Manual');
    }
    this.reportForm.controls.pageSize.setValue(30);
  }

  search() {
    this.isPageLoading = false;
    this.getReport();
  }

  getReport() {
    if (this.urlStatus === 'Failed') {
      this.reportForm.controls.status.setValue('Failed');
    }
    if (this.urlStatus === 'Cancel') {
      this.reportForm.controls.status.setValue('Cancelled');
    }
    if (this.urlStatus === 'Manual') {
      this.reportForm.controls.status.setValue('Manual');
    } else if (this.urlStatus === 'All') {
      this.reportForm.controls.status.setValue(null);
    } else if (this.urlStatus === 'Void') {
      this.reportForm.controls.status.setValue('Void');
    }
    if (this.urlStatusPerior === '') {
      this.urlStatusPerior = this.urlStatus;
    } else if (this.urlStatus !== this.urlStatusPerior) {
      this.pageNo = 1;
      this.urlStatusPerior = this.urlStatus;
    }
    
    console.log(this.reportForm.value);
    const fromDate = this.reportForm.get('fromDate').value;
    const toDate = this.reportForm.get('toDate').value;
    const agentId = this.reportForm.get('agentId').value;
    const pnr = this.reportForm.get('pnr').value;
    const bookingId = this.reportForm.get('uniqueTransId').value;

    const dateDiff = this.dateValidation.DateDifference(fromDate, toDate)

    if(!agentId && !pnr && !bookingId && !dateDiff){
      this.dateValidation.InvalidDateError();
      return false;
    }

    this.reportList = [];
    this.totalRecords = 0;
    const pageNoToSend = this.searchValueChanged && !this.pageNoChanged ? 1 : this.reportForm.get('pageNo').value ?? 1;
    const pageSizeToSend = this.searchValueChanged ? this.reportForm.get('pageSize').value ?? 30 : this.pageSize;
    this.reportForm.patchValue({
      pageNo: pageNoToSend
    });
    this.commonService.postData(environment.airticketingreissuetApiList
      + `?isPageLoading=${false}&pageNumber=${pageNoToSend}&pageSize=${pageSizeToSend}`, this.reportForm.value)
      .subscribe((res: any) => {
        this.reportList = res.data;
        this.totalRecords = res.totalRecords;
        this.pageSize = res.pageSize;
        this.pageNo = res.currentPageNumber;
        console.log('report list :', this.reportList);
      });
    this.pageNoChanged = false;
    this.searchValueChanged = false;
  }

  customEvent(e, flag, data) {
    switch (flag) {
      case 1:
        window.open('/reports/agentinfo/' + data.bookingId, '_blank');
        break;

      case 2:
        if (data.status === 'Ticket Cancelled') {
          window.open('/reports/ticketdetails-cancel/' + data.uniqueTransID, '_blank');
        } else {
          window.open('/reports/pnrdetails/' + data.uniqueTransID, '_blank');
        }
        break;

      case 3:
        if (data.status === 'Ticket Cancelled') {
          window.open('/reports/ticketdetails-cancel/' + data.uniqueTransID, '_blank');
        } else {
          window.open('/reports/ticketdetails/' + data.uniqueTransID + '/Confirmed', '_blank');
        }
        break;

      case 4:
        window.open('/reports/invoice/' + data.uniqueTransID, '_blank');
        break;

      case 5:
        window.open('/reports/mailinvoice/' + data.uniqueTransID, '_blank');
        break;

      case 6:
        window.open('/reports/voucher/' + data.uniqueTransID, '_blank');
        break;

      case 7:
        window.open('/reports/mailvoucher/' + data.uniqueTransID, '_blank');
        break;

      case 8:
        window.open('/reports/bookingcancel/' + data.uniqueTransID, '_blank');
        break;

      case 10: // Re-Issue
        window.open('/tickets/ticket-details-editable/' + data.uniqueTransID + '/' + this.urlStatus, '_blank');
        break;
    }
  }

  pageChangeEvent(pageNo: number) {
    this.reportForm.patchValue({
      pageNo
    });
    this.pageNoChanged = true;
    this.getReport();
  }

  openMailInvoice(content, data) {
    this.mailInvoiceForm.controls.uniqueTransId.setValue(data.uniqueTransID);
    this.getInvoiceInfo(data.uniqueTransID);
    this.modalService.open(content, {size: 'md', ariaLabelledBy: 'modal-basic-title'}).result.then(() => {
    }, () => {
    });
  }

  openMailVouchar(content, data) {
    this.mailVoucharForm.controls.uniqueTransId.setValue(data.uniqueTransID);
    this.modalService.open(content, {size: 'md', ariaLabelledBy: 'modal-basic-title'}).result.then(() => {
    }, () => {
    });
  }

  onClickMailSend() {
    const doc = document.getElementById('Invoice');
    console.log(doc.innerHTML);
    const mailInfo = {
      toEmail: this.mailInvoiceForm.controls.mailTo.value,
      ccEmail: this.mailInvoiceForm.controls.ccTo.value,
      Subject: this.mailInvoiceForm.controls.subject.value,
      body: this.mailInvoiceForm.controls.mailBody.value,
      html: doc.innerHTML,
      uniqueTransID: this.mailInvoiceForm.controls.uniqueTransId.value
    };
    console.log(mailInfo);
    this.commonService.postData(environment.mailInvoice + '/mail-invoice', mailInfo).subscribe(
      (res: any) => {
        if (res.isSuccess) {
          this.notifyService.showSuccess(res.message, 'Thanks!');
          this.mailInvoiceForm.reset();
          this.modalService.dismissAll();
        } else {
          this.notifyService.showWarning(res.message, 'Fail!');
        }
      });
  }

  getAgentInfoByCode(code) {
    this.commonService.getData(environment.getAgentByCode + '/' + code).subscribe(
      (res: any) => {
        this.agentId = res.id;
        this.refundForm.controls.agentId.setValue(res.id);
      });
  }

  onClickVoucharMailSend() {
    const mailInfo = {
      toEmail: this.mailVoucharForm.controls.mailTo.value,
      ccEmail: this.mailVoucharForm.controls.ccTo.value,
      Subject: this.mailVoucharForm.controls.subject.value,
      body: this.mailVoucharForm.controls.mailBody.value,
      // html: JSON.stringify(contentMailInvoice)
      uniqueTransID: this.mailVoucharForm.controls.uniqueTransId.value
    };
    this.commonService.postData(environment.mailIvouchar, mailInfo).subscribe(
      (res: any) => {
        if (res.isSuccess) {
          this.notifyService.showSuccess(res.message, 'Thanks!');
          this.mailVoucharForm.reset();
          this.modalService.dismissAll();
        } else {
          this.notifyService.showWarning(res.message, 'Fail!');
        }
      },
      (error) => {
        console.log(error);
      }
    );
  }

  getUserAdminPin() {
    this.commonService.getData(environment.adminpinByUser).subscribe(
      (res: any) => {
        this.adminPin = res.pin;
        // alert(this.adminPin)
      },
      (error) => {
        console.log(error);
      }
    );
  }

  openChangeStatus(content, data) {
    console.log('check data :', data);
    this.currentItem = data;
    console.log('current item', data);
    if (data.status === 'Issued') {
      this.changeStatusList = [
        {id: 'TicketCancelled', name: 'Ticket Cancelled'},
        {id: 'TicketVoid', name: 'Ticket Void'},
      ];
    } else if (data.status === 'Ticket Cancelled') {
      this.changeStatusList = [
        {id: 'TicketConfirmed', name: 'Ticket Reissue'},
      ];
    } else if (data.status === 'Ticket Failed') {
      this.changeStatusList = [
        {id: 'TicketConfirmed', name: 'Ticket Confirmed'},
      ];
    } else if (data.status === 'Confirmed' && (data.ticketType === 'Manual' || data.ticketType === 'Import')) {
      this.changeStatusList = [
        {id: 'TicketCancelled', name: 'Ticket Cancelled'},
      ];
    }
    this.passengerInfos(this.currentItem.passengerIds, this.currentItem.uniqueTransID);
    this.changeStatusForm.controls.pnr.setValue(this.currentItem.pnr);
    this.modalService.open(content, {size: 'md', ariaLabelledBy: 'modal-basic-title'}).result.then(() => {
    }, () => {
    });
  }

  onChangeStatusSubmit() {
    console.log(this.selectedPassengerList);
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
        this.changeStatusForm.controls.uniqueTransID.setValue(this.currentItem.uniqueTransID);
        console.log(this.currentItem);
        console.log(this.changeStatusForm.value);

        const sendObj = {
          id: this.changeStatusForm.controls.id.value,
          uniqueTransID: this.currentItem.uniqueTransID,
          status: this.changeStatusForm.controls.status.value,
          remarks: this.changeStatusForm.controls.remarks.value,
          payMode: this.changeStatusForm.controls.payMode.value,
          pnr: this.changeStatusForm.controls.pnr.value,
          basePrice: this.newBasePrice,
          tax: this.newTax,
          totalPrice: this.newTicketingPrice,
          passengerList: this.selectedPassengerList
        };
        console.log(sendObj);
        this.commonService.putData(environment.airTicketingChangeStatus, sendObj).subscribe(
          (res: any) => {
            if (res.isSuccess === true) {
              this.reportForm.controls.status.setValue('Issued');
              this.changeStatusForm.controls.pin.setValue('');
              this.selectedPassengerList = [];
              this.loadReportByStatus();
              this.modalService.dismissAll();
              this.notifyService.showSuccess('Status has been changed.', 'Thanks');
            } else {
              if (res.status) {
                this.commonService.MessageHandler(res);
              } else {
                this.notifyService.showError('Status not changed.', 'Please Try again!');
              }
            }
          },
          () => {
            this.notifyService.showError('Status not changed.', 'Please Try again!');
          }
        );
      } else {
        this.notifyService.showWarning('Invalid Pin!', 'Please Try again');
      }
    }
  }

  openRefund(content, data) {
    console.log(data);
    // console.log('List', this.reportList);
    if (data.status === 'Ticket Void') {
      const matchingValues = this.reportList.filter(x => x.uniqueTransID.trim() === data.uniqueTransID.trim());
      // console.log('matching values', matchingValues);
      let ticketNumbers = '';
      let ticketPrice = 0;
      matchingValues.forEach((item) => {
        ticketNumbers += item.ticketNumber + ',';
        ticketPrice += Number(item.ticketingPrice);
      });
      // console.log('yum', matchingValues);
      this.refundForm.controls.ticketNumbers.setValue(ticketNumbers.substring(0, ticketNumbers.length - 1));
      this.ticketingPrice = ticketPrice;
      this.refundForm.controls.amount.setValue(this.ticketingPrice - this.cancellationServiceCharge);
    } else {
      this.refundForm.controls.ticketNumbers.setValue(data.ticketNumber);
      this.ticketingPrice = data.ticketingPrice;
      this.refundForm.controls.amount.setValue(data.ticketingPrice - this.cancellationServiceCharge);
    }

    // console.log('List', this.reportList);
    if (data.status === 'Ticket Void') {
      const matchingValues = this.reportList.filter(x => x.uniqueTransID.trim() === data.uniqueTransID.trim());
      let ticketNumbers = '';
      let ticketPrice = 0;
      matchingValues.forEach((item) => {
        ticketNumbers += item.ticketNumber + ',';
        ticketPrice += Number(item.ticketingPrice);
      });

      // console.log('yum', matchingValues);
      this.refundForm.controls.ticketNumbers.setValue(ticketNumbers.substring(0, ticketNumbers.length - 1));
      this.ticketingPrice = ticketPrice;
      this.refundForm.controls.amount.setValue(this.ticketingPrice - this.cancellationServiceCharge);
    }
    this.currentItem = data;
    this.refundForm.controls.transactionId.setValue(data.uniqueTransID);
    this.refundForm.controls.pnr.setValue(data.pnr);
    // this.refundForm.controls.ticketNumbers.setValue(data.ticketNumber);
    this.adjustmentDate = this.calendar.getToday();
    console.log(this.adjustmentDate);
    this.refundForm.controls.adjustmentDate.setValue(this.adjustmentDate);
    this.refundForm.controls.cancellationCharge.setValue(0);
    // this.ticketingPrice = data.ticketingPrice;
    // this.refundForm.controls.amount.setValue(data.ticketingPrice - this.cancellationServiceCharge);
    if (data.cancellationCharge > 0) {
      this.refundForm.controls.cancellationCharge.setValue(data.cancellationCharge);
      this.refundForm.controls.amount.setValue(data.ticketingPrice - data.cancellationCharge);
    }
    if (data.serviceCharge > 0) {
      this.refundForm.controls.serviceCharge.setValue(data.serviceCharge);
      this.refundForm.controls.amount.setValue(data.ticketingPrice - data.serviceCharge);
    }
    if (data.cancellationCharge > 0 && data.serviceCharge > 0) {
      this.refundForm.controls.amount.setValue(data.ticketingPrice - data.cancellationCharge - data.serviceCharge);
    }

    this.getAgentInfoByCode(data.agentCode);
    if (this.agentId > 0) {
      this.refundForm.controls.agentId.setValue(this.agentId);
      this.modalService.open(content, {size: 'xl', ariaLabelledBy: 'modal-basic-title'}).result.then(() => {
      }, () => {
      });
    }

  }

  onIsInstantAdjustmentChange(event) {
    if (event.target.checked === true) {
      const currentDate = this.calendar.getToday();
      this.refundForm.controls.adjustmentDate.setValue(currentDate);
    } else {
      const nextDate = this.calendar.getNext(this.calendar.getToday(), 'd', 1);
      this.refundForm.controls.adjustmentDate.setValue(nextDate);
    }
  }

  onCancellationChargeChange(e) {
    const amount = this.ticketingPrice - this.refundForm.controls.serviceCharge.value - e.target.value;
    this.refundForm.controls.amount.setValue(amount);
  }

  onServiceChargeChange(e) {
    const amount = this.ticketingPrice - this.refundForm.controls.cancellationCharge.value - e.target.value;
    this.refundForm.controls.amount.setValue(amount);
  }

  onAdjustmentDateChange(event) {
    console.log(event);
    const currentDate = this.calendar.getToday();
    if (event.day + '' + event.month + '' + event.year === currentDate.day + '' + currentDate.month + '' + currentDate.year) {
      this.refundForm.controls.isInstantAdjustment.setValue(true);
    } else {
      this.refundForm.controls.isInstantAdjustment.setValue(false);
    }
  }

  onClickRefundSubmit() {
    console.log(this.refundForm.value);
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
        cancellationCharge: this.refundForm.controls.cancellationCharge.value,
        serviceCharge: this.refundForm.controls.serviceCharge.value ?? 0,
        amount: this.refundForm.controls.amount.value,
        isInstantAdjustment: this.refundForm.controls.isInstantAdjustment.value,
        adjustmentDate: adjustmentDate.year + '/' + adjustmentDate.month + '/' + adjustmentDate.day,
        remarks: this.refundForm.controls.remarks.value ?? ''
      };

      this.commonService.postData(environment.ticketRefundProcess, sendObj).subscribe(
        (res: any) => {
          if (res > 0) {
            this.notifyService.showSuccess('Data successfully updated..', 'Thanks!');
            if (this.urlStatus === 'Cancel') {
              this.reportForm.controls.status.setValue('Cancelled');
            } else if (this.urlStatus === 'Void') {
              this.reportForm.controls.status.setValue('Void');
            }
            this.getReport();
            this.refundForm.reset();
            this.modalService.dismissAll();
          } else {
            this.notifyService.showWarning('Data not updated..', 'Fail!');
          }
        },
        (error) => {
          console.log(error);
          if (error.status === 400) {
            this.notifyService.showWarning(error.error, 'Invalid Data');
          } else {
            this.notifyService.showWarning('Data not updated..', 'Fail!');
          }
        }
      );
    }
  }

  statusOnChange(event) {
    this.currentStatus = event;
    if (event === 'TicketVoid') {
      this.OriginalselectedPassengerList = this.selectedPassengerList;
      this.selectedPassengerList = this.passengerList;
    } else {
      if (event === 'TicketCancelled') {
        this.selectedPassengerList = [];
      } else {
        this.selectedPassengerList = this.OriginalselectedPassengerList;
      }
    }
    this.newTicketingPrice = 0;
    this.passengerList.forEach(x => {
      this.newTicketingPrice += x.totalPrice;
    });
    this.selectedPassengerList.forEach(x => {
      this.newTicketingPrice -= x.totalPrice;
    });
  }

  passengerInfos(ids, uniqueTransID) {
    console.log(ids, uniqueTransID);
    this.totalBasePrice = 0;
    this.totalPrice = 0;
    this.totalBasePrice = 0;
    this.newBasePrice = 0;
    this.newTax = 0;
    this.newTicketingPrice = 0;
    this.selectedPassengerList = [];
    this.commonService.getData(environment.passengerListByIds + '/' + ids + '/' + uniqueTransID).subscribe(
      (res: any) => {
        this.passengerList = res.passengers;
        console.log('Passengers list by ids:', this.passengerList);
        console.log('current item:', this.currentItem);
        res.passengers.forEach(item => {
          this.totalBasePrice += item.basePrice;
          this.totalTax += item.tax;
          this.totalPrice += item.totalPrice;
        });
        this.newBasePrice = this.totalBasePrice;
        this.newTax = this.totalTax;
        const item2 = this.passengerList.find(f => f.ticketId === this.currentItem.id);
        if (item2) {
          this.newBasePrice = this.newBasePrice - item2.basePrice;
          this.newTax = this.newTax - item2.tax;
          this.newTicketingPrice = this.totalPrice - item2.totalPrice;
          this.selectedPassengerList.push(item2);
        }
        this.OriginalselectedPassengerList = this.selectedPassengerList;
      });
  }

  onTicketNoChange(index, value) {
    this.passengerList[index].ticketNumbers = value;
    console.log(this.passengerList);
  }


  onTicketNoChecked(i, value, data) {
    const selectionStatus = this.changeStatusForm.get('status').value;
    if (value) {
      const adultPassengers = this.passengerList.filter(x => x.passengerType === 'ADT');
      const adultPassengersInSelectedList = this.selectedPassengerList.filter(x => x.passengerType === 'ADT');
      console.log('adt Total:', adultPassengers.length, 'adt Selected:', adultPassengersInSelectedList?.length + (data.passengerType === 'ADT' ? 1 : 0));
      const infPassengers = this.passengerList.filter(x => x.passengerType === 'INF');
      const infPassengersInSelectedList = this.selectedPassengerList.filter(x => x.passengerType === 'INF');
      console.log('inf Total', infPassengers.length, 'inf Selected:', infPassengersInSelectedList?.length + (data.passengerType === 'INF' ? 1 : 0));
      const unselectedInfCount = infPassengers?.length - (infPassengersInSelectedList?.length + (data.passengerType === 'INF' ? 1 : 0));
      const unselectedAdtCount = adultPassengers?.length - (adultPassengersInSelectedList?.length + (data.passengerType === 'ADT' ? 1 : 0));
      const difference = unselectedInfCount - unselectedAdtCount;
      console.log('Surplus Infant:', difference, ' adt UnSelected:', unselectedAdtCount, ' inf UnSelected:', unselectedInfCount);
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
      const adultPassengers = this.passengerList.filter(x => x.passengerType === 'ADT');
      const adultPassengersInSelectedList = this.selectedPassengerList.filter(x => x.passengerType === 'ADT');
      console.log('adt Total:', adultPassengers.length, 'adt Selected:', adultPassengersInSelectedList?.length - (data.passengerType === 'ADT' ? 1 : 0));
      const infPassengers = this.passengerList.filter(x => x.passengerType === 'INF');
      const infPassengersInSelectedList = this.selectedPassengerList.filter(x => x.passengerType === 'INF');
      console.log('inf Total', infPassengers.length, 'inf Selected:', infPassengersInSelectedList?.length - (data.passengerType === 'INF' ? 1 : 0));
      const unselectedInfCount = infPassengers?.length - (infPassengersInSelectedList?.length - (data.passengerType === 'INF' ? 1 : 0));
      const unselectedAdtCount = adultPassengers?.length - (adultPassengersInSelectedList?.length - (data.passengerType === 'ADT' ? 1 : 0));
      const difference = unselectedInfCount - unselectedAdtCount;
      console.log('Surplus Infant:', difference, ' adt UnSelected:', unselectedAdtCount, ' inf UnSelected:', unselectedInfCount);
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
    console.log('selected passengers ---- >', this.selectedPassengerList);
    console.log('current item ---- >', this.currentItem);
  }

  // -------------------------------for mail invoice--test-------------------------
  getInvoiceInfo(uniqueTransId) {
    this.totalPrice = 0;
    this.commonService.getData(environment.invoiceReport + `?uniqueTransId=${uniqueTransId}`).subscribe(
      (res: any) => {
        console.log(res);
        this.agentInfo = res.agentInfo;
        this.passengerList1 = res.passengerInfo;
        this.segmentList = res.segments;
        this.ticketDetails = res.ticketInfo;
        console.log(this.segmentList);
        this.totalPrice = 0;
        this.passengerList1.forEach(element => {
          this.totalPrice += element.totalPriceEdited ? element.totalPriceEdited : element.totalPrice;
        });
        console.log('passenger list1:', this.passengerList1);
      });
  }

  IfPassengerChecked(data): boolean {
    console.log('data', data);
    console.log('selected passenger list', this.selectedPassengerList);
    console.log('passenger list', this.passengerList);
    return this.selectedPassengerList.find(x => x.ticketId === data.ticketId);
  }

  searchCollapse() {
    this.isCollapsed = !this.isCollapsed;
    this.onResize();
  }

  @HostListener('window:resize', ['$event'])
  onResize() {
    setTimeout(() => {
      const style = window.getComputedStyle(document.getElementById('main-page-body'));
      const searchElement = document.getElementById('search');
      const targetDiv = document.getElementById('auto-height');
      if (targetDiv) {
        targetDiv.style.maxHeight = searchElement ? `calc(100vh - ${style.marginTop} - ${searchElement.clientHeight}px - 80px)` :
          `calc(100vh - ${style.marginTop} - 80px`;
      }
    }, .5);
  }

  setDate(day) {
    const tempFromDate = this.datePipe.transform(new Date().setDate(new Date().getDate() - Number(day)), 'yyyy-MM-dd');
    const tempToDate = this.datePipe.transform(new Date(), 'yyyy-MM-dd');
    if (tempFromDate != this.reportForm.controls.fromDate.value || tempToDate != this.reportForm.controls.toDate.value) {
      this.reportForm.patchValue({
        fromDate: this.datePipe.transform(new Date().setDate(new Date().getDate() - Number(day)), 'yyyy-MM-dd'),
        toDate: this.datePipe.transform(new Date(), 'yyyy-MM-dd')
      });
    }
    this.reportForm.controls.pageNo.setValue(1);
    this.getReport();
  }

  ngOnDestroy() {
    this.paramsSubscription.unsubscribe();
  }
}
