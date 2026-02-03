import {DatePipe} from '@angular/common';
import {Component, HostListener, OnDestroy, OnInit} from '@angular/core';
import {FormBuilder, FormGroup} from '@angular/forms';
import {ActivatedRoute, Router} from '@angular/router';
import {NgbCalendar, NgbDateStruct, NgbModal} from '@ng-bootstrap/ng-bootstrap';
import {CommonService} from 'src/app/shared/service/common.service';
import {NotificationService} from 'src/app/shared/service/notification.service';
import {environment} from 'src/environments/environment';
import {ClientSettings} from '../../../../settings/clientSettings';
import {HttpEventType, HttpResponse} from '@angular/common/http';
import {Subscription} from "rxjs";
import { DataValidationService } from 'src/app/shared/service/data-validation.service';

@Component({
  selector: 'app-airticketing-report',
  templateUrl: './airticketing-report.component.html',
  styleUrls: ['./airticketing-report.component.scss']
})
export class AirticketingReportComponent implements OnInit, OnDestroy {
  paramsSubscription: Subscription;

  @HostListener('document:keydown.enter')
  onDocumentKeydownEnter() {
    this.search();
  }

  client: ClientSettings = new ClientSettings();
  public reportForm: FormGroup;
  public mailInvoiceForm: FormGroup;
  public mailVoucharForm: FormGroup;
  public changeStatusForm: FormGroup;
  public refundForm: FormGroup;
  public userList = [];
  public agentList = [];
  public subAgentList = [];
  public airportList = [];
  public airlineList = [];
  public reportList = [];
  pageNo = 1;
  pageSize = 30;
  totalRecords: number;
  isPageLoading = false;
  isCollapsed = false;
  public closeResult: string;
  public toDate = '';
  clientInfo: any;
  public now = new Date();
  currentDate: NgbDateStruct = {year: this.now.getFullYear(), month: this.now.getMonth() + 1, day: this.now.getDate()};
  status = '';
  public agentId = 0;
  pageSizeList = [];
  searchValueChanged = false;
  pageNoChanged = false;
  grandTotal: any;
  subTotalPrice = 0;
  exportTypeList = [];
  totalBasefare = 0;
  totalTax = 0;
  totalAit = 0;
  totalGrossFare = 0;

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
              private route: ActivatedRoute,
              private commonService: CommonService,
              private dateValidation: DataValidationService,
              private notifyService: NotificationService,
  ) {
    this.createForm();
  }

  public ticketStatusList = [
    {id: 'Issued', name: 'Confirm Ticket'},
    {id: 'Failed', name: 'Failed Ticket'},
    {id: 'Cancelled', name: 'Cancel Ticket'},
    {id: 'Void', name: 'Void Ticket'},
    {id: 'Ordered', name: 'Ordered Ticket'},
    {id: 'Manual', name: 'Manual Ticket'},
    {id: 'ReIssue', name: 'ReIssue Ticket'},
  ]

  onOptionsSelected(data) {
    this.reportForm.controls.status.setValue(data);
  }

  createForm() {
    const currentDate = this.datePipe.transform(new Date(), 'yyyy-MM-dd');
    this.reportForm = this.formBuilder.group({
      agentId: [null],
      subAgentId: [null],
      status: ['Issued'],
      fromDate: [currentDate],
      toDate: [currentDate],
      pnr: [''],
      uniqueTransId: [''],
      pageSize: [30],
      pageNo: [1]
    });
  }

  ngOnInit(): void {
    this.pageSizeList = this.commonService.GetItemPerPage();
    this.exportTypeList = this.commonService.GetExportType();
    this.setDate(0);
    this.reportForm.valueChanges.subscribe(() => {
      this.searchValueChanged = true;
    });
    this.onResize();
    this.getAgentList();
    this.isPageLoading = true;
    this.clientInfo = this.client.getClientInfo();
    console.log('client information :', this.clientInfo);
  }

  getAgentList() {
    this.agentList = [];
    this.commonService.getData(environment.agentinfoDrpodownList).subscribe(
      (res: any) => {
        this.agentList = res;
        console.log(this.agentList);
      });
  }

  clearForm() {
    this.subAgentList = [];
    this.getAgentList();
    this.reportForm.reset();
    this.reportForm.controls.pageSize.setValue(30);
  }

  search() {
    this.isPageLoading = false;
    this.status = this.reportForm.controls.status.value;
    this.reportForm.controls.status.setValue(this.status);
    this.getReport();
  }

  getReport() {
    console.log(this.reportForm.value);

    const fromDate = this.reportForm.get('fromDate').value;
    const toDate = this.reportForm.get('toDate').value;
    const agentId = this.reportForm.get('agentId').value;
    const bookingId = this.reportForm.get('uniqueTransId').value;
    const pnr = this.reportForm.get('pnr').value;

    const dateDiff = this.dateValidation.DateDifference(fromDate, toDate)

    if(!agentId && !bookingId && !pnr && !dateDiff){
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
      this.reportForm.value).subscribe(
      (res: any) => {
        this.grandTotal = 0;
        this.subTotalPrice = 0;
        this.totalBasefare = 0;
        this.totalTax = 0;
        this.totalAit = 0;
        this.totalGrossFare = 0;
        this.reportList = res.data;
        this.totalRecords = res.totalRecords;
        this.grandTotal = res.grandTotal;
        this.pageSize = res.pageSize;
        this.pageNo = res.currentPageNumber;
        console.log('report list :', this.reportList);
        console.log('report list result ->:', res);
        this.reportList.forEach(item => {
          this.subTotalPrice += item.ticketingPrice;
          this.totalBasefare += item.baseFare;
          this.totalTax += item.tax;
          this.totalAit += item.ait;
          this.totalGrossFare += item.grossFare;
        })
      });
    this.pageNoChanged = false;
    this.searchValueChanged = false;
  }

  pageChangeEvent(pageNo: number) {
    this.reportForm.patchValue({
      pageNo
    });
    this.pageNoChanged = true;
    this.getReport();
  }

  searchCollapse() {
    this.isCollapsed = !this.isCollapsed;
    this.onResize();
  }

  ngOnDestroy(): void {
    // localStorage.removeItem('searchValue');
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

  // fileDownloadExcel = (fileName) => {
  //   this.commonService.fileDownloadPost(environment.ticketingReportExportExcel + `?type=${fileName}&isPageLoading=${false}`, this.reportForm.value).subscribe((event: any) => {
  //     // console.log(event);
  //     if (event !== undefined && event.type === HttpEventType.UploadProgress) {
  //       console.log('download in progress');
  //     } else if (event !== undefined && event.type === HttpEventType.Response) {
  //       // console.log(event.body.type)
  //       if (event.body.type === 'application/json') {
  //         this.notifyService.showWarning('We could not find any data to build ' + fileName + ' File', 'No Data Found!!');
  //       } else {
  //         this.downloadFile(event);
  //       }
  //     }
  //   });
  // }
  fileDownloadExcel = (fileType) => {
    const obj = {
        agentId: this.reportForm.controls.agentId?.value ?? 0,
        subAgentId:this.reportForm.controls.subAgentId?.value ?? 0,
        status: this.reportForm.controls.status?.value,
        fromDate: this.reportForm.controls.fromDate?.value,
        toDate: this.reportForm.controls.toDate?.value,
        pnr: this.reportForm.controls.pnr?.value,
        uniqueTransId: this.reportForm.controls.uniqueTransId?.value
    };

    const dateDiff = this.dateValidation.DateDifference(obj.fromDate, obj.toDate);
    if(!dateDiff){
      this.dateValidation.InvalidDateError();
      return false;
    }

    let url = environment.ticketingReportExportExcel + `?agentId=${obj.agentId}&subAgentId=${obj.subAgentId}&type=${fileType}&fromDate=${obj.fromDate}&toDate=${obj.toDate}&isPageLoading=${false}`
    if (obj.pnr?.trim() !== '' && obj.pnr !== null && obj.pnr !== undefined) {
      url += `&pnr=${obj?.pnr}`;
    }
    if (obj.uniqueTransId?.trim() !== '' && obj.uniqueTransId !== null && obj.uniqueTransId !== undefined) {
      url += `&uniqueTransId=${obj.uniqueTransId}`;
    }
    if (obj.status?.trim() !== '' && obj.status !== null && obj.status !== undefined) {
      url += `&status=${obj.status}`;
    }

    this.commonService.nativeDownload(url)
  }

  private downloadFile = (data: HttpResponse<Blob>) => {
    const downloadedFile = new Blob([data.body], {type: data.body.type});
    const a = document.createElement('a');
    a.setAttribute('style', 'display:none;');
    document.body.appendChild(a);
    a.download = 'Ticketing Report ' + this.datePipe.transform(new Date(), 'yyyy-MM-dd hh-mm');

    a.href = URL.createObjectURL(downloadedFile);
    a.target = '_blank';
    a.click();
    document.body.removeChild(a);
  }

  AgentChange() {
    const agentId = this.reportForm.controls.agentId.value;
    if (agentId !== null) {
      this.getSubAgentList(agentId);
    } else {
      this.subAgentList = [];
    }
  }

  getSubAgentList(agentId) {
    this.commonService.getData(environment.subAgentinfoDrpodownList + '/' + agentId).subscribe(
      (res: any) => {
        this.subAgentList = res;
        console.log(this.subAgentList);
      });
  }
}
