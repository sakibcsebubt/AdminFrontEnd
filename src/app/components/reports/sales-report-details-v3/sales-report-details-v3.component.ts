import { DatePipe } from '@angular/common';
import { HttpEventType, HttpResponse } from '@angular/common/http';
import { Component, HostListener, OnInit } from '@angular/core';
import { FormBuilder, FormGroup } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { Subscription } from 'rxjs';
import { CommonService } from 'src/app/shared/service/common.service';
import { NotificationService } from 'src/app/shared/service/notification.service';
import { environment } from 'src/environments/environment';
import { ClientSettings } from 'src/settings/clientSettings';
import { DataValidationService } from 'src/app/shared/service/data-validation.service';

@Component({
  selector: 'app-sales-report-details-v3',
  templateUrl: './sales-report-details-v3.component.html',
  styleUrls: ['./sales-report-details-v3.component.scss']
})
export class SalesReportDetailsV3Component implements OnInit {
  client: ClientSettings = new ClientSettings();
  clientInfo: any;

  public reportForm: FormGroup;
  public reportList = [];
  public salesreportsTotal;
  public agentList = [];
  public totalgross_Base = 0;
  public totalgross_Tax = 0;
  public totalgross_AIT = 0;
  public totalgross_Total = 0;
  public totalpurchase_Base = 0;
  public totalpurchase_Tax = 0;
  public totalpurchase_AIT = 0;
  public totalpurchase_Commission = 0;
  public totalpurchase_Total = 0;
  public totalselling_Base = 0;
  public totalselling_Tax = 0;
  public totalselling_AIT = 0;
  public totalselling_Discount = 0;
  public totalTicket = 0;
  public totalselling_Total = 0;
  public urlStatus = '';
  public bookingHistorydetails = [];
  public detailsType;

