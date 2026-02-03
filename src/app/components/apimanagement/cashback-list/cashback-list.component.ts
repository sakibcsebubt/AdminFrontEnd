import {HttpEventType, HttpResponse} from '@angular/common/http';
import {Component, HostListener, OnDestroy, OnInit} from '@angular/core';
import {Router} from '@angular/router';
import {CommonService} from 'src/app/shared/service/common.service';
import {NotificationService} from 'src/app/shared/service/notification.service';
import {environment} from 'src/environments/environment';
import {FormBuilder, FormGroup} from '@angular/forms';
import {DatePipe} from '@angular/common';
import {NgxSpinnerService} from 'ngx-spinner';
import {ClientSettings} from 'src/settings/clientSettings';

@Component({
  selector: 'app-cashback-list',
  templateUrl: './cashback-list.component.html',
  styleUrls: ['./cashback-list.component.scss']
})

export class CashbackListComponent implements OnInit, OnDestroy {
  public searchForm: FormGroup;
  public agentList = [];
  public cashback_list = [];
  public statusList = [];
  public toDate = '';
  public fromDate = '';
  searchValueChanged = false;
  pageNoChanged = false;
  pageNo = 1;
  pageSize = 30;
  totalRecords: number;
  isCollapsed = false;
  receiptType = 0;
  public staticURL = 'wwwroot/Uploads/Agent/';
  public localURL = '';
  clientInfo: any;
  client: ClientSettings = new ClientSettings();
  totalTopupAmount = 0;
  totalCashback = 0;
  pageSizeList = [];
  cashbackListTotal;
  grandTotalApiCallFlag = true;
  exportTypeList = [];

  constructor(private datePipe: DatePipe,
              private formBuilder: FormBuilder,
              private _commonService: CommonService,
              private notifyService: NotificationService,
              private spinner: NgxSpinnerService,
              private router: Router) {
    this.localURL = environment.baseUrl + this.staticURL;
    this.createForm();

    this.toDate = this.datePipe.transform(new Date(), 'yyyy-MM-dd');
    this.searchForm.controls.fromDate.setValue(this.datePipe.transform(new Date().setDate(new Date().getDate() - Number(0)), 'yyyy-MM-dd'));
    this.searchForm.controls.toDate.setValue(this.toDate);
  }

