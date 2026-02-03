import {DatePipe} from '@angular/common';
import {Component, HostListener, OnDestroy, OnInit} from '@angular/core';
import {FormBuilder, FormGroup} from '@angular/forms';
import {ActivatedRoute, Router} from '@angular/router';
import {NgbCalendar, NgbModal} from '@ng-bootstrap/ng-bootstrap';
import {CommonService} from 'src/app/shared/service/common.service';
import {NotificationService} from 'src/app/shared/service/notification.service';
import {environment} from 'src/environments/environment';
import {ClientSettings} from '../../../../settings/clientSettings';

import {Subscription} from "rxjs";

@Component({
  selector: 'app-airticketing-b2c',
  templateUrl: './airticketing-b2c.component.html',
  styleUrls: ['./airticketing-b2c.component.scss']
})
export class AirticketingB2cComponent implements OnInit, OnDestroy {
  paramsSubscription: Subscription;

  // ------------for mail invoice test----------------
  public passengerList1 = [{first: '', middle: '', last: '', phone: '', totalPrice: 0, totalPriceEdited: 0}];
  public segmentList = [{createdDate: '', cabinClass: '', origin: '', destination: '', departure: ''}];
  public agentInfo = {name: '', address: '', mobileNo: '', email: '', code: '', tnxNumber: ''};
  public ticketDetails = [{pnr: '', uniqueTransID: '', bookingDate: '', leadPaxName: ''}];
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
  pageSizeList = [];
  searchValueChanged = false;
  pageNoChanged = false;

