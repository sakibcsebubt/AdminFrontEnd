import { DatePipe } from '@angular/common';
import { Component, HostListener, OnDestroy, OnInit } from '@angular/core';
import { FormBuilder, FormGroup } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { NgbCalendar, NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { CommonService } from 'src/app/shared/service/common.service';
import { NotificationService } from 'src/app/shared/service/notification.service';
import { environment } from 'src/environments/environment';
import { ClientSettings } from 'src/settings/clientSettings';
import { StatusChangeComponent } from "../../modals/status-change/status-change.component";
import { ConfirmationService } from 'src/app/shared/service/confirmation.service';
import { Subscription } from "rxjs";
import { HttpEventType, HttpResponse } from '@angular/common/http';
import { DataValidationService } from 'src/app/shared/service/data-validation.service';

@Component({
  selector: 'app-airbooking',
  templateUrl: './airbooking.component.html',
  styleUrls: ['./airbooking.component.scss']
})

export class AirbookingComponent implements OnInit, OnDestroy {
  paramsSubscription: Subscription;

  @HostListener('document:keydown.enter')
  onDocumentKeydownEnter() {
    this.search();
  }

  client: ClientSettings = new ClientSettings();
  clientInfo: any;
  public reportForm: FormGroup;
  public mailInvoiceForm: FormGroup;
  public mailVoucharForm: FormGroup;
  public changeStatusForm: FormGroup;
  public refundForm: FormGroup;
  public changeStatusList = [];
  public agentList = [];
  public reportList = [];
  public statusList = [];
  public type_List = [];
  exportTypeList = [];
  public closeResult: string;
  pageNo = 1;
  pageSize = 30;
  totalRecords: number;
  isPageLoading = false;
  isCollapsed = false;
  public currentItem;
  public cancellationServiceCharge = 0;
  public ticketingPrice = 0;
  adjustmentDate;
  public currentBalance = 0;
  public adminPin = '';
  public passengerList = [];
  public currentStatus = null;
  public urlStatus = '';
  public fromDate = '';
  public toDate = '';
  segmentList = [];
  public agentId = 0;
  pageSizeList = [];
  searchValueChanged = false;
  pageNoChanged = false;
  public agent;
  public actionPermission_list = [];

  constructor(private modalService: NgbModal,
    private calendar: NgbCalendar,
    private datePipe: DatePipe,
    private formBuilder: FormBuilder,
    private router: Router,
    private dateValidation: DataValidationService,
    private route: ActivatedRoute,
    private confirmationService: ConfirmationService,
    public commonService: CommonService,
    private notifyService: NotificationService) {
    this.clientInfo = this.client.getClientInfo();
    this.createForm();

    this.statusList = [
      { id: '', name: 'All' },
      { id: 'Hold', name: 'Hold' },
      { id: 'Pending', name: 'Pending' },
      { id: 'Booked', name: 'Booked' },
      { id: 'Failed', name: 'Failed' },
      { id: 'Cancelled', name: 'Cancelled' },
      { id: 'Expired', name: 'Expired' }
    ];
    this.paramsSubscription = this.route.params.subscribe(() => {
      this.pageNo = 1;
      this.urlStatus = this.route.snapshot.params.status;
      if (this.urlStatus === 'Failed') {
        this.reportForm.controls.status.setValue('Failed');
        this.setDate(0);
      } else if (this.urlStatus === 'Cancel') {
        this.reportForm.controls.status.setValue('Cancelled');
        this.setDate(0);
      } else if (this.urlStatus === 'Expired') {
        this.reportForm.controls.status.setValue('Expired');
        this.setDate(0);
      } else if (this.urlStatus === 'All') {
        this.reportForm.controls.status.setValue('Booked');
        this.setDate(0);
      } else if (this.urlStatus === 'Details') {
        this.reportForm.controls.status.setValue('Booked');

        this.toDate = this.datePipe.transform(new Date(), 'yyyy-MM-dd');
        this.reportForm.controls.fromDate.setValue(this.toDate);
        this.reportForm.controls.toDate.setValue(this.toDate);

        const searchValue = JSON.parse(localStorage.getItem('searchValue'));
        if (searchValue) {
          this.reportForm.patchValue({
            toDate: searchValue.toDate,
            fromDate: searchValue.fromDate
          });
          localStorage.removeItem('searchValue');
        }
        this.setDate(0);
      }
    });
  }

  statusSetter(urlStatus) {
    if (urlStatus === 'Failed') {
      return 'Failed';
    } else if (urlStatus === 'Cancel') {
      return 'Cancelled';
    } else if (urlStatus === 'Expired') {
      return 'Expired';
    } else if (urlStatus === 'All') {
      return 'Booked';
    } else if (urlStatus === 'Details') {
      return 'Booked';
    }
  }

  createForm() {
    const currentDate = this.datePipe.transform(new Date(), 'yyyy-MM-dd');
    this.reportForm = this.formBuilder.group({
      agentId: [null],
      status: [''],
      fromDate: [currentDate],
      toDate: [currentDate],
      pnr: [''],
      uniqueTransId: [''],
      roleId: [0],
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
      payMode: false,
      pnr: ['']
    });

    this.refundForm = this.formBuilder.group({
      agentId: [null],
      pnr: [''],
      transactionId: [''],
      ticketNumbers: [''],
      cancellationCharge: [0],
      amount: [0],
      isInstantAdjustment: [true],
      adjustmentDate: [''],
      remarks: ['']
    });
  }

  ngOnInit(): void {
    this.getMenuPermissionList();
    this.pageSizeList = this.commonService.GetItemPerPage();
    this.changeStatusList = [
      { id: 'BookingConfirmed', name: 'Booking Confirmed' },
      { id: 'TicketConfirmed', name: 'Ticket Confirmed' },
      { id: 'BookingCancelled', name: 'Booking Cancelled' },
    ];
    this.reportForm.valueChanges.subscribe(() => {
      this.searchValueChanged = true;
    });
    this.onResize();
    this.getAgentList();
    this.isPageLoading = true;
    this.getUserAdminPin();
    this.exportTypeList = this.commonService.GetExportType();
  }

  getAgentList() {
    this.commonService.getData(environment.agentinfoDrpodownList).subscribe(
      (res: any) => {
        this.agentList = res;
        //console.log(this.agentList);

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

    console.log(this.reportForm.value)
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

    const pageNoToSend = this.searchValueChanged && !this.pageNoChanged ? 1 : this.reportForm.get('pageNo').value ?? 1;
    const pageSizeToSend = this.searchValueChanged ? this.reportForm.get('pageSize').value ?? 30 : this.pageSize;
    this.reportForm.patchValue({
      pageNo: pageNoToSend
    });
    //console.log(this.reportForm.value);
    this.commonService.postData(environment.airbookingreportList + `?isPageLoading=${false}&pageNumber=${pageNoToSend}&pageSize=${pageSizeToSend}`,
      this.reportForm.value).subscribe(
        (res: any) => {
          console.log(res, 'Main Output ');
          this.reportList = res.data;
          
          this.reportList.forEach(element => {
            // element.segmentInfoes = 
          });
          this.totalRecords = res.totalRecords;
          this.pageSize = res.pageSize;
          this.pageNo = res.currentPageNumber;
          //console.log(this.reportList);
        });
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
        window.open('/reports/ticketdetails/' + data.uniqueTransID + '/' + statusToSend, '_blank');
        break;

      case 3:
        window.open('/reports/ticketdetails/' + data.uniqueTransID + '/' + statusToSend, '_blank');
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

      case 11: // Re-booking
        localStorage.setItem('historyData', JSON.stringify(data));
        window.open('/reports/booking-log/' + data.uniqueTransID, '_blank');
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
    const mailInfo = {
      toEmail: this.mailInvoiceForm.controls.mailTo.value,
      ccEmail: this.mailInvoiceForm.controls.ccTo.value,
      Subject: this.mailInvoiceForm.controls.subject.value,
      body: this.mailInvoiceForm.controls.mailBody.value,
      uniqueTransID: this.mailInvoiceForm.controls.uniqueTransId.value
    };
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
        //console.log(error);
      }
    );
  }

  onClickVoucharMailSend() {
    const mailInfo = {
      toEmail: this.mailVoucharForm.controls.mailTo.value,
      ccEmail: this.mailVoucharForm.controls.ccTo.value,
      Subject: this.mailVoucharForm.controls.subject.value,
      body: this.mailVoucharForm.controls.mailBody.value,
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
        //console.log(error);
      }
    );
  }

  getUserAdminPin() {
    this.commonService.getData(environment.adminpinByUser).subscribe(
      (res: any) => {
        //console.log('admin pin', res);
        this.adminPin = res?.pin;
      },
      (error) => {
        //console.log(error);
      }
    );
  }

  agentInfo(data) {
    this.commonService.getData(environment.agentInfo + '/' + data.agentId).subscribe(
      (response: any) => {
        this.agent = response;
        this.isAgentHaultStatus(data);
      });
  }

  isAgentHaultStatus(data) {
    this.commonService.getData(environment.checkHaultStatusAgentinfo + '/' + this.agent.apiUserId).subscribe(
      (res: any) => {
        //console.log(res);
        if (res.isHaultStatus) {
          this.confirmationService.confirm('md', 'Warning', 'This Agent Account is on Hault.', 'Proceed', 'Cancel', '#ffe6e6')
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
        this.notifyService.showWarning('Agent not Checked..', 'Fail!');
      }
    );

  }

  openChangeStatus(data) {
    const modalRef = this.modalService.open(StatusChangeComponent, { size: 'lg', backdrop: 'static', scrollable: true });
    modalRef.componentInstance.title = 'Booking Status Change';
    modalRef.componentInstance.btnOkText = 'Save';
    modalRef.componentInstance.btnCancelText = 'Abort';
    modalRef.componentInstance.fromList = data;
    modalRef.result.then(result => {
      if (result) {
        this.search();
      }
    });
  }

  openRefund(content, data) {
    this.currentItem = data;
    this.refundForm.controls.transactionId.setValue(data.uniqueTransID);
    this.refundForm.controls.pnr.setValue(data.pnr);
    this.refundForm.controls.ticketNumbers.setValue(data.ticketNumbers);
    this.adjustmentDate = this.calendar.getToday();
    ////console.log(this.adjustmentDate);
    this.refundForm.controls.adjustmentDate.setValue(this.adjustmentDate);
    this.refundForm.controls.cancellationCharge.setValue(0);
    this.ticketingPrice = data.ticketingPrice;
    this.refundForm.controls.amount.setValue(data.ticketingPrice - this.cancellationServiceCharge);
    this.getAgentInfoByCode(data.agentCode);
    if (this.agentId > 0) {
      this.refundForm.controls.agentId.setValue(this.agentId);
      this.modalService.open(content, { size: 'xl', ariaLabelledBy: 'modal-basic-title' }).result.then(() => {
      }, () => {
      });
    }

  }

  getAgentInfoByCode(code) {
    this.commonService.getData(environment.getAgentByCode + '/' + code).subscribe(
      (res: any) => {
        this.agentId = res.id;
        this.refundForm.controls.agentId.setValue(res.id);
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

  onAdjustmentDateChange(event) {
    const currentDate = this.calendar.getToday();
    if (event.day + '' + event.month + '' + event.year === currentDate.day + '' + currentDate.month + '' + currentDate.year) {
      this.refundForm.controls.isInstantAdjustment.setValue(true);
    } else {
      this.refundForm.controls.isInstantAdjustment.setValue(false);
    }
  }

  onClickRefundSubmit() {
    const adjustmentDate = this.refundForm.controls.adjustmentDate.value;
    const sendObj = {
      agentId: this.refundForm.controls.agentId.value,
      uniqueTransID: this.refundForm.controls.transactionId.value,
      pnr: this.refundForm.controls.pnr.value,
      cancellationCharge: this.refundForm.controls.cancellationCharge.value,
      serviceCharge: this.cancellationServiceCharge,
      amount: this.refundForm.controls.amount.value,
      isInstantAdjustment: this.refundForm.controls.isInstantAdjustment.value,
      adjustmentDate: adjustmentDate.year + '/' + adjustmentDate.month + '/' + adjustmentDate.day,
      remarks: this.refundForm.controls.remarks.value
    };

    this.commonService.postData(environment.ticketRefundProcess, sendObj).subscribe(
      (res: any) => {
        if (res > 0) {
          this.notifyService.showSuccess('Data successfully updated..', 'Thanks!');
          this.getReport();
          this.refundForm.reset();
        } else {
          this.notifyService.showWarning('Data not updated..', 'Fail!');
        }
      },
      (error) => {
        this.notifyService.showWarning('Data not updated..', 'Fail!');
      }
    );
  }

  statusOnChange(event) {
    this.currentStatus = event;
  }

  passengerInfos(ids, uniqueTransID) {
    this.commonService.getData(environment.passengerListByIds + '/' + ids + '/' + uniqueTransID).subscribe(
      (res: any) => {
        this.passengerList = res.passengers; 
      });
  }

  onTicketNoChange(index, value) {
    this.passengerList[index].ticketNumbers = value;
  }

  segmentInfos(uniqueTransID) {
    this.commonService.getData(environment.segmentsByTransactionId + '/' + uniqueTransID).subscribe(
      (res: any) => {
        this.segmentList = res.segments;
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
    if (tempFromDate !== this.reportForm.controls.fromDate.value || tempToDate !== this.reportForm.controls.toDate.value) {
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
  getMenuPermissionList() {
    this.commonService.GetRoleWiseActionsPermission(this.router.url).subscribe(
      (res: any) => {
        this.actionPermission_list = res;
      },
      (error) => { 
        this.actionPermission_list = [];
      }
    );
  }
  fileDownloadExcel = (fileName) => {
    const obj={
      agentId :this.reportForm.controls.agentId?.value ?? 0, 
      fromDate: this.reportForm.controls.fromDate?.value,
      pageNo :this.searchValueChanged && !this.pageNoChanged ? 1 : this.reportForm.get('pageNo').value ?? 1,
      pageSize: this.searchValueChanged ? this.reportForm.get('pageSize').value ?? 30 : this.pageSize,
      pnr :this.reportForm.controls.pnr?.value,
      refundStatus:this.reportForm.controls.refundStatus?.value,
      toDate: this.reportForm.controls.toDate?.value, 
      uniqueTransId: this.reportForm.controls.uniqueTransId?.value,
      status:this.reportForm.controls.status?.value
    } 
    let url = environment.airBookingB2B_ExcellExport + `?isPageLoading=${false}&type=${fileName}&agentId=${obj.agentId}&status=${obj.status}`;
    if (obj.pnr?.trim() !== '' && obj.pnr !== null && obj.pnr !== undefined) {
      url += `&pnr=${obj?.pnr}`;
    }
    if (obj.uniqueTransId?.trim() !== '' && obj.uniqueTransId !== null && obj.uniqueTransId !== undefined) {
      url += `&uniqueTransId=${obj.uniqueTransId}`;
    } 
    if (obj.fromDate?.trim() !== '' && obj.fromDate !== null && obj.fromDate !== undefined) {
      url += `&fromDate=${obj.fromDate}`;
    }
    if (obj.toDate?.trim() !== '' && obj.toDate !== null && obj.toDate !== undefined) {
      url += `&toDate=${obj.toDate}`;
    } 
    const pageNoToSend = this.searchValueChanged && !this.pageNoChanged ? 1 : this.reportForm.get('pageNo').value ?? 1;
    const pageSizeToSend = this.searchValueChanged ? this.reportForm.get('pageSize').value ?? 30 : this.pageSize;
    this.reportForm.patchValue({
      pageNo: pageNoToSend
    }); 
    this.commonService.nativeDownload(url);
  }
  exportSearch(event) {
    if (event === undefined) {
      return false
    } 
    this.fileDownloadExcel(event);
  } 

  getLimit(data,uniqueTransID){
    console.log("log",data)
    this.commonService.postData(environment.getLastTicketingTime , data).subscribe(
    (res: any) => {
      if(res.item2.isSuccess){
      if(res.item1.lastTicketTime!=null&&res.item1.lastTicketTime!=''){
       this.updateLastTicketingDate(uniqueTransID,res.item1.lastTicketTime);
       
        
      }
     
     else{this.notifyService.showWarning(res.message, 'Please Try again Later! after 5 mins');}
    }
    else{ this.notifyService.showWarning(res.message, 'Please Try again Later! after 5 mins')}
     
    });
  }
  updateLastTicketingDate(uniqueTransID,lastTicketingDate){
  
   var data={UniqueTransID:uniqueTransID,
    LastTicketingTime:lastTicketingDate.toString()};
    
    this.commonService.postData(environment.updateLastTicketingTime,data).subscribe(
      (res: any) => {
        if(res.isSuccess){
       
        this.getReport();}
       
      });
  }
}

