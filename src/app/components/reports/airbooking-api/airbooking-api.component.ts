import {DatePipe} from '@angular/common';
import {Component, HostListener, OnDestroy, OnInit} from '@angular/core';
import {FormBuilder, FormGroup} from '@angular/forms';
import {ActivatedRoute, Router} from '@angular/router';
import {NgbCalendar, NgbModal} from '@ng-bootstrap/ng-bootstrap';
import {NgxSpinnerService} from 'ngx-spinner';
import {CommonService} from 'src/app/shared/service/common.service';
import {NotificationService} from 'src/app/shared/service/notification.service';
import {environment} from 'src/environments/environment';
import {ClientSettings} from 'src/settings/clientSettings';
import {Subscription} from "rxjs";
import { HttpEventType, HttpResponse } from '@angular/common/http';
import { DataValidationService } from 'src/app/shared/service/data-validation.service';

@Component({
  selector: 'app-airbooking-api',
  templateUrl: './airbooking-api.component.html',
  styleUrls: ['./airbooking-api.component.scss']
})
export class AirbookingApiComponent implements OnInit, OnDestroy {
  paramsSubscription: Subscription

  @HostListener('document:keydown.enter')
  onDocumentKeydownEnter() {
    this.getReport();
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
  public currentStatus = 'TicketConfirmed';
  public urlStatus = '';
  public fromDate = '';
  public toDate = '';
  segmentList = [];
  public agentId = 0;
  public type_List = [];
  exportTypeList = [];
  pageSizeList = [];
  searchValueChanged = false;
  pageNoChanged = false;

  constructor(private ngSpinner: NgxSpinnerService,
              private modalService: NgbModal,
              private calendar: NgbCalendar,
              private datePipe: DatePipe,
              private formBuilder: FormBuilder,
              private dateValidation: DataValidationService,
              private router: Router,
              private route: ActivatedRoute,
              private commonService: CommonService,
              private notifyService: NotificationService) {
    this.clientInfo = this.client.getClientInfo();
    this.createForm();
    this.statusList = [
      {id: '', name: 'All'},
      {id: 'Hold', name: 'Hold'},
      {id: 'Pending', name: 'Pending'},
      {id: 'Booked', name: 'Booked'},
      {id: 'Failed', name: 'Failed'},
      {id: 'Cancelled', name: 'Cancelled'},
      {id: 'Expired', name: 'Expired'}
    ];
    this.paramsSubscription = this.route.params.subscribe(() => {
      this.pageNo = 1;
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

    this.changeStatusForm = this.formBuilder.group({
      id: [0],
      uniqueTransID: [''],
      status: [null],
      remarks: [''],
      pin: [''],
      payMode: false,
      pnr: ['']
    });
  }

  ngOnInit(): void {
    this.pageSizeList = this.commonService.GetItemPerPage();
    this.changeStatusList = [
      {id: 'BookingConfirmed', name: 'Booking Confirmed'},
      {id: 'TicketConfirmed', name: 'Ticket Confirmed'},
      {id: 'BookingCancelled', name: 'Booking Cancelled'},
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
    console.log(this.reportForm.value);
    this.commonService.postData(environment.airbookingApiReportList + `?isPageLoading=${false}&pageNumber=${pageNoToSend}&pageSize=${pageSizeToSend}`,
      this.reportForm.value).subscribe(
      (res: any) => {
        console.log(res);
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
      case 1:
        window.open('/reports/agentinfo/' + data.bookingId, '_blank');
        break;

      case 2:
        window.open('/reports/ticketdetails/' + data.uniqueTransID + '/Confirmed', '_blank');
        break;

      case 3:
        window.open('/reports/ticketdetails/' + data.uniqueTransID + '/Confirmed', '_blank');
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
    }
  }

  pageChangeEvent(pageNo: number) {
    this.reportForm.patchValue({
      pageNo
    });
    this.pageNoChanged = true;
    this.getReport();
  }

  getUserAdminPin() {
    this.commonService.getData(environment.adminpinByUser).subscribe(
      (res: any) => {
        console.log('admin pin', res);
        this.adminPin = res?.pin;
      },
      (error) => {
        console.log(error);
      }
    );
  }

  openChangeStatus(content, data) {
    this.currentItem = data;
    this.changeStatusForm.reset();
    if (data.status === 'Booked') {
      this.changeStatusList = [
        {id: 'BookingCancelled', name: 'Booking Cancelled'},
        {id: 'TicketConfirmed', name: 'Ticket Confirmed'},
      ];
    } else if (data.status === 'Booking Failed') {
      this.changeStatusList = [
        {id: 'BookingConfirmed', name: 'Booking Confirmed'},
        {id: 'TicketConfirmed', name: 'Ticket Confirmed'},
      ];
    } else if (data.status === 'Booking Cancelled') {
      this.changeStatusList = [
        {id: 'BookingConfirmed', name: 'Booking Confirmed'},
        {id: 'BookingExpired', name: 'Booking Expired'},
      ];
    }

    this.passengerInfos(this.currentItem.passengerIds, this.currentItem.uniqueTransID);
    this.segmentInfos(this.currentItem.uniqueTransID);
    this.changeStatusForm.controls.pnr.setValue(this.currentItem.pnr);
    this.modalService.open(content, {size: 'md', ariaLabelledBy: 'modal-basic-title'}).result.then(() => {
    }, () => {
    });
  }

  onChangeStatusSubmit() {
    if (!this.changeStatusForm.get('pin').value) {
      this.notifyService.showWarning('Please Insert Admin Pin!', 'Invalid Data');
    } else if ((this.currentStatus === 'BookingConfirmed' || this.currentStatus === 'TicketConfirmed')
      && !this.changeStatusForm.get('pnr').value) {
      this.notifyService.showWarning('Please Insert PNR!', 'Invalid Data');
    } else if (this.changeStatusForm.get('pnr').value?.length !== 6) {
      this.notifyService.showWarning('PNR Must Be 6 Digit', 'Invalid PNR');
    } else if (this.currentStatus === 'TicketConfirmed' && this.passengerList.find(x => !x.ticketNumbers)) {
      this.notifyService.showWarning('Please Insert Ticket Number(s), One or More Ticket Does Not Have Ticket Number', 'Invalid Data');
    } else if (this.currentStatus === 'TicketConfirmed' && this.changeStatusForm.get('payMode').value === null) {
      this.notifyService.showWarning('Please Select A pay Mode!', 'Invalid Data');
    } else {
      if (this.changeStatusForm.controls.pin.value === this.adminPin) {
        if (this.changeStatusForm.controls.status.value == null) {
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
          payMode: this.changeStatusForm.controls.payMode.value ?? false,
          pnr: this.changeStatusForm.controls.pnr.value,
          passengerList: this.passengerList,
          segmentList: this.segmentList
        };
        console.log('object :', sendObj);
        this.commonService.putData(environment.airTicketingChangeStatus, sendObj).subscribe(
          (res: any) => {
            if (res.isSuccess === true) {
              this.modalService.dismissAll();
              this.notifyService.showSuccess('Status has been changed.', 'Thanks');
              this.getReport();
            } else {
              this.notifyService.showError(res.message, 'Please Try again!');
            }
          },
          (error) => {
            console.log(error);
            this.notifyService.showError('Status not changed Error Occured.', 'Please Try again!');
          }
        );
      } else {
        this.notifyService.showWarning('Invalid Pin!', 'Please Try again');
      }
    }
  }

  getAgentInfoByCode(code) {
    this.commonService.getData(environment.getAgentByCode + '/' + code).subscribe(
      (res: any) => {
        this.agentId = res.id;
        this.refundForm.controls.agentId.setValue(res.id);
      });
  }

  statusOnChange(event) {
    this.currentStatus = event;
  }

  passengerInfos(ids, uniqueTransID) {
    this.commonService.getData(environment.passengerListByIds + '/' + ids + '/' + uniqueTransID).subscribe(
      (res: any) => {
        this.passengerList = res.passengers;
        console.log(this.passengerList);
      });
  }

  onTicketNoChange(index, value) {
    this.passengerList[index].ticketNumbers = value;
    console.log(this.passengerList);
  }

  onRBDChange(index, value) {
    this.segmentList[index].BookingCode = value;
    console.log(this.segmentList);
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
  fileDownloadExcel = (fileName) => {
    const pageNoToSend = this.searchValueChanged && !this.pageNoChanged ? 1 : this.reportForm.get('pageNo').value ?? 1;
    const pageSizeToSend = this.searchValueChanged ? this.reportForm.get('pageSize').value ?? 30 : this.pageSize;
    this.reportForm.patchValue({
      pageNo: pageNoToSend
    });
    //console.log(this.reportForm.value); 
    this.commonService.fileDownloadPost(environment.airBooking_API_ExportExcell + `?type=${fileName}&isPageLoading=${false}&pageNumber=${pageNoToSend}&pageSize=${pageSizeToSend}`, this.reportForm.value)
    .subscribe((event:any) => {
      //console.log(event)
      if (event != undefined && event.type === HttpEventType.UploadProgress) {
        alert("download in progress");
      } else if (event != undefined && event.type === HttpEventType.Response) {
        if (event.body.type === 'application/json') {
          this.notifyService.showWarning('We could not find any data to build Excel File', 'No Data Found!!')
        } else {
          this.downloadFile(event);
        }
      }
    });
  }
  exportSearch(event) {
    if (event === undefined) {
      return false
    }
    //console.log('Event value ', event);
    this.fileDownloadExcel(event);
  }
  private downloadFile = (data: HttpResponse<Blob>) => {
    let fileType= this.urlStatus==="All"?"Booked":this.urlStatus;
    const downloadedFile = new Blob([data.body], {type: data.body.type});
    const a = document.createElement('a');
    a.setAttribute('style', 'display:none;');
    document.body.appendChild(a);
    a.download = 'Air Booking API Report ('+fileType+')' + this.datePipe.transform(new Date(), 'yyyy-MM-dd hh:mm');
    a.href = URL.createObjectURL(downloadedFile);
    a.target = '_blank';
    a.click();
    document.body.removeChild(a);
  }
}