  constructor(private calendar: NgbCalendar,
              private modalService: NgbModal,
              private datePipe: DatePipe,
              private formBuilder: FormBuilder,
              private router: Router,
              private route: ActivatedRoute,
              private commonService: CommonService,
              private notifyService: NotificationService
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
      this.reportForm.controls.status.setValue(this.statusSetter(this.urlStatus));
    });
  }

  statusSetter(urlStatus) {
    if (urlStatus === 'Failed') {
      return 'Failed';
    } else if (urlStatus === 'Cancel') {
      return 'Cancelled';
    } else if (urlStatus === 'Manual') {
      return 'Manual';
    } else if (urlStatus === 'All') {
      return 'Issued';
    } else if (urlStatus === 'Details') {
      return 'Issued';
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
      adjustmentDate: [''],
      remarks: ['']
    });
  }

  ngOnInit(): void {
    this.pageSizeList = this.commonService.GetItemPerPage();
    this.setDate(0);
    this.changeStatusList = [
      {id: 'TicketConfirmed', name: 'Ticket Confirmed'},
      {id: 'TicketCancelled', name: 'Ticket Cancelled'},
    ];
    this.getAgentList();
    this.isPageLoading = true;
    this.getUserAdminPin();
    this.clientInfo = this.client.getClientInfo();
    console.log('client information :', this.clientInfo);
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
    this.reportForm.patchValue({
      status: this.statusSetter(this.urlStatus)
    });
    this.reportForm.controls.pageSize.setValue(30);
  }

  search() {
    this.isPageLoading = false;
    this.getReport();
  }

  getReport() {
    console.log(this.reportForm.value);
    this.reportList = [];
    this.totalRecords = 0;
    const pageNoToSend = this.searchValueChanged && !this.pageNoChanged ? 1 : this.reportForm.get('pageNo').value ?? 1;
    const pageSizeToSend = this.searchValueChanged ? this.reportForm.get('pageSize').value ?? 30 : this.pageSize;
    this.reportForm.patchValue({
      pageNo: pageNoToSend
    });
    this.commonService.postData(environment.airticketingreportListB2C + `?isPageLoading=${false}&pageNumber=${pageNoToSend}&pageSize=${pageSizeToSend}`,
      this.reportForm.value).subscribe(
      (res: any) => {
        this.reportList = res.data;
        this.totalRecords = res.totalRecords;
        this.pageSize = res.pageSize;
        this.pageNo = res.currentPageNumber;
        console.log(this.reportList);
      });
    this.pageNoChanged = false;
    this.searchValueChanged = false;
  }

  customEvent(e, flag, data) {
    switch (flag) {
      case 1: {
        window.open('/reports/agentinfo/' + data.bookingId, '_blank');
      }
        break;

      case 2: {
        window.open('/reports/pnrdetails/' + data.uniqueTransID, '_blank');
      }
        break;

      case 3: {
        window.open('/reports/ticketdetails/' + data.uniqueTransID + '/Confirmed', '_blank');
      }
        break;

      case 4: {
        window.open('/reports/invoice/' + data.uniqueTransID, '_blank');
      }
        break;

      case 5: {
        window.open('/reports/mailinvoice/' + data.uniqueTransID, '_blank');
      }
        break;

      case 6: {
        window.open('/reports/voucher/' + data.uniqueTransID, '_blank');
      }
        break;

      case 7: {
        window.open('/reports/mailvoucher/' + data.uniqueTransID, '_blank');
      }

        break;

      case 8: {
        window.open('/reports/bookingcancel/' + data.uniqueTransID, '_blank');
      }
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
      },
      (error) => {
        console.log(error);
      }
    );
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
    console.log(data);
    this.currentItem = data;

    if (data.status === 'Issued') {
      this.changeStatusList = [
        {id: 'TicketCancelled', name: 'Ticket Cancelled'},
      ];
    } else if (data.status === 'Ticket Cancelled') {
      this.changeStatusList = [
        {id: 'TicketConfirmed', name: 'Ticket Reissue'},
      ];
    }

    this.passengerInfos(this.currentItem.passengerIds, this.currentItem.uniqueTransID);
    this.changeStatusForm.controls.pnr.setValue(this.currentItem.pnr);
    this.modalService.open(content, {size: 'md', ariaLabelledBy: 'modal-basic-title'}).result.then(() => {
    }, () => {
    });
  }

  onChangeStatusSubmit() {
    if (this.changeStatusForm.controls.pin.value === this.adminPin) {
      if (this.changeStatusForm.controls.status.value == null) {
        this.notifyService.showError('Please select status.', 'Sorry!');
        return;
      }
      this.changeStatusForm.controls.uniqueTransID.setValue(this.currentItem.uniqueTransID);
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
      this.commonService.putData(environment.airTicketingChangeStatusB2C, sendObj).subscribe(
        (res: any) => {

          if (res.isSuccess === true) {
            this.reportForm.controls.status.setValue('Issued');
            this.getReport();
            this.modalService.dismissAll();

            this.notifyService.showSuccess('Status has been changed.', 'Thanks');

          } else {
            this.notifyService.showError('Status not changed.', 'Please Try again!');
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

  openRefund(content, data) {
    console.log(data);
    this.currentItem = data;
    this.refundForm.controls.transactionId.setValue(data.uniqueTransID);
    this.refundForm.controls.pnr.setValue(data.pnr);
    this.refundForm.controls.ticketNumbers.setValue(data.ticketNumber);
    this.adjustmentDate = this.calendar.getToday();
    console.log(this.adjustmentDate);
    this.refundForm.controls.adjustmentDate.setValue(this.adjustmentDate);
    this.refundForm.controls.cancellationCharge.setValue(0);
    this.ticketingPrice = data.ticketingPrice;
    this.refundForm.controls.amount.setValue(data.ticketingPrice - this.cancellationServiceCharge);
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
    console.log(this.agentList);
    console.log(data.agentName);
    this.refundForm.controls.agentId.setValue(0);
    this.modalService.open(content, {size: 'md', ariaLabelledBy: 'modal-basic-title'}).result.then(() => {
    }, () => {
    });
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

    if (this.refundForm.controls.amount.value > this.ticketingPrice) {
      this.notifyService.showWarning('Can Not Charge More Than Ticket Price', 'Invalid Data');
    } else {
      const sendObj = {
        agentId: this.refundForm.controls.agentId.value,
        uniqueTransID: this.refundForm.controls.transactionId.value,
        pnr: this.refundForm.controls.pnr.value,
        ticketNumber: this.refundForm.controls.ticketNumbers.value,
        cancellationCharge: this.refundForm.controls.cancellationCharge.value,
        serviceCharge: this.refundForm.controls.serviceCharge.value,
        amount: this.refundForm.controls.amount.value,
        isInstantAdjustment: this.refundForm.controls.isInstantAdjustment.value,
        adjustmentDate: adjustmentDate.year + '/' + adjustmentDate.month + '/' + adjustmentDate.day,
        remarks: this.refundForm.controls.remarks.value ?? ''
      };

      this.commonService.postData(environment.ticketRefundProcess, sendObj).subscribe(
        (res: any) => {
          if (res > 0) {
            this.notifyService.showSuccess('Data successfully updated..', 'Thanks!');
            this.reportForm.controls.status.setValue('Cancelled');
            this.getReport();
            this.refundForm.reset();
          } else {
            this.notifyService.showWarning('Data not updated..', 'Fail!');
          }
        },
        (error) => {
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
  }

  passengerInfos(ids, uniqueTransID) {
    this.commonService.getData(environment.passengerListByIds + '/' + ids + '/' + uniqueTransID).subscribe(
      (res: any) => {
        this.passengerList = res.passengers;
        console.log(this.passengerList);
        res.passengers.forEach(item => {
          this.totalBasePrice += item.basePrice;
          this.totalTax += item.tax;
          this.totalPrice += item.totalPrice;
        });
        this.newBasePrice = this.totalBasePrice;
        this.newTax = this.totalTax;
        const item2 = res.passengers.find(f => f.ticketNumbers == this.currentItem.ticketNumber);
        if (item2 != undefined) {
          this.newBasePrice = this.newBasePrice - item2.basePrice;
          this.newTax = this.newTax - item2.tax;
          this.newTicketingPrice = this.totalPrice - item2.totalPrice;

        }

        this.selectedPassengerList.push(item2);
      });
  }

  onTicketNoChange(index, value) {
    this.passengerList[index].ticketNumbers = value;
    console.log(this.passengerList);
  }


  onTicketNoChecked(i, value, data) {
    if (value) {
      this.newBasePrice = this.newBasePrice - data.basePrice;
      this.newTax = this.newTax - data.tax;
      this.newTicketingPrice = this.newTicketingPrice - data.totalPrice;
      this.selectedPassengerList.push(data);
    } else {
      const index: number = this.selectedPassengerList.indexOf(data);
      this.selectedPassengerList.splice(index, 1);
      this.newBasePrice = this.newBasePrice + data.basePrice;
      this.newTax = this.newTax + data.tax;
      this.newTicketingPrice = this.newTicketingPrice + data.totalPrice;
    }
    console.log(this.selectedPassengerList);
  }

  // -------------------------------for mail invoice--test-------------------------
  getInvoiceInfo(uniqueTransId) {
    this.commonService.getData(environment.invoiceReport + `?uniqueTransId=${uniqueTransId}`).subscribe(
      (res: any) => {
        console.log(res);
        this.agentInfo = res.agentInfo;
        this.passengerList1 = res.passengerInfo;
        this.segmentList = res.segments;
        this.ticketDetails = res.ticketInfo;
        console.log(this.segmentList[0]);
        this.totalPrice = 0;
        this.passengerList1.forEach(element => {
          this.totalPrice += element.totalPriceEdited ? element.totalPriceEdited : element.totalPrice;
        });
        console.log('passenger list1:', this.passengerList1);
      });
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
