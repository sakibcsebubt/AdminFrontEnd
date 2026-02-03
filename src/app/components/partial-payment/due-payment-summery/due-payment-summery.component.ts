import { DatePipe } from '@angular/common';
import { Component, HostListener, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { CommonService } from 'src/app/shared/service/common.service';
import { NotificationService } from 'src/app/shared/service/notification.service';
import { environment } from 'src/environments/environment';
import { ClientSettings } from "../../../../settings/clientSettings";
import { ConfirmationService } from "../../../shared/service/confirmation.service";
import { DateSettlementHistoryComponent } from '../date-settlement-history/date-settlement-history.component';
import { HttpEventType, HttpResponse } from '@angular/common/http';
import { NgxSpinnerService } from 'ngx-spinner';

@Component({
  selector: 'app-partial-payment-due-payments-summery',
  templateUrl: 'due-payment-summery.component.html',
  styleUrls: ['due-payment-summery.component.scss']
})
export class DuePaymentSummeryComponent implements OnInit {
  clientInfo: any;
  client: ClientSettings = new ClientSettings();

  public dueList = [];
  public agentList = [];
  status = null;
  agentId = null;
  upcomingDayCount = 3;
  dueAmountSubTotal = 0;
  grandTotal: any;
  dueCount: any;
  fromDate = null;
  toDate = null;

  pageNo = 1;
  pageNoToSend = 1;
  pageSize = 30;
  totalRecords: number;
  isCollapsed = false;

  oldFromDate = '';
  oldToDate = '';
  oldAgentId = null;

  statusList = [{ 'name': 'All' }, { 'name': 'Today' }, { 'name': 'UpComing' }, { 'name': 'Expired' }];

  exportTypeList = [];

  @HostListener('document:keydown.enter')
  onDocumentKeydownEnter() {
    this.getDuePayments();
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

  constructor(private datePipe: DatePipe,
    private route: ActivatedRoute,
    private router: Router,
    private commonService: CommonService,
    private notifyService: NotificationService,
    private spinner: NgxSpinnerService,
  ) 
  {
    this.getAgentList();
  }

  ngOnInit(): void {
    this.status = this.route.snapshot.paramMap.get('status');
    this.agentId = this.route.snapshot.paramMap.get('agentId');
    this.agentId = this.agentId === '0' ? null : this.agentId;
    this.upcomingDayCount = Number(this.route.snapshot.paramMap.get('upcomingDayCount'));
    this.SetDateForStatusChange();
    this.getDuePayments();
    this.clientInfo = this.client.getClientInfo();
    this.exportTypeList = this.commonService.GetExportType();
  }

  getDuePayments() {
    let url = environment.getPartialPaymentDueSummery + '?status=' + this.status + '&currentPageNumber=' + this.pageNoToSend + '&pageSize=' + this.pageSize;
    if (this.status === 'UpComing') {
      url += '&upcomingDayCount=' + this.upcomingDayCount
    }
    if (this.agentId !== null) {
      url += '&agentId=' + this.agentId;
    }

    this.commonService.getData(url)
      .subscribe((res: any) => {
        if (res.isSuccess === true) {
          this.dueList = res.data.data;
          this.grandTotal = res.data.grandTotal;
          this.totalRecords = res.data.totalRecords;
          this.pageNo = res.data.currentPageNumber;
          this.pageSize = res.data.pageSize;
          this.oldFromDate = this.fromDate;
          this.oldToDate = this.toDate;
          this.oldAgentId = this.agentId;
          this.dueAmountSubTotal = 0;
          this.dueCount = 0;
          this.dueList.forEach(item => {
            this.dueAmountSubTotal += item.dueAmount;
            this.dueCount += item.dueCount;
          })
        } else {
          this.notifyService.showError(res.message, 'Fail');
        }
      }, () => {
        this.notifyService.showError('Something Went Wrong', 'Fail');
        this.dueList = [];
      })
  }

  setUpComingDay(day) {
    this.upcomingDayCount = day;
    this.SetDateForStatusChange();
  }

  clear() {
    this.upcomingDayCount = 3;
    this.status = 'All';
    this.SetDateForStatusChange();
    this.agentId = null;
    this.pageNoToSend = 1;
  }

  getAgentList() {
    this.commonService.getData(environment.agentinfoDrpodownList).subscribe(
      (res: any) => {
        this.agentList = res;
      },
    );
  }

  pageChangeEvent(pageNo: number) {
    this.pageNoToSend = pageNo;
    this.getDuePayments();
  }

  SetDateForStatusChange() {
    if (this.status === 'Today') {
      this.fromDate = this.datePipe.transform(new Date(), 'yyyy-MM-dd');
      this.toDate = this.datePipe.transform(new Date(), 'yyyy-MM-dd');
    } else if (this.status === 'Expired') {
      this.toDate = this.datePipe.transform(new Date().setDate(new Date().getDate() - Number(1)), 'yyyy-MM-dd');
      this.fromDate = null;
    } else {
      this.toDate = this.datePipe.transform(new Date().setDate(new Date().getDate() - Number(0 - this.upcomingDayCount)), 'yyyy-MM-dd');
      this.fromDate = this.datePipe.transform(new Date().setDate(new Date().getDate() - Number(-1)), 'yyyy-MM-dd');
    }
    this.pageNoToSend = 1
  }

  getAgentName() {
    return this.agentList.find(x => x.id === this.oldAgentId)?.name;
  }

  searchCollapse() {
    this.isCollapsed = !this.isCollapsed;
    this.onResize();
  }

  openDetails(data){
    this.router.navigate(['/partial-payment/due-payment', this.status, data.agentId ?? 0, this.upcomingDayCount])
  }

  exportSearch(event) {
    if (event === undefined) {
      return false
    }
    console.log('Event value ', event);
    this.fileDownloadExcel(event);
  }

  fileDownloadExcel = (fileName) => {

    const obj = {
      status: this.status,
      agentId: this.agentId ?? 0,
      fromDate: this.fromDate,
      toDate: this.toDate
    }
    
    let url = environment.duePaymentSummaryListExportFile + `?type=${fileName}`;
    
    this.commonService.fileDownloadPost(url, obj)
    .subscribe((event:any) => {
      if (event !== undefined && event.type === HttpEventType.UploadProgress) {
      } else if (event !== undefined && event.type === HttpEventType.Response) {
        if (event.body.type === 'application/json') {
          this.spinner.hide().then(() => {
          });
          this.notifyService.showWarning('We could not find any data to build ' + fileName + ' File', 'No Data Found!!');
        } else {
          this.downloadFile(event);
        }
      }
    });
  };

  private downloadFile = (data: HttpResponse<Blob>) => {
    const downloadedFile = new Blob([data.body], {type: data.body.type});
    const a = document.createElement('a');
    a.setAttribute('style', 'display:none;');
    document.body.appendChild(a);
    a.href = URL.createObjectURL(downloadedFile);
    a.download = 'Partial Payment Due Payment Summary List ' + this.datePipe.transform(new Date(), 'dd-MM-yyyy hh:mm');
    a.target = '_blank';
    a.click();
    document.body.removeChild(a);
  }  

}
