import {DatePipe} from '@angular/common';
import {Component, HostListener, OnDestroy, OnInit} from '@angular/core';
import {FormBuilder, FormGroup} from '@angular/forms';
import {ActivatedRoute, Router} from '@angular/router';
import {NgbModal} from '@ng-bootstrap/ng-bootstrap';
import {CommonService} from 'src/app/shared/service/common.service';
import {NotificationService} from 'src/app/shared/service/notification.service';
import {environment} from 'src/environments/environment';
import {Subscription} from "rxjs";
import {ClientSettings} from "../../../../settings/clientSettings";
import {ConfirmationService} from "../../../shared/service/confirmation.service";
import {ExtendDuePaymentDateComponent} from "./extend-due-payment-date/extend-due-payment-date.component";
import {DateSettlementHistoryComponent} from '../date-settlement-history/date-settlement-history.component';
import { HttpEventType, HttpResponse } from '@angular/common/http';
import { NgxSpinnerService } from 'ngx-spinner';

@Component({
  selector: 'app-partial-payment-due-payments',
  templateUrl: 'due-payment.component.html',
  styleUrls: ['due-payment.component.scss']
})
export class DuePaymentComponent implements OnInit, OnDestroy {
  paramsSubscription: Subscription;
  clientInfo: any;
  client: ClientSettings = new ClientSettings();

  public dueList = [];
  public agentList = [];
  public airlineList = [];
  public accountManagerList=[];
  status = null;
  agentId = null;
  airlineCode = null;
  upcomingDayCount = 3;
  uniqueTransId = null;
  accountManagerId=null;
  totalPriceSubTotal = 0;
  dueAmountSubTotal = 0;
  paidAmountSubTotal = 0;
  grandTotal: any;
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

  statusList = [{'name': 'All'}, {'name': 'Today'}, {'name': 'UpComing'}, {'name': 'Expired'}];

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

  constructor(private modalService: NgbModal,
              private datePipe: DatePipe,
              private route: ActivatedRoute,
              private commonService: CommonService,
              private notifyService: NotificationService,
              private confirmationService: ConfirmationService,
              private spinner: NgxSpinnerService,
  ) {
    this.getAgentList();
    this.getAirlineList();
    this.getAccountManagerList();
  }

  ngOnInit(): void {
    this.paramsSubscription = this.route.params.subscribe(() => {
      this.status = this.route.snapshot.paramMap.get('status');
      this.agentId = Number(this.route.snapshot.paramMap.get('agentId'));
      console.log(this.agentId);
      this.agentId = (this.agentId === '0' || this.agentId === 0) ? null : this.agentId;
      this.upcomingDayCount = Number(this.route.snapshot.paramMap.get('upcomingDayCount'));
      this.SetDateForStatusChange();
      this.getDuePayments();
      this.exportTypeList = this.commonService.GetExportType();
    });
    this.clientInfo = this.client.getClientInfo();
  }

  ngOnDestroy(): void {
    this.paramsSubscription.unsubscribe();
  }

  getDuePayments() {
    let url = environment.partialPaymentDueAmount + '?status=' + this.status + '&currentPageNumber=' + this.pageNoToSend + '&pageSize=' + this.pageSize;
    if (this.status === 'UpComing') {
      url += '&upcomingDayCount=' + this.upcomingDayCount
    }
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
          this.dueList.forEach(item => {
            this.totalPriceSubTotal += item.totalTicketFare;
            this.paidAmountSubTotal += item.instantPayAmount;
            this.dueAmountSubTotal += item.dueAmount;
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
  getAccountManagerList() {
    this.commonService.getData(environment.accountmanagerDrpodownList)
      .subscribe((res: any) => {
        this.accountManagerList = res;
        console.log(this.accountManagerList);
      })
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
    if(this.status === 'All'){
      this.fromDate =null;
      this.toDate = null;
    }
  }

  getAgentName() {
    return this.agentList.find(x => x.id === this.oldAgentId)?.name;
  }

  searchCollapse() {
    this.isCollapsed = !this.isCollapsed;
    this.onResize();
  }

  openTicket(data) {
    window.open('/reports/search-result/' + data.uniqueTransId, '_blank');
  }

  adjustPayment(data) {
    this.confirmationService.confirm('md', 'Confirm To Adjust Payment', `Please Proceed Forward If You Want To Adjust The Pending Payment Of
      ${data.agentName}(${data.agentCode}) | Amount: ${data.dueAmount ?? 0} | Booking Id: ${data.uniqueTransId}`)
      .then((confirmed) => {
        if (confirmed) {
          this.commonService.getData(environment.adjustDueAmount + '?UniqueTransID=' + data.uniqueTransId + '&Amount=' + data.dueAmount)
            .subscribe((res: any) => {
              if (res.isSuccess) {
                this.notifyService.showSuccess(res.message, 'Success');
                this.getDuePayments();
              } else {
                this.notifyService.showError(res.message, 'Fail');
              }
            }, () => {
              this.notifyService.showError('Something Went Wrong.', 'Error');
            })
        }
      })
      .catch((err) => {
        console.log(err)
      });
  }

  extendPaymentDate(data) {
    const modalRef = this.modalService.open(ExtendDuePaymentDateComponent, {
      size: 'md',
      backdrop: 'static',
      scrollable: true
    });
    modalRef.componentInstance.data = data;

    modalRef.result.then(result => {
      if (result === true) {
        this.getDuePayments();
      }
    });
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

  remainingTime(futureDate) {
    futureDate = new Date(futureDate);
    futureDate = new Date(futureDate.getFullYear(), futureDate.getMonth(), futureDate.getDate() + 1);
    let timeDifference = futureDate.getTime() - (new Date()).getTime();

    let remainingDays = Math.floor(timeDifference / (1000 * 60 * 60 * 24));
    let remainingHours = Math.floor((timeDifference % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
    let remainingMinutes = Math.floor((timeDifference % (1000 * 60 * 60)) / (1000 * 60));

    if (remainingMinutes < 0)
      return 'Time Expired'
    else {
      return `${remainingDays} day(s), ${remainingHours} hour(s), ${remainingMinutes} minute(s)`;
    }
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
      airlineCode: this.airlineCode,
      uniqueTransId: this.uniqueTransId,
      accountManagerId: this.accountManagerId,
      fromDate: this.fromDate,
      toDate: this.toDate
    }
    
    let url = environment.duePaymentListExportFile + `?type=${fileName}`;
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
    a.download = 'Partial Payment Due Payment List ' + this.datePipe.transform(new Date(), 'dd-MM-yyyy hh:mm');
    a.target = '_blank';
    a.click();
    document.body.removeChild(a);
  }
}
