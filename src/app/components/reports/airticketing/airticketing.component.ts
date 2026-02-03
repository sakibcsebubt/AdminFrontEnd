import { DatePipe } from '@angular/common';
import { Component, HostListener, OnDestroy, OnInit } from '@angular/core';
import { FormBuilder, FormGroup } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { NgbCalendar, NgbDateStruct, NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { CommonService } from 'src/app/shared/service/common.service';
import { NotificationService } from 'src/app/shared/service/notification.service';
import { environment } from 'src/environments/environment';
import { ClientSettings } from '../../../../settings/clientSettings';
import { StatusChangeComponent } from '../../modals/status-change/status-change.component';
import { ConfirmationService } from 'src/app/shared/service/confirmation.service';
import { TicketRefundComponent } from '../../modals/ticket-refund/ticket-refund.component';
import { HttpEventType, HttpResponse } from '@angular/common/http';
import { Subscription } from "rxjs";
import { DataValidationService } from 'src/app/shared/service/data-validation.service';

@Component({
  selector: 'app-airticketing',
  templateUrl: './airticketing.component.html',
  styleUrls: ['./airticketing.component.scss']
})
export class AirticketingComponent implements OnInit, OnDestroy {
  paramsSubscription: Subscription;

  @HostListener('document:keydown.enter')
  onDocumentKeydownEnter() {
    this.search();
  }

  // ------------for mail invoice test----------------
  public passengerList1 = [{ first: '', middle: '', last: '', phone: '', totalPrice: 0, totalPriceEdited: 0 }];
  public segmentList = [{ createdDate: '', cabinClass: '', origin: '', destination: '', departure: '' }];
  public agentInfo = { name: '', address: '', mobileNo: '', email: '', code: '', tnxNumber: '' };
  public ticketDetails = { pnr: '', uniqueTransID: '', bookingDate: '', leadPaxName: '' };
  public totalPrice = 0;
  // ----------------------------------------------------

  client: ClientSettings = new ClientSettings();
  public reportForm: FormGroup;
  public mailInvoiceForm: FormGroup;
  public mailVoucharForm: FormGroup;
  public changeStatusForm: FormGroup;
  ///////////////////////////////////////////////////
  public passengerLists = [];
  ticketInfo: any;
  segmentInfo = [];
  fareBreakdown: any;
  penalty = [];
  totalPaxCount = 0;
  totalAdditionalPrice = 0;
  totalPenalty = 0;
  TotalPrice = 0;
  individualMarkup = 0;
  extraService = [];
  extraServiceExists = false;
  totalExtraServiceCharge = 0;
  ///////////////////////////////////////////////////
  public userList = [];
  public agentList = [];
  public airportList = [];
  public airlineList = [];
  public reportList = [];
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
  currentDate: NgbDateStruct = { year: this.now.getFullYear(), month: this.now.getMonth() + 1, day: this.now.getDate() };
  OriginalselectedPassengerList = [];
  urlStatusPerior = '';
  public agentId = 0;
  pageSizeList = [];
  searchValueChanged = false;
  pageNoChanged = false;
  public agent;
  public actionPermission_list = [];
  public staticURLPassport = 'wwwroot/Uploads/Agent/Passenger/Passport/';
  public localURLPassport = '';
  exportTypeList = [];
  zoneList = [];
  bookingTypeList = [];
  ticketType = {
      All:"All",
      Manual: "Manual",
      Import:"Import",
  };
  ticketTypesArray = Object.entries(this.ticketType).map(([key, value]) => ({ key, value }));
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

  constructor(private calendar: NgbCalendar,
    private modalService: NgbModal,
    private datePipe: DatePipe,
    private formBuilder: FormBuilder,
    private router: Router,
    private dateValidation: DataValidationService,
    private route: ActivatedRoute,
    public commonService: CommonService,
    private notifyService: NotificationService,
    private confirmationService: ConfirmationService
  ) {
    this.createForm();
    this.localURLPassport = environment.baseUrl + this.staticURLPassport;
    this.paramsSubscription = this.route.params.subscribe(() => {
      this.urlStatus = this.route.snapshot.params.status;
      this.reportForm.controls.status.setValue(this.statusSetter(this.urlStatus));
      this.setDate(0);
    });
  }

  statusSetter(urlStatus) {
    if (urlStatus === 'Failed') {
      return 'Failed';
    } else if (urlStatus === 'Cancel') {
      return 'Cancelled';
    } else if (urlStatus === 'Manual') {
      return 'All';
    }else if (urlStatus === 'Import') {
      return 'Import';
    } else if (urlStatus === 'Manual-B2B') {
      return 'Manual-B2B';
    } else if (urlStatus === 'All') {
      return 'Issued';
    } else if (urlStatus === 'Void') {
      return 'Void';
    } else if (urlStatus === 'Details') {
      return 'Issued';
    }
  }

  createForm() {
    const currentDate = this.datePipe.transform(new Date(), 'yyyy-MM-dd');
    this.reportForm = this.formBuilder.group({
      agentId: [null],
      status: [null],
      fromDate: [currentDate],
      toDate: [currentDate],
      pnr: [''],
      uniqueTransId: [''],
      pageSize: [30],
      pageNo: [1],
      zoneId: [null],
      bookingType: [null]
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
  }

  ngOnInit(): void {
    this.getMenuPermissionList();
    this.pageSizeList = this.commonService.GetItemPerPage();
    this.exportTypeList = this.commonService.GetExportType();
    this.urlStatus = this.route.snapshot.params.status;
    console.log('url', this.urlStatus);
    this.changeStatusList = [
      { id: 'TicketConfirmed', name: 'Ticket Confirmed' },
      { id: 'TicketCancelled', name: 'Ticket Cancelled' },
    ];
    this.reportForm.valueChanges.subscribe(() => {
      this.searchValueChanged = true;
    });
    this.onResize();
    this.getAgentList();
    this.getZoneList();
    this.getBookingTypeList();
    this.isPageLoading = true;
    this.getUserAdminPin();
    this.clientInfo = this.client.getClientInfo();
  }

  getUserList() {
    this.commonService.getData(environment.userList).subscribe(
      (res: any) => {
        this.userList = res;
        console.log(this.userList);
      }, () => {
        // this.notifyService.showError("Data Not Found.", "Please Try again!");
      }
    );
  }

  getMenuPermissionList() {
    this.commonService.GetRoleWiseActionsPermission(this.router.url).subscribe(
      (res: any) => {
        this.actionPermission_list = res;
      },
      (error) => {
        console.log(error);
        this.actionPermission_list = [];
      }
    );
  }

  getAgentList() {
    this.commonService.getData(environment.agentinfoDrpodownList).subscribe(
      (res: any) => {
        this.agentList = res;
        console.log(this.agentList);
      }, () => {
        // this.notifyService.showError("Data Not Found.", "Please Try again!");
      }
    );
  }

  getAirlineList() {
    this.commonService.getData(environment.airlineList).subscribe(
      (res: any) => {
        this.airlineList = res;
        console.log(this.airlineList);
      }, () => {
        // this.notifyService.showError("Data Not Found.", "Please Try again!");
      }
    );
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
    if (this.urlStatus === 'Failed') {
      this.reportForm.controls.status.setValue('Failed');
    }
    if (this.urlStatus === 'Cancel') {
      this.reportForm.controls.status.setValue('Cancelled');
    }
     if (this.urlStatus === 'Manual') {
    //   this.reportForm.controls.status.setValue('Manual');
    // }else if (this.urlStatus === 'Import') {
    //   this.reportForm.controls.status.setValue('Import');
    } else if (this.urlStatus === 'All') {
      this.reportForm.controls.status.setValue('Issued');
    } else if (this.urlStatus === 'Void') {
      this.reportForm.controls.status.setValue('Void');
    }else if (this.urlStatus === 'CancelOrderTicket') {
      this.reportForm.controls.status.setValue('CancelOrder');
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
    const zoneId = this.reportForm.get('zoneId').value;
    const agentId = this.reportForm.get('agentId').value;
    const pnr = this.reportForm.get('pnr').value;
    const bookingId = this.reportForm.get('uniqueTransId').value;
    const bookingType = this.reportForm.get('bookingType').value;

    const dateDiff = this.dateValidation.DateDifference(fromDate, toDate)

    if(!agentId && !pnr && !bookingId && !zoneId && !dateDiff && !bookingType){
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
    this.commonService.postData(environment.airticketingreportList + `?isPageLoading=${false}&pageNumber=${pageNoToSend}&pageSize=${pageSizeToSend}`,
      this.reportForm.value, true).subscribe(
        (res: any) => {
          this.reportList = res.data;
          this.totalRecords = res.totalRecords;
          this.pageSize = res.pageSize;
          this.pageNo = res.currentPageNumber;
          console.log('report list :', this.reportList);
        }, () => {
          // this.notifyService.showError("Data Not Found.", "Please Try again!");
        }
      );
    this.pageNoChanged = false;
    this.searchValueChanged = false;
  }

  customEvent(e, flag, data) {
    const statusToSend =
      this.urlStatus === 'Failed' ? this.urlStatus :
        this.urlStatus === 'Cancel' ? 'Cancelled' :
          this.urlStatus === 'Void' ? this.urlStatus :
            this.urlStatus === 'Manual' ? 'Confirmed' :
              'Confirmed';
    switch (flag) {
      case 1:
        window.open('/reports/agentinfo/' + data.bookingId, '_blank');
        break;

      case 2:
        if (data.status === 'Ticket Cancelled') {
          window.open('/reports/ticketdetails-cancel/' + data.uniqueTransID + '/' + this.urlStatus, '_blank');
        } else {
          window.open('/reports/pnrdetails/' + data.uniqueTransID, '_blank');
        }
        break;

      case 3:
        if (data.status === 'Ticket Cancelled') {
          window.open('/reports/ticketdetails-cancel/' + data.uniqueTransID + '/' + this.urlStatus, '_blank');
        } else {
          window.open('/reports/ticketdetails/' + data.uniqueTransID + '/' + statusToSend, '_blank');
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
        window.open('/tickets/ticket-details-editable/' + data.uniqueTransID + '/' + statusToSend, '_blank');
        break;

      case 11: // status log
        localStorage.removeItem('historyData');
        localStorage.setItem('historyData', JSON.stringify(data));
        window.open('/reports/status-log/' + data.id, '_blank');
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
    this.modalService.open(content, { size: 'md', ariaLabelledBy: 'modal-basic-title' }).result.then(() => {
    }, () => {
    });
  }

  openMailVouchar(content, data) {
    this.mailVoucharForm.controls.uniqueTransId.setValue(data.uniqueTransID);
    this.modalService.open(content, { size: 'md', ariaLabelledBy: 'modal-basic-title' }).result.then(() => {
    }, () => {
    });
  }

  onClickMailSend() {
    const doc = document.getElementById('Invoice');
   
    //const doc = document.getElementById('ui-view');
    //console.log(doc.innerHTML);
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

  searchCollapse() {
    this.isCollapsed = !this.isCollapsed;
    this.onResize();
  }

  getAgentInfoByCode(code) {
    this.commonService.getData(environment.getAgentByCode + '/' + code).subscribe(
      (res: any) => {
        this.agentId = res.id;
        //this.refundForm.controls.agentId.setValue(res.id);
      }, () => {
        // this.notifyService.showError("Data Not Found.", "Please Try again!");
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
  agentInfos1(agentId) {
    this.commonService.getData(environment.agentInfo + '/' + agentId).subscribe(
      (res: any) => {
        this.agent = res;
        console.log(this.agent);
      },
      error => {
        // this.notifyService.showError("Data Not Found.", "Please Try again!");
        //this.ngSpinner.hide();
      }
    );
  }
  agentInfos(data) {
    this.commonService.getData(environment.agentInfo + '/' + data.agentId).subscribe(
      (response: any) => {
        this.agent = response;
        this.isAgentHaultStatus(data);
      }, () => {
        this.notifyService.showError('No Agent found', 'Please Try again!');
      }
    );
  }

  isAgentHaultStatus(data) {
    this.commonService.getData(environment.checkHaultStatusAgentinfo + '/' + this.agent.apiUserId).subscribe(
      (res: any) => {
        console.log(res);
        if (res.isHaultStatus) {
          this.confirmationService.confirm('md', 'Warning', 'This Agent Account is on Halt.', 'Proceed', 'Cancel', '#ffe6e6')
            .then((confirmed) => {
              if (confirmed) {
                this.openChangeStatus(data);
              }
            })
        } else {
          this.openChangeStatus(data);
        }
      },
      (error) => {
        console.log(error);
        this.notifyService.showWarning('Agent not Checked..', 'Fail!');
      }
    );
  }

  openChangeStatus(data) {
    const modalRef = this.modalService.open(StatusChangeComponent, { size: 'lg', backdrop: 'static', scrollable: true });
    modalRef.componentInstance.title = 'Ticket Status Change';
    modalRef.componentInstance.btnOkText = 'Save';
    modalRef.componentInstance.btnCancelText = 'Abort';
    modalRef.componentInstance.fromList = data;
    modalRef.result.then(result => {
      if (result) {
        console.log('modal returned true');
        this.search();
      }
    });
  }

  openRefund(data) {
    const matchingValues = this.reportList.filter(x => x.uniqueTransID.trim() === data.uniqueTransID.trim());
    const modalRef = this.modalService.open(TicketRefundComponent, { size: 'xl', backdrop: 'static', scrollable: true });
    modalRef.componentInstance.title = 'Refund Adjustment';
    modalRef.componentInstance.btnOkText = 'Refund';
    modalRef.componentInstance.btnCancelText = 'Abort';
    modalRef.componentInstance.fromList = data;
    modalRef.componentInstance.agentInfo = this.agent;
    modalRef.componentInstance.matchingValues = matchingValues
    modalRef.result.then(result => {
      if (result) {
        this.search();
      }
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
        this.OriginalselectedPassengerList = this.selectedPassengerList;
      }, () => {
        // this.notifyService.showError("Data Not Found.", "Please Try again!");
      }
    );
  }

  getInvoiceInfo1(uniqueTransId) {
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
        if (this.ticketInfo.agentId > 0) {
          this.agentInfos1(this.ticketInfo.agentId);
        }
        this.passengerList1.forEach(element => {
          this.totalPrice += element.totalPriceEdited ? element.totalPriceEdited : element.totalPrice;
        });
        console.log('passenger list1:', this.passengerList1);
      }, () => {
        // this.ngSpinner.hide();
      }
    );
  }

  ngOnDestroy() {
    this.paramsSubscription.unsubscribe();
  }

  setDate(day) {
    const tempFromDate = this.datePipe.transform(new Date().setDate(new Date().getDate() - Number(day)), 'yyyy-MM-dd');
    const tempToDate = this.datePipe.transform(new Date(), 'yyyy-MM-dd');
    if (tempFromDate !== this.reportForm.controls.fromDate.value || tempToDate !== this.reportForm.controls.toDate.value) {
      this.reportForm.patchValue({
        fromDate: this.datePipe.transform(new Date().setDate(new Date().getDate() - Number(day)), 'yyyy-MM-dd'),
        toDate: this.datePipe.transform(new Date(), 'yyyy-MM-dd')
      });
    }
    this.reportForm.controls.pageNo.setValue(1);
    this.getReport();
  }

  exportSearch(event) {
    if (event === undefined) {
      return false
    }
    console.log('Event value ', event);
    this.fileDownloadExcel(event);
  }

  fileDownloadExcel = (fileName) => {
    this.commonService.fileDownloadPost(environment.ticketingB2BExportExcel + `?type=${fileName}&isPageLoading=${false}`, this.reportForm.value).subscribe((event: any) => {
      // console.log(event);
      if (event !== undefined && event.type === HttpEventType.UploadProgress) {
        console.log('download in progress');
      } else if (event !== undefined && event.type === HttpEventType.Response) {
        // console.log(event.body.type)
        if (event.body.type === 'application/json') {
          this.notifyService.showWarning('We could not find any data to build ' + fileName + ' File', 'No Data Found!!');
        } else {
          this.downloadFile(event);
        }
      }
    });
  }

  getZoneList() {
    this.commonService.getData(environment.zoneDropdownList).subscribe(
      (res: any) => {
        this.zoneList = res;
        this.zoneList.push({ id: -1, name: 'No Zone' });
        console.log(this.zoneList);
      }
    );
  }

  getBookingTypeList() {
    this.commonService.getData(environment.getBookingTypeList).subscribe(
      (res: any) => {
        this.bookingTypeList = res.data;
      },
      (error) => {
        console.log(error);
      }
    );
  }

  private downloadFile = (data: HttpResponse<Blob>) => {
    const downloadedFile = new Blob([data.body], { type: data.body.type });
    const a = document.createElement('a');
    a.setAttribute('style', 'display:none;');
    document.body.appendChild(a);
    a.download = 'Air Ticketing Report B2B ' + this.datePipe.transform(new Date(), 'yyyy-MM-dd hh-mm');

    a.href = URL.createObjectURL(downloadedFile);
    a.target = '_blank';
    a.click();
    document.body.removeChild(a);
  }

  //.........................................................
  AnyValidBaggageExists() {
    this.extraServiceExists = false;
    this.totalExtraServiceCharge = 0;
    if (this.extraService !== undefined && this.extraService !== null) {
      this.extraService.forEach(item => {
        const target = this.reportList.find(x => x.paxId === item.fK_PaxId);
        if (target !== null && target !== undefined) {
          item.paxName = target.fullName;
          item.valid = true;
          this.totalExtraServiceCharge += item.price
          this.extraServiceExists = true;
        }
      })
    }
  }

  getInvoiceInfo(uniqueTransId) {
    //const uniqueTransId: string = this.activeRoute.snapshot.params.id;
    this.commonService.getData(environment.invoiceReport + `?uniqueTransId=${uniqueTransId}`).subscribe(
      (res: any) => {
        console.log(res);
        this.agent = res.agentInfo;
        this.passengerLists = res.passengerInfo;
        this.ticketInfo = res.ticketInfo;
        this.segmentInfo = res.segments;
        this.fareBreakdown = res.fareBreakdown;
        this.penalty = res.penalty;
        this.extraService = res.extraServices;
        this.AnyValidBaggageExists();
        this.passengerInfos(res.ticketInfo.passengerIds, uniqueTransId);
        if (this.ticketInfo.agentId > 0) {
          this.agentInfos1(this.ticketInfo.agentId);
        }
        this.totalPaxCount = 0;
        this.fareBreakdown.forEach((data) => {
          this.totalPaxCount += data.passengerCount;
        });

        this.totalAdditionalPrice = 0;
        this.totalPenalty = 0;
        this.TotalPrice = 0;

        this.individualMarkup = this.ticketInfo?.ticketType === 'Manual' ? (this.ticketInfo.markup / this.totalPaxCount) : 0;
        this.fareBreakdown.forEach((data) => {
          console.log('sdlfkslf', data)
          this.TotalPrice += (data?.passengerCount ?? 0) *
            (((data?.basePrice ?? 0) + (data?.tax ?? 0) + (data?.ait ?? 0) + (data?.discount ?? 0) + this.individualMarkup));
          this.totalAdditionalPrice += ((data?.reissueCharge ?? 0) * (data?.passengerCount ?? 0));
        });

        console.log('penalty', this.penalty);

        this.penalty.sort((a, b) => a.reissueNo.localeCompare(b.reissueNo));

        if (this.penalty && this.penalty.length > 0) {
          this.penalty.forEach(item => {
            this.totalAdditionalPrice += item.reissueCharge;
          });
          this.totalPenalty += this.penalty[0]?.panalty;
        }
      },
      error => {
       // this.ngSpinner.hide();
      }
    );
  }

  //.........................................................

}
