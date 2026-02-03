import {DatePipe} from '@angular/common';
import {Component, HostListener, OnDestroy, OnInit} from '@angular/core';
import {ActivatedRoute} from '@angular/router';
import {NgbModal} from '@ng-bootstrap/ng-bootstrap';
import {CommonService} from 'src/app/shared/service/common.service';
import {NotificationService} from 'src/app/shared/service/notification.service';
import {environment} from 'src/environments/environment';
import { Subscription, timer } from 'rxjs';
import {ClientSettings} from "../../../../settings/clientSettings";
import {DateSettlementHistoryComponent} from '../date-settlement-history/date-settlement-history.component';
import { HttpEventType, HttpResponse } from '@angular/common/http';
import { NgxSpinnerService } from 'ngx-spinner';
import { DataValidationService } from 'src/app/shared/service/data-validation.service';

@Component({
  selector: 'app-partial-payment-due-payments',
  templateUrl: 'all-partial-payment-report.component.html',
  styleUrls: ['all-partial-payment-report.component.scss']
})
export class AllPartialPaymentReportComponent implements OnInit, OnDestroy {
  paramsSubscription: Subscription;
  clientInfo: any;
  client: ClientSettings = new ClientSettings();

  public dueList = [];
  public agentList = [];
  public airlineList = [];
  public accountManagerList=[];
  agentId = null;
  airlineCode = null;
  uniqueTransId = null;
  accountManagerId = null;
  totalPriceSubTotal = 0;
  dueAmountSubTotal = 0;
  paidAmountSubTotal = 0;
  grandTotal: any;
  fromDate = '';
  toDate = '';

  pageNo = 1;
  pageNoToSend = 1;
  pageSize = 30;
  totalRecords: number;
  isCollapsed = false;

  oldFromDate = '';
  oldToDate = '';
  oldAgentId = null;

  exportTypeList = [];

  @HostListener('document:keydown.enter')
  onDocumentKeydownEnter() {
    this.getAllPayments();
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

  constructor(private modalService: NgbModal,
    private datePipe: DatePipe,
    private route: ActivatedRoute,
    private commonService: CommonService,
    private dateValidation: DataValidationService,
    private notifyService: NotificationService,
    private spinner: NgxSpinnerService,
  ) {
    this.getAgentList();
    this.getAirlineList();
    this.getAccountManagerList();
    const today = this.datePipe.transform(new Date(), 'yyyy-MM-dd');
    const tempFromDate = this.datePipe.transform(new Date().setDate(new Date().getDate() - Number(0)), 'yyyy-MM-dd');

    this.toDate = today;
    this.fromDate = tempFromDate;
  }

  ngOnInit(): void {
    this.paramsSubscription = this.route.params.subscribe(() => {
      this.agentId = Number(this.route.snapshot.paramMap.get('agentId'));
      this.agentId = (this.agentId === '0' || this.agentId === 0) ? null : this.agentId;
      this.getAllPayments();
      this.exportTypeList = this.commonService.GetExportType();
    });
    this.clientInfo = this.client.getClientInfo();
  }

  ngOnDestroy(): void {
    this.paramsSubscription.unsubscribe();
  }

  getAllPayments() {
    const dateDiff = this.dateValidation.DateDifference(this.fromDate, this.toDate)

    console.log("ag"+this.fromDate)
    console.log("ag"+this.toDate)

    if(!this.agentId && !this.airlineCode && !dateDiff){
      this.dateValidation.InvalidDateError();
      return false;
    }

    let url = environment.allPartialPayment + '?currentPageNumber=' + this.pageNoToSend + '&pageSize=' + this.pageSize + '&fromDate=' + this.fromDate + '&toDate=' + this.toDate;
    if (this.agentId !== null) {
      url += '&agentId=' + this.agentId;
    }
    if (this.airlineCode !== null) {
      url += '&airlineCode=' + this.airlineCode
    }
    if (this.uniqueTransId !== null && this.uniqueTransId.trim() !== '') {
      url += '&uniqueTransId=' + this.uniqueTransId
    }
    if(this.accountManagerId!==null)
    {
      url+='&accountManagerId='+this.accountManagerId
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
          this.totalPriceSubTotal = 0;
          this.paidAmountSubTotal = 0;
          this.dueAmountSubTotal = 0;
          if(this.dueList?.length > 0){
            this.dueList.forEach(item => {
              this.totalPriceSubTotal += item.totalTicketFare;
              this.paidAmountSubTotal += item.paidAmount;
              this.dueAmountSubTotal += item.dueAmount;
            })
          }
          
        } else {
          this.notifyService.showError(res.message, 'Fail');
        }
      }, () => {
        this.notifyService.showError('Something Went Wrong', 'Fail');
        this.dueList = [];
      })
  }

  clear() {
    this.toDate = '';
    this.fromDate = '';
    this.uniqueTransId = null;
    this.accountManagerId=null;
    this.agentId = null;
    this.airlineCode = null;
    this.pageNoToSend = 1;
  }

  getAgentList() {
    this.commonService.getData(environment.agentinfoDrpodownList).subscribe(
      (res: any) => {
        this.agentList = res;
      },
    );
  }

  getAirlineList() {
    this.commonService.getData(environment.airlineListDropdown).subscribe(
      (res: any) => {
        this.airlineList = res;
      },
    );
  }

  pageChangeEvent(pageNo: number) {
    this.pageNoToSend = pageNo;
    this.getAllPayments();
  }

  getAgentName() {
    return this.agentList.find(x => x.id === this.oldAgentId)?.name;
  }
  getAccountManagerList() {
    this.commonService.getData(environment.accountmanagerDrpodownList)
      .subscribe((res: any) => {
        this.accountManagerList = res;
        console.log(this.accountManagerList);
      })
  }
  searchCollapse() {
    this.isCollapsed = !this.isCollapsed;
    this.onResize();
  }

  openTicket(data) {
    window.open('/reports/search-result/' + data.uniqueTransId, '_blank');
  }

  openSettlementHistory(data) {
    const modalRef = this.modalService.open(DateSettlementHistoryComponent, {
      size: 'xl',
      backdrop: 'static',
      scrollable: true
    });
    modalRef.componentInstance.data = data;

    modalRef.result.then(() => {
    });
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
      agentId: this.agentId ?? 0,
      airlineCode: this.airlineCode,
      uniqueTransId: this.uniqueTransId,
      accountManagerId: this.accountManagerId,
      fromDate: this.fromDate,
      toDate: this.toDate
    }
    
    let url = environment.allPartialPaymentListExportFile + `?type=${fileName}`;
    if(this.accountManagerId!==null)
      {
        url+='&accountManagerId='+this.accountManagerId
      }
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
    a.download = 'All_Partial_Payment_List_' + this.datePipe.transform(new Date(), 'dd-MM-yyyy hh:mm');
    a.target = '_blank';
    a.click();
    document.body.removeChild(a);
  }
}