  exportTypeList = [];
  pageNo = 1;
  pageSize = 30;
  totalRecords: number;
  isCollapsed = false;
  public reportDetailsList = [];
  public fromDate = '';
  public toDate = '';
  public pnr = '';
  oldFromDate = '';
  oldToDate = '';
  oldAgentId = null;
  searchValueChanged = false;
  pageNoChanged = false;
  pageSizeList = [
    { id: 5, name: 5 },
    { id: 15, name: 15 },
    { id: 30, name: 30 },
    { id: 50, name: 50 },
    { id: 100, name: 100 }
  ];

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
    private formBuilder: FormBuilder,
    private dateValidation: DataValidationService,
    private commonService: CommonService,
    private notifyService: NotificationService) {
    this.createForm();
    this.clientInfo = this.client.getClientInfo();
  }

  loadRowClick(data, type) {
    this.detailsType = type;
    console.log(data)
    const isExpand = data.isExpand === undefined ? false : data.isExpand;
    this.reportList.forEach((item) => {
      if (data.uniqueTransID !== item.uniqueTransID) {
        item.isExpand = false;
        this.reportDetailsList.splice(0, this.reportDetailsList.length);
      }
    });
    if (isExpand === false) {
      if (type === 'ReportDetailsId') {
        this.commonService.getData(environment.paxwiseDetailsByIdV3 + '/' + data.reportDetailsID).subscribe(
          (res: any) => {
            this.reportDetailsList = res.data;
            this.bookingHistorydetails.splice(0, this.bookingHistorydetails.length);
            console.log(res, 'Paxwise Details List')
          },
        );
      }
      else {
        this.commonService.getData(environment.paxwiseDetailsV3 + '/' + data.bookingId).subscribe(
          (res: any) => {
            this.bookingHistorydetails = res.data;
            this.reportDetailsList.splice(0, this.reportDetailsList.length);
            console.log(res, 'Paxwise Details List')
          },
        );
      }
    }
    return data.isExpand = !isExpand;
  }
  
  createForm() {
    this.reportForm = this.formBuilder.group({
      agentId: [null],
      fromDate: [null],
      toDate: [null],
      pnr: '',
      pageSize: [30],
      pageNo: [1],
    });
  }

  ngOnInit(): void {
    this.createForm();
    const currentdate = new Date();
    const previousdate = new Date();
    this.exportTypeList = this.commonService.GetExportType();
    this.fromDate = this.datePipe.transform(previousdate.setDate(previousdate.getDate() - 1), 'yyyy-MM-dd');
    this.toDate = this.datePipe.transform(currentdate, 'yyyy-MM-dd');
    this.reportForm.controls.fromDate.setValue(this.fromDate);
    this.reportForm.controls.toDate.setValue(this.toDate);

    const searchValue = JSON.parse(localStorage.getItem('SalesDetailsRow'));
    console.log("restu", searchValue)
    if (searchValue?.isDirect == false) {
      this.reportForm.patchValue({
        agentId: searchValue.agentId,
        toDate: searchValue.toDate,
        fromDate: searchValue.fromDate
      });
      localStorage.removeItem('SalesDetailsRow');     
    }
    else {
      this.SetDate(0);
    }
    this.getAgentList();
    this.getReports();
    this.getReportTotal();
    this.reportForm.valueChanges.subscribe(() => {
      this.searchValueChanged = true;
    });
    this.onResize();
  }

  clearForm() {
    this.reportForm.reset();
    this.reportForm.controls.pageSize.setValue(30);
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
        // if (data.status === 'Ticket Cancelled') {
        //   window.open('/reports/ticketdetails-cancel/' + data.uniqueTransID + '/' + this.urlStatus, '_blank');
        // } else {
        //   window.open('/reports/ticketdetails/' + data.uniqueTransID + '/' + statusToSend, '_blank');
        // }
        window.open('/reports/search-result/' + data.uniqueTransID, '_blank');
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

  getAgentList() {
    this.commonService.getData(environment.agentinfoDrpodownList).subscribe(
      (res: any) => {
        this.agentList = res;
        // console.log(this.agent_List);
      },
    );
  }

  getReports() {
    this.oldFromDate = this.reportForm.get('fromDate').value;
    this.oldToDate = this.reportForm.get('toDate').value;
    this.oldAgentId = this.reportForm.get('agentId').value;

    const pageNoToSend = this.searchValueChanged && !this.pageNoChanged ? 1 : this.reportForm.get('pageNo').value ?? 1;
    const pageSizeToSend = this.searchValueChanged ? this.reportForm.get('pageSize').value ?? 30 : this.pageSize;
    this.reportForm.patchValue({
      pageNo: pageNoToSend
    });
    this.reportForm.controls.pnr.setValue((this.reportForm.get('pnr').value ?? '').trim())
    this.commonService.postData(environment.salesreportdetailsV3List + `?pageNumber=${pageNoToSend}&pageSize=${pageSizeToSend}`,
      this.reportForm.value).subscribe(
        (res: any) => {
          this.reportList = res.data.data;
          this.totalRecords = res.data.totalRecords;
          this.pageSize = res.data.pageSize;
          this.pageNo = res.data.currentPageNumber;
          console.log('Total Response:', this.totalRecords, this.pageSize, this.pageNo, this.reportList);
          this.totalgross_Base = 0;
          this.totalgross_Tax = 0;
          this.totalgross_AIT = 0;
          this.totalgross_Total = 0;
          this.totalpurchase_Base = 0;
          this.totalpurchase_Tax = 0;
          this.totalpurchase_AIT = 0;
          this.totalpurchase_Commission = 0;
          this.totalpurchase_Total = 0;
          this.totalselling_Base = 0;
          this.totalselling_Tax = 0;
          this.totalselling_AIT = 0;
          this.totalselling_Discount = 0;
          this.totalselling_Total = 0;
          this.totalTicket = 0;
          this.reportList.forEach((item) => {
            this.totalTicket += item.ticketCount;
            this.totalgross_Base += item.gross_Base;
            this.totalgross_Tax += item.gross_Tax;
            this.totalgross_AIT += item.gross_AIT;
            this.totalgross_Total += item.gross_Total;
            this.totalpurchase_Base += item.purchase_Base;
            this.totalpurchase_Tax += item.purchase_Tax;
            this.totalpurchase_AIT += item.purchase_AIT;
            this.totalpurchase_Commission += item.purchase_Commission;
            this.totalpurchase_Total += item.purchase_Total;
            this.totalselling_Base += item.selling_Base;
            this.totalselling_Tax += item.selling_Tax;
            this.totalselling_AIT += item.selling_AIT;
            this.totalselling_Discount += item.selling_Discount;
            this.totalselling_Total += item.selling_Total;
          });
        },
      );

    this.pageNoChanged = false;
    this.searchValueChanged = false;
  }

  getReportTotal() {
    console.log('Report Search  Data ', this.reportForm.value);
    this.commonService.postData(environment.salesReportDetailsTotal, this.reportForm.value).subscribe(
      (res: any) => {
        console.log('Report Total Data ', res);
        this.salesreportsTotal = res.data;
        // console.log(this.salesreportsTotal);
      },
    );
  }

  pageChangeEvent(pageNo: number) {
    this.reportForm.patchValue({
      pageNo
    });
    this.pageNoChanged = true;
    this.getReports();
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
      agentId: this.reportForm.controls.agentId.value ?? 0,
      fromDate: this.reportForm.controls.fromDate.value,
      toDate: this.reportForm.controls.toDate.value,
      pnr: this.reportForm.controls.pnr.value,
    };
    console.log(obj.pnr, ' dowload pnr')

    this.commonService.fileDownload(environment.excelExportV3SalesReport + `?type=${fileName}&agentId=${obj.agentId}&fromDate=${obj.fromDate}&toDate=${obj.toDate}&pnr=${obj.pnr}`).subscribe((event: any) => {
      console.log('Event:', event);
      if (event !== undefined && event.type === HttpEventType.DownloadProgress) {
        console.log('download in progress');
      } else if (event !== undefined && event.type === HttpEventType.Response) {

        if (event.body.type !== 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet') {
          this.notifyService.showWarning('We could not find any data to build Excel File', 'No Data Found!!');
        } else {
          this.downloadFile(event);
        }
      }
    });
  }

  private downloadFile = (data: HttpResponse<Blob>) => {
    const downloadedFile = new Blob([data.body], { type: data.body.type });
    const a = document.createElement('a');
    a.setAttribute('style', 'display:none;');
    document.body.appendChild(a);
    a.download = 'Sales Report ' + this.datePipe.transform(new Date(), 'yyyy-MM-dd hh:mm');
    a.href = URL.createObjectURL(downloadedFile);
    a.target = '_blank';
    a.click();
    document.body.removeChild(a);
  }

  SetDate(day) {
    this.reportForm.patchValue({
      fromDate: this.datePipe.transform(new Date().setDate(new Date().getDate() - Number(day)), 'yyyy-MM-dd'),
      toDate: this.datePipe.transform(new Date(), 'yyyy-MM-dd')
    });
    this.getReports();
    this.getReportTotal();
  }

  getalldata() {
    const fromDate = this.reportForm.get('fromDate').value
    const toDate =  this.reportForm.get('toDate').value
    const agentId = this.reportForm.get('agentId').value
    const pnr = this.reportForm.get('pnr').value

    const dateDiff = this.dateValidation.DateDifference(fromDate, toDate)

    if(!agentId && !pnr && !dateDiff){
      this.dateValidation.InvalidDateError();
      return false;
    }

    this.getReports();
    this.getReportTotal();
  }

  getAgentName() {
    return this.agentList.find(x => x.id === this.oldAgentId)?.name;
  }

  searchCollapse() {
    this.isCollapsed = !this.isCollapsed;
    this.onResize();
  }

  ngOnDestroy(): void {
    // localStorage.removeItem('searchValue');
  }

}
