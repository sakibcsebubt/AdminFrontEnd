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
  selector: 'app-refund-list',
  templateUrl: 'refund-list.component.html',
  styleUrls: ['refund-list.component.scss']
})
export class RefundListComponent implements OnInit {
  @HostListener('document:keydown.enter')
  onDocumentKeydownEnter() {
    this.search();
  }
  gTotalInfo: any;
  exportTypeList = [];

  constructor(
    private datePipe: DatePipe,
    private formBuilder: FormBuilder,
    private dateValidation: DataValidationService,
    private commonService: CommonService,
    private notifyService: NotificationService) {
    this.createForm();
    this.clientInfo = this.client.getClientInfo();
  }

  client: ClientSettings = new ClientSettings();
  clientInfo: any;

  public reportForm: FormGroup;
  public agentList = [];
  public reportList = [];
  public fromDate = '';
  public toDate = '';
  oldFromDate = '';
  oldToDate = '';
  oldAgentId = null;
  pageSizeList = [];
  pageNo = 1;
  pageSize = 30;
  totalRecords: number;
  isCollapsed = false;
  searchValueChanged = false;
  pageNoChanged = false;
  public totalBase = 0;
  public totalTax = 0;
  public totalAit = 0;
  public totalGrossFare = 0;
  public totalDiscount = 0;
  public totalNetFare = 0;
  public totalCancellationCharge = 0;
  public totalAdminFee = 0;
  public totalRefundAmount = 0;
  public refundReportTotal;
  grandTotalApiCallFlag = true;

  createForm() {
    this.reportForm = this.formBuilder.group({
      agentId: [null],
      pnr: [null],
      uniqueTransID: [null],
      fromDate: [''],
      toDate: [''],
      pageSize: [30],
      pageNo: [1],
    });
  }

  ngOnInit(): void {
    this.SetDate(0);
    this.exportTypeList = this.commonService.GetExportType();
    this.pageSizeList = this.commonService.GetItemPerPage();
    this.reportForm.valueChanges.subscribe(() => {
      this.searchValueChanged = true;
    });
    this.getAgentList();
    this.getReports();
    this.boundMethods();
    this.onResize(null);
    for (const controlElement in this.reportForm.controls) {
      if (controlElement === 'pageSize' || controlElement === 'pageNo') {
        continue;
      }
      this.reportForm.controls[controlElement].valueChanges.subscribe(() => {
        this.grandTotalApiCallFlag = true;
      });
    }
  }


  getAgentList() {
    this.commonService.getData(environment.agentinfoDrpodownList).subscribe(
      (res: any) => {
        this.agentList = res;
      });
  }

  clearForm() {
    this.reportForm.controls.agentId.setValue(null);
    this.reportForm.controls.fromDate.setValue(null);
    this.reportForm.controls.toDate.setValue(null);
    this.reportForm.controls.pnr.setValue(null);
    this.reportForm.controls.uniqueTransID.setValue(null);
    this.reportForm.controls.pageSize.setValue(30);
    this.reportForm.controls.pageNo.setValue(1);
  }

  getReports() {

    const fromDate = this.reportForm.get('fromDate').value
    const toDate = this.reportForm.get('toDate').value
    const agentId = this.reportForm.get('agentId').value
    const pnr = this.reportForm.get('pnr').value
    const uniqueTransID = this.reportForm.get('uniqueTransID').value

    const dateDiff = this.dateValidation.DateDifference(fromDate, toDate)

    if (agentId == null && !dateDiff && pnr == null && uniqueTransID == null) {
      this.dateValidation.InvalidDateError();
      return false;
    }

    const pageNoToSend = this.searchValueChanged && !this.pageNoChanged ? 1 : this.reportForm.get('pageNo').value ?? 1;
    const pageSizeToSend = this.searchValueChanged ? this.reportForm.get('pageSize').value ?? 30 : this.pageSize;
    this.reportForm.patchValue({
      pageNo: pageNoToSend
    });
    this.oldFromDate = fromDate;
    this.oldToDate = toDate;
    this.oldAgentId = agentId;

    this.commonService.postData(environment.refundList
      + `?pageNumber=${pageNoToSend}&pageSize=${pageSizeToSend}`, this.reportForm.value)
      .subscribe(
        (res: any) => {
          this.reportList = res.data.data;
          this.totalRecords = res.data.totalRecords;
          this.gTotalInfo = res.data.grandTotal;
          this.pageSize = res.data.pageSize;
          this.pageNo = res.data.currentPageNumber;
          console.log('refund list info :', res.data);
          this.totalBase = 0;
          this.totalTax = 0;
          this.totalAit = 0;
          this.totalGrossFare = 0;
          this.totalDiscount = 0;
          this.totalNetFare = 0;
          this.totalCancellationCharge = 0;
          this.totalAdminFee = 0;
          this.totalRefundAmount = 0;

          this.reportList.forEach(item => {
            this.totalBase += item.base;
            this.totalTax += item.tax;
            this.totalAit += item.ait;
            this.totalGrossFare += item.grossFare;
            this.totalDiscount += item.discount;
            this.totalNetFare += item.netFare;
            this.totalCancellationCharge += item.cancellationCharge;
            this.totalAdminFee += item.adminFee;
            this.totalRefundAmount += item.refundAmount;
          });
        }
      );
    this.pageNoChanged = false;
    this.searchValueChanged = false;
  }

