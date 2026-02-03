import {DatePipe} from '@angular/common';
import {HttpEventType, HttpResponse} from '@angular/common/http';
import {Component, HostListener, OnInit} from '@angular/core';
import {FormBuilder, FormGroup} from '@angular/forms';
import {ActivatedRoute, Router} from '@angular/router';
import {NgbModal} from '@ng-bootstrap/ng-bootstrap';
import {CommonService} from 'src/app/shared/service/common.service';
import {NotificationService} from 'src/app/shared/service/notification.service';
import {environment} from 'src/environments/environment';
import {ClientSettings} from 'src/settings/clientSettings';
import { DataValidationService } from 'src/app/shared/service/data-validation.service';


@Component({
  selector: 'app-account-ledger',
  templateUrl: './account-ledger.component.html',
  styleUrls: ['./account-ledger.component.scss']
})
export class AccountLedgerComponent implements OnInit {

  client: ClientSettings = new ClientSettings();
  clientInfo: any;

  public reportForm: FormGroup;
  public reportList = [];
  public agent_List = [];
  public totalDebit = 0;
  public totalCredit = 0;
  public reportDetailsList = [];
  public fromDate = '';
  public toDate = '';
  public type_List = [];
  pageSizeList = [];
  public isCollapsed = false;
  searchValueChanged = false;
  pageNoChanged = false;
  currentdate = new Date();
  isOpeningBalance =false;
  OpeningBalance = -1; 
  pageNo: number = 1;
  pageSize = 30;
  totalRecords: number;
  grandTotal: any;
  purposeTypeList = [];
  exportTypeList = [];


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

  constructor(private modalService: NgbModal,
              private datePipe: DatePipe,
              private formBuilder: FormBuilder,
              private router: Router,
              private route: ActivatedRoute,
              private dateValidation: DataValidationService,
              private commonService: CommonService,
              private notifyService: NotificationService) {
    this.createForm();
    this.clientInfo = this.client.getClientInfo();
  }

  createForm() {
    this.type_List = [{id: 1, name: 'Credit'}, {id: 0, name: 'Debit'}];
    this.reportForm = this.formBuilder.group({
      agentId: [null],
      fromDate: [''],
      toDate: [''],
      balanceType: [null],
      pageSize: [30],
      pageNo: [1],
      purposeTypeId: [null],
      pnr: [null],
      ticketNumbers: [null],
      description: [null],
      tnxNumber:[null],
    });
  }

  ngOnInit(): void {
    this.pageSizeList = this.commonService.GetItemPerPage();
    this.SetDate(0);

    this.getAgentList();
    this.getPurposeTypeList();
    this.exportTypeList = this.commonService.GetExportType();

    this.search();
    this.reportForm.valueChanges.subscribe(() => {
      this.searchValueChanged = true;
    });
    this.onResize();
  }

  loadRowClick(data) {
    this.reportList.forEach((item) => {
      if (data.uniqueTransID !== item.uniqueTransID) {
        item.isExpand = false;
      }
    });
    if (data?.isExpand === false || data?.isExpand === undefined) {
      this.commonService.getData(environment.salesreportPaxwiseAll + '/' + data.uniqueTransID).subscribe(
        (res: any) => {
          this.reportDetailsList = res.data;
        },
      );
    }
    return data.isExpand = !data.isExpand;
  }

  clearForm() {
    //this.reportList = [];
    this.reportForm.reset();
    this.reportForm.patchValue({
      agentId: null,
      fromDate: null,
      toDate: null,
      balanceType: null,
      pageSize: 30,
      pageNo: 1,
      purposeTypeId: null,
      pnr: null,
      ticketNumbers: null,
      description: null,
      tnxNumber:null
    });
  }

  customEvent(e, flag, data) {
    switch (flag) {
      case 1: {
        window.open('/reports/agentinfo/' + data.bookingId, '_blank');
      }
        break;
    }
  }

