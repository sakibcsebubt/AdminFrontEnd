import { DatePipe } from '@angular/common';
import { HttpEventType, HttpResponse } from '@angular/common/http';
import { Component, HostListener, OnInit } from '@angular/core';
import { FormBuilder, FormGroup } from '@angular/forms';
import { CommonService } from 'src/app/shared/service/common.service';
import { NotificationService } from 'src/app/shared/service/notification.service';
import { environment } from 'src/environments/environment';
import { ClientSettings } from 'src/settings/clientSettings';
import { DataValidationService } from 'src/app/shared/service/data-validation.service';

@Component({
  selector: 'app-issue-reissue-sales-report',
  templateUrl: './issue-reissue-sales-report.component.html',
  styleUrls: ['./issue-reissue-sales-report.component.scss']
})
export class IssueReissueSalesReportComponent implements OnInit {
  client: ClientSettings = new ClientSettings();
  clientInfo: any;

  public reportForm: FormGroup;
  public reportList = [];
  public salesreportsTotal;
  public agentList = [];
  public supplierList = [];
  public totalgross_Base = 0;
  public totalgross_Tax = 0;
  public totalgross_AIT = 0;
  public totalgross_Total = 0;
  public totalGross_Markup = 0;
  public totalGross_Others = 0;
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
  idCategories = [
    { value: 0, label: 'Mother Id' },
    { value: 1, label: 'Sub Id' }
  ];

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
    private commonService: CommonService,
    private dateValidation: DataValidationService,
    private notifyService: NotificationService) {
    this.createForm();
    this.clientInfo = this.client.getClientInfo();
  }

  getApiList() {
    
    this.commonService.getData(environment.apiDrpodownList).subscribe(
      (res: any) => {
          this.supplierList = res;
      },
      error => {
        // this.notifyService.showError("Data Not Found.", "Please Try again!");
      }
    );
  }

  createForm() {
    this.reportForm = this.formBuilder.group({
      agentId: [null],
      supplierId: [null],
      fromDate: [null],
      toDate: [null],
      pnr: '',
      uniqueTransID: [null],
      ticketNumbers: [null],
      tnxNumber: [null],
      paxName: [null],
      tripType: '',
      flightType: '',
      partialPayment: '', 
      dateType: ['1'],
      pageSize: [30],
      pageNo: [1],
      idCategory: [null]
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

    // const searchValue = JSON.parse(localStorage.getItem('SalesDetailsRow'));
    // console.log("restu", searchValue)
    // if (searchValue.isDirect == false) {
    //   this.reportForm.patchValue({
    //     agentId: searchValue.agentId,
    //     toDate: searchValue.toDate,
    //     fromDate: searchValue.fromDate
    //   });
    // }
    // else {
    //   this.SetDate(6);
    // }
    this.SetDate(0);

    this.getAgentList();
    this.getReports();
    this.getReportTotal();
    this.getApiList();
    this.reportForm.valueChanges.subscribe(() => {
      this.searchValueChanged = true;
    });
    this.onResize();
  }

  clearForm() {
    this.reportForm.reset();
    this.reportForm.controls.pageSize.setValue(30);
    this.reportForm.controls.tripType.setValue('');
    this.reportForm.controls.flightType.setValue('');
    this.reportForm.controls.partialPayment.setValue('');
    this.reportForm.controls.dateType.setValue(1);
    this.reportForm.controls.pageNo.setValue(1);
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
    const fromDate = this.reportForm.get('fromDate').value;
    const toDate = this.reportForm.get('toDate').value;
    this.oldFromDate = fromDate;
    this.oldToDate = toDate;
    this.oldAgentId = this.reportForm.get('agentId').value;
    const pageNoToSend = this.searchValueChanged && !this.pageNoChanged ? 1 : this.reportForm.get('pageNo').value ?? 1;
    const pageSizeToSend = this.searchValueChanged ? this.reportForm.get('pageSize').value ?? 30 : this.pageSize;
    this.reportForm.patchValue({
      pageNo: pageNoToSend
    });
    this.reportForm.controls.pnr.setValue((this.reportForm.get('pnr').value ?? '').trim())
    this.reportForm.controls.tripType.setValue(this.reportForm.controls.tripType.value != "" ? this.reportForm.controls.tripType.value : null);
    this.reportForm.controls.flightType.setValue(this.reportForm.controls.flightType.value != "" ? this.reportForm.controls.flightType.value : null);
    this.reportForm.controls.partialPayment.setValue(this.reportForm.controls.partialPayment.value != "" ? this.reportForm.controls.partialPayment.value : null);
    console.log('Tests:', pageSizeToSend, pageNoToSend, this.reportForm.value)
    this.commonService.postData(environment.issueReissueSalesReportList + `?pageNumber=${pageNoToSend}&pageSize=${pageSizeToSend}`,
      this.reportForm.value).subscribe(
        (res: any) => {
          this.reportList = res.data.data;
          this.totalRecords = res.data.totalRecords;
          this.pageSize = res.data.pageSize;
          this.pageNo = res.data.currentPageNumber;
          console.log('Total Response issue/reissue sales report:', this.totalRecords, this.pageSize, this.pageNo, this.reportList);
          this.totalgross_Base = 0;
          this.totalgross_Tax = 0;
          this.totalgross_AIT = 0;
          this.totalgross_Total = 0;
          this.totalGross_Markup = 0;
          this.totalGross_Others = 0;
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
            this.totalGross_Markup += item.markUp;
            this.totalGross_Others += item.otherCharges;
            this.totalgross_Tax += item.gross_Tax;
            this.totalgross_AIT += item.gross_AIT;
            this.totalgross_Total += item.gross_Total;
            this.totalpurchase_Commission += item.purchase_Commission;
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
    this.commonService.postData(environment.issueReIssueSalesReportDetailsTotal, this.reportForm.value).subscribe(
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
      fromDate: this.reportForm.controls.fromDate.value ?? '',
      toDate: this.reportForm.controls.toDate.value ?? '',
      pnr: this.reportForm.controls.pnr.value ?? '',
      dateType: this.reportForm.controls.dateType.value ?? 0,
      supplierId: this.reportForm.controls.supplierId.value ?? 0,
      flightType: this.reportForm.controls.flightType.value ?? '',
      idCategory: this.reportForm.controls.idCategory.value ?? '',
    };
    console.log(obj.pnr, ' dowload pnr')

    this.commonService.fileDownload(environment.excelExportIssueReissueSalesReport + `?type=${fileName}&agentId=${obj.agentId}&fromDate=${obj.fromDate}&toDate=${obj.toDate}&pnr=${obj.pnr}&flightType=${obj.flightType}&dateType=${obj.dateType}&supplierId=${obj.supplierId}&idCategory=${obj.idCategory}`).subscribe((event: any) => {
      console.log('Event:', event);
      if (event !== undefined && event.type === HttpEventType.DownloadProgress) {
        console.log('download in progress');
      } else if (event !== undefined && event.type === HttpEventType.Response) {

        if (event.body.type === 'application/json') {
          this.notifyService.showWarning('We could not find any data to build ' + fileName + ' File', 'No Data Found!!');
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
    const fromDate = this.reportForm.get('fromDate').value;
    const toDate = this.reportForm.get('toDate').value;
    const pnr = this.reportForm.get('pnr').value;
    this.oldAgentId = this.reportForm.get('agentId').value;
    const ticketNumbers = this.reportForm.get('ticketNumbers').value;
    const tnxNumber = this.reportForm.get('tnxNumber').value;
    const paxName = this.reportForm.get('paxName').value;
    const bookingId = this.reportForm.get('uniqueTransID').value;

    var dateDiff = this.dateValidation.DateDifference(fromDate, toDate)

    if(fromDate == null && toDate == null){
      dateDiff = this.dateValidation.DateDifference(fromDate, toDate)
    }


    if (
      !this.oldAgentId && !pnr && !ticketNumbers && !tnxNumber &&
      !paxName && !bookingId && !dateDiff
    ) {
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