  search() {
    this.getReports();
    this.boundMethods();
  }

  pageChangeEvent(pageNo: number) {
    this.reportForm.patchValue({
      pageNo
    });
    this.pageNoChanged = true;
    this.getReports();
    this.boundMethods();
  }
  // getReportTotal(){
  //   this.oldFromDate = this.reportForm.get('fromDate').value;
  //   this.oldToDate = this.reportForm.get('toDate').value;
  //   this.oldAgentId = this.reportForm.get('agentId').value;
  //   this.commonService.postData(environment.refundTotalList, this.reportForm.value).subscribe(
  //     (res: any) => {
  //       console.log('test',res)
  //       this.refundReportTotal = res.data;
  //       console.log('Refund Report Total :',this.refundReportTotal);
  //     },
  //   );
  // }
  boundMethods() {
    this.reportForm.controls.pageNo.setValue(1);
    if (this.grandTotalApiCallFlag) {
      //this.getReportTotal();
      this.grandTotalApiCallFlag = false;
    }
  }
  fileDownloadExcel = (fileName) => {
    const obj = {
      agentId: this.reportForm.controls.agentId.value ?? 0,
      fromDate: this.reportForm.controls.fromDate.value,
      toDate: this.reportForm.controls.toDate.value,
      pnr: this.reportForm.controls.pnr.value?? null,
      uniqueTransId: this.reportForm.controls.uniqueTransID.value ?? null
    };
    this.commonService.fileDownload(environment.refundreportexportexcel
      + `?type=${fileName}&agentId=${obj.agentId}&fromDate=${obj.fromDate}&toDate=${obj.toDate}&pnr=${obj.pnr}&uniquetransId=${obj.uniqueTransId}`).subscribe((event: any) => {
        if (event !== undefined && event.type === HttpEventType.UploadProgress) {
        } else if (event !== undefined && event.type === HttpEventType.Response) {
          if (event.body.type === 'application/json') {
            this.notifyService.showWarning('We could not find any data to build' + fileName + ' File', 'No Data Found!!');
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
    a.download = 'Refund_Report' + this.datePipe.transform(new Date(), 'yyyy-MM-dd hh:mm');
    a.href = URL.createObjectURL(downloadedFile);
    a.target = '_blank';
    a.click();
    document.body.removeChild(a);
  }

  @HostListener('window:resize', ['$event'])
  onResize(event: any) {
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

  searchCollapse() {
    this.isCollapsed = !this.isCollapsed;
    this.onResize(null);
  }

  getAgentName() {
    return this.agentList.find(x => x.id === this.oldAgentId)?.name;
  }

  SetDate(day) {
    this.reportForm.patchValue({
      fromDate: this.datePipe.transform(new Date().setDate(new Date().getDate() - Number(day)), 'yyyy-MM-dd'),
      toDate: this.datePipe.transform(new Date(), 'yyyy-MM-dd')
    });
    this.getReports();
    this.boundMethods();
  }
  exportSearch(event) {

    if (event === undefined) { return false };
    console.log('Event value ', event);
    this.fileDownloadExcel(event);
  }
}