  getPurposeTypeList() {
    this.commonService.getData(environment.purposeTypeDrpodownList).subscribe(
      (res: any) => {
        this.purposeTypeList = res;
        console.log(this.purposeTypeList)
      });
  }

  getAgentList() {
    this.commonService.getData(environment.agentinfoDrpodownList).subscribe(
      (res: any) => {
        this.agent_List = res;
        console.log(this.agent_List)
      });
  }

  searchCollapse() {
    this.isCollapsed = !this.isCollapsed;
    this.onResize();
  }

  getSearchResult() {
    this.search();
  }

  search() {

    const fromDate = this.reportForm.get('fromDate').value
    const toDate =  this.reportForm.get('toDate').value
    const agentId =  this.reportForm.get('agentId').value
    const pnr =  this.reportForm.get('pnr').value
    const tnxNumber =  this.reportForm.get('tnxNumber').value
    const ticketNumbers =  this.reportForm.get('ticketNumbers').value
    const description =  this.reportForm.get('description').value

    const dateDiff = this.dateValidation.DateDifference(fromDate, toDate)

    if(!agentId && !pnr && !tnxNumber && !ticketNumbers && !description && !dateDiff){
      this.dateValidation.InvalidDateError();
      return false;
    }

    this.isOpeningBalance=false;
    this.fromDate = fromDate;
    this.toDate = toDate;
    const pageNoToSend = this.searchValueChanged && !this.pageNoChanged ? 1 : this.reportForm.get('pageNo').value ?? 1;
    const pageSizeToSend = this.searchValueChanged ? this.reportForm.get('pageSize').value ?? 30 : this.pageSize;

    if(agentId)
    {
        this.commonService.postData(environment.getOpeningBalanceForSingleAgentOrPNR+ `?pageNumber=${pageNoToSend}&pageSize=${pageSizeToSend}`, this.reportForm.value).subscribe(
        (res:any)=>{
          this.OpeningBalance=res.data; 
        });
        this.isOpeningBalance=true;
    }
    this.commonService.postData(environment.ladgerreportList + `?pageNumber=${pageNoToSend}&pageSize=${pageSizeToSend}`, this.reportForm.value).subscribe(
      (res: any) => {
        this.reportList = res.data;
        this.grandTotal = res.grandTotal;
        this.totalRecords = res.totalRecords;
        this.pageSize = res.pageSize;
        this.pageNo = res.currentPageNumber;
        console.log(this.reportList);
        this.totalDebit = 0;
        this.totalCredit = 0;
        this.reportList.forEach((item) => {
          this.totalDebit += item.debitAmount;
          this.totalCredit += item.creditAmount;
        });
        this.pageNoChanged = false;
        this.searchValueChanged = false;
      });
  }

  SetDate(day) {
    this.reportForm.patchValue({
      fromDate: this.datePipe.transform(new Date().setDate(new Date().getDate() - Number(day)), 'yyyy-MM-dd'),
      toDate: this.datePipe.transform(new Date(), 'yyyy-MM-dd')
    });
    this.search();
  }

  fileDownloadExcel = (fileName) => {

    this.commonService.fileDownloadPost(environment.accountledherReportExcelExport + `?type=${fileName}&pageNumber=${1}&pageSize=${1}`, this.reportForm.value).subscribe((event:any) => {
      console.log(event)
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
    console.log('Event value ', event);
    this.fileDownloadExcel(event);
  }

  private downloadFile = (data: HttpResponse<Blob>) => {
    const downloadedFile = new Blob([data.body], {type: data.body.type});
    const a = document.createElement('a');
    a.setAttribute('style', 'display:none;');
    document.body.appendChild(a);
    a.download = 'Account Ledger Report ' + this.datePipe.transform(new Date(), 'yyyy-MM-dd hh:mm');
    a.href = URL.createObjectURL(downloadedFile);
    a.target = '_blank';
    a.click();
    document.body.removeChild(a);
  }

  pageChangeEvent(pageNo: number) {
    this.reportForm.patchValue({
      pageNo
    });
    this.pageNoChanged = true;
    this.search();
  }
}
