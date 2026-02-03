import {DatePipe} from '@angular/common';
import {Component, HostListener, OnInit} from '@angular/core';
import {FormBuilder} from '@angular/forms';
import {ActivatedRoute, Router} from '@angular/router';
import {NgbModal} from '@ng-bootstrap/ng-bootstrap';
import {CommonService} from 'src/app/shared/service/common.service';
import {NotificationService} from 'src/app/shared/service/notification.service';
import {environment} from 'src/environments/environment';
import {ClientSettings} from "../../../../settings/clientSettings";
import {ConfirmationService} from "../../../shared/service/confirmation.service";
import { AdjustedPaymentHistoryComponent } from './adjusted-payment-history/adjusted-payment-history.component';
import { HttpEventType, HttpResponse } from '@angular/common/http';
import { NgxSpinnerService } from 'ngx-spinner';

@Component({
  selector: 'app-partial-payment-adjusted-payments',
  templateUrl: 'adjusted-payment.component.html'
})
export class AdjustedPaymentComponent implements OnInit {
  clientInfo: any;
  client: ClientSettings = new ClientSettings();

  public adjustedList = [];
  public agentList = [];
  public airlineList = [];

  agentId = null;
  airlineCode = null;
  uniqueTransId = null;
  accountManagerId = null;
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

  exportTypeList = [];
  accountManagerList=[];

  @HostListener('document:keydown.enter')
  onDocumentKeydownEnter() {
    this.getAdjustedPayments();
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
              private formBuilder: FormBuilder,
              private router: Router,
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
    this.getAdjustedPayments();
    this.clientInfo = this.client.getClientInfo();
    this.exportTypeList = this.commonService.GetExportType();
  }

  getAdjustedPayments() {
    let url = environment.getPartialPaymentPaid + '?currentPageNumber=' + this.pageNoToSend + '&pageSize=' + this.pageSize;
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
    if (this.fromDate !== null && this.fromDate.trim() !== '') {
      url += '&fromDate=' + this.fromDate
    }
    if (this.toDate !== null && this.toDate.trim() !== '') {
      url += '&toDate=' + this.toDate
    }

    this.commonService.getData(url)
      .subscribe((res: any) => {
        if (res.isSuccess === true) {
          this.adjustedList = res.data.data;
          this.grandTotal = res.data.grandTotal;
          this.totalRecords = res.data.totalRecords;
          this.pageNo = res.data.currentPageNumber;
          this.pageSize = res.data.pageSize;
          this.oldFromDate = this.fromDate;
          this.oldToDate = this.toDate;
          this.oldAgentId = this.agentId;
          this.paidAmountSubTotal = 0;
          this.adjustedList.forEach(item => {
            this.paidAmountSubTotal += item.paidAmount;
          })
        } else {
          this.notifyService.showError(res.message, 'Fail');
        }
      }, () => {
        this.notifyService.showError('Something Went Wrong', 'Fail');
        this.adjustedList = [];
      })
  }


  clear() {
    this.uniqueTransId = null;
    this.agentId = null;
    this.airlineCode = null;
    this.accountManagerId=null;
    this.toDate = null;
    this.fromDate = null;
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
    this.getAdjustedPayments();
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

  remainingTime(futureDate) {
    let timeDifference = (new Date()).getTime() - (new Date(futureDate)).getTime();
    if (timeDifference < 0) {
     return 'Just now'
  } else {
    let remainingDays = Math.floor(timeDifference / (1000 * 60 * 60 * 24));
    let remainingHours = Math.floor((timeDifference % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
    return `${remainingDays} day(s), ${remainingHours} hour(s) ago`;
  }   
  }

  openHistory(data) {
    const modalRef = this.modalService.open(AdjustedPaymentHistoryComponent, {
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
      accountManagerId:this.accountManagerId,
      fromDate: this.fromDate,
      toDate: this.toDate
    }
    
    let url = environment.adjustedPaymentListExportFile + `?type=${fileName}`;
    if(this.accountManagerId!=null)
    {
      url+=`&accountManagerId=${this.accountManagerId}`;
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
    a.download = 'Partial Payment Adjusted Payment List ' + this.datePipe.transform(new Date(), 'dd-MM-yyyy hh:mm');
    a.target = '_blank';
    a.click();
    document.body.removeChild(a);
  }  
}