  ngOnInit(): void {
    this.pageNo = 1;
    this.pageSizeList = this._commonService.GetItemPerPage();
    this.exportTypeList = this._commonService.GetExportType();
    const searchValue = JSON.parse(localStorage.getItem('searchValue'));
    console.log('Admin test for local item :', searchValue);
    if (searchValue) {
      this.searchForm.patchValue({
        toDate: searchValue.toDate,
        fromDate: searchValue.fromDate
      });
      localStorage.removeItem('searchValue');
    }
    this.getAgentList();
    this.clientInfo = this.client.getClientInfo();
    this.getReport();
    this.searchForm.valueChanges.subscribe(() => {
      this.searchValueChanged = true;
    });
    this.onResize();
    for (const controlElement in this.searchForm.controls) {
      if (controlElement === 'pageSize' || controlElement === 'pageNo') {
        continue;
      }
      this.searchForm.controls[controlElement].valueChanges.subscribe(() => {
        this.grandTotalApiCallFlag = true;
      });
    }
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

  getAgentList() {
    this._commonService.getData(environment.agentinfoDrpodownList).subscribe(
      (res: any) => {
        this.agentList = res;
        console.log(this.agentList);
      });
  }

  createForm() {
    this.searchForm = this.formBuilder.group({
      agentId: [null],
      fromDate: [null],
      toDate: [null],
      pageSize: [30],
      pageNo: [1],
      topupStatus: ['c']
    });
  }

  public receiptTypeList = [
    {id: 1, name: 'Approved'},
    {id: 3, name: 'Rejected'},
    {id: 0, name: 'Requested'},
    {id: 7, name: 'Deleted'},
    {id: 'c', name: 'Cash back'},
    {id: 6, name: 'All'},
  ]

  SetDate(day) {
    this.searchForm.patchValue({
      fromDate: this.datePipe.transform(new Date().setDate(new Date().getDate() - Number(day)), 'yyyy-MM-dd'),
      toDate: this.datePipe.transform(new Date(), 'yyyy-MM-dd')
    });
    this.boundMethods();
  }

  topupStatusChangeEvent(event) {
    this.receiptType = event;
    if (event != 'c') {
      localStorage.setItem("topUpStatusType", event);
      this.router.navigate(['/apis/agentbalance-list-ft/1'])
    }
  }

  pageChangeEvent(pageNo: number) {
    this.searchForm.patchValue({
      pageNo
    });
    this.pageNoChanged = true;
    this.getReport();
  }

  // ngOnDestroy(): void {
  //   localStorage.removeItem('searchValue');
  // }

  clearForm() {
    this.searchForm.reset();
    const currentdate = ''; // this.datePipe.transform(new Date(), 'yyyy-MM-dd');
    this.searchForm.patchValue({
      agentId: [null],
      fromDate: [currentdate],
      toDate: [currentdate]
    });
    this.searchForm.reset();
  }

  search() {
    this.boundMethods();
  }

  exportSearch(event) {
    if (event === undefined) {
      return false
    }
    console.log('Event value ', event);
    this.fileDownloadExcel(event);
  }

  fileDownloadExcel = (fileName) => {
    this.fromDate = this.searchForm.controls.fromDate.value;
    this.toDate = this.searchForm.controls.toDate.value;
    const agentId = this.searchForm.controls.agentId.value ?? 0;
    this._commonService.fileDownload(environment.cashBackExportExcel
      + `?type=${fileName}&agentId=${agentId}&fromDate=${this.fromDate}&toDate=${this.toDate}&pageNumber=${this.pageNo}&pageSize=${this.pageSize}`)
      .subscribe((event:any) => {
        if (event !== undefined && event.type === HttpEventType.UploadProgress) {
          console.log('download in progress');
        } else if (event !== undefined && event.type === HttpEventType.Response) {
          if (event.body.type === 'application/json') {
            this.notifyService.showWarning('We could not find any data to build ' + fileName + ' File', 'No Data Found!!')
          } else {
            this.downloadFile(event);
          }
        }
      });
  }
  private downloadFile = (data: HttpResponse<Blob>) => {
    const downloadedFile = new Blob([data.body], {type: data.body.type});
    const a = document.createElement('a');
    a.setAttribute('style', 'display:none;');
    document.body.appendChild(a);
    a.href = URL.createObjectURL(downloadedFile);
    a.download = 'Cash Back List ' + this.datePipe.transform(new Date(), 'dd-MM-yyyy hh:mm');
    a.target = '_blank';
    a.click();
    document.body.removeChild(a);
  }

  ngOnDestroy(): void {
    // localStorage.removeItem('searchValue');
  }

  searchCollapse() {
    this.isCollapsed = !this.isCollapsed;
    this.onResize();
  }

  getReport() {
    this.fromDate = this.searchForm.controls.fromDate.value;
    this.toDate = this.searchForm.controls.toDate.value;
    const agentId = this.searchForm.controls.agentId.value ?? 0;
    const pageNoToSend = this.searchValueChanged && !this.pageNoChanged ? 1 : this.searchForm.get('pageNo').value ?? 1;
    const pageSizeToSend = this.searchValueChanged ? this.searchForm.get('pageSize').value ?? 30 : this.pageSize;

    this.searchForm.patchValue({
      pageNo: pageNoToSend
    });
    console.log(' Impact Date : ', this.fromDate, this.toDate);
    this._commonService.getData(environment.cashbackList
      + `?agentId=${agentId}&fromDate=${this.fromDate}&toDate=${this.toDate}&pageNumber=${pageNoToSend}&pageSize=${pageSizeToSend}`)
      .subscribe((res: any) => {
          this.cashback_list = res.data.data;
          console.log('cashback_list_res', res);
          console.log('cashback_list', this.cashback_list);
          this.totalRecords = res.data.totalRecords;
          this.cashbackListTotal = res.data.grandTotal;
          this.pageSize = res.data.pageSize;
          this.pageNo = res.data.currentPageNumber;
          this.totalTopupAmount = 0;
          this.totalCashback = 0;
          this.cashback_list?.forEach((item) => {
            this.totalTopupAmount += item.topupAmount;
            this.totalCashback += item.cashBack;
          });
        },
        (error) => {
          console.log(error);
        }
      );
    this.pageNoChanged = false;
    this.searchValueChanged = false;
  }

  boundMethods() {
    this.searchForm.controls.pageNo.setValue(1);
    this.getReport();
    if (this.grandTotalApiCallFlag) {
      //this.getTotalReport();
      this.grandTotalApiCallFlag = false;
    }
  }

}
