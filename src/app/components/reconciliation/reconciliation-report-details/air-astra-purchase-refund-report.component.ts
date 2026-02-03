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
  selector: 'app-air-astra-purchase-refund-report',
  templateUrl: './air-astra-purchase-refund-report.component.html',
  styleUrls: ['./air-astra-purchase-refund-report.component.scss']
})
export class AirAstraPurchaseRefundReportComponent implements OnInit {

  client: ClientSettings = new ClientSettings();
  clientInfo: any;

  public reportForm: FormGroup;
  public reconciliationConfirmData: any[] = [];
  public supplierList: any[] = [];
  reconciliationType: number;
  exportTypeList = [];

  public urlStatus = '';
  pageNo = 1;
  pageSize = 30;
  totalRecords: number;
  isCollapsed = false;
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
      }
    );
  }

  createForm() {
    this.reportForm = this.formBuilder.group({
      supplierId: [null],
      issueDateFrom: [null],
      issueDateTo: [null],
      reconciliationType: [1],
      pageSize: [30],
      pageNo: [1],
    });
  }

  ngOnInit(): void {
    this.createForm();
    this.SetDate(1);
    this.getApiList();
    this.reportForm.valueChanges.subscribe(() => {
      this.searchValueChanged = true;
    });
    this.onResize();
    this.getReconciliationConfirmData();
    this.reconciliationType = 1;
    this.exportTypeList = this.commonService.GetExportType();
  }

  clearForm() {
    this.reportForm.reset();
    this.reportForm.controls.pageNo.setValue(1);
    this.reportForm.controls.pageSize.setValue(30);
    this.reportForm.controls.reconciliationType.setValue('1');
    this.SetDate(1);
    this.reconciliationConfirmData = null;
    this.reconciliationType = 1;

  }

  getReconciliationConfirmData() {
    console.log('Report Search  Data ', this.reportForm.value);
    const supplierId = this.reportForm.controls.supplierId.value ?? 0;
    const issueDateFrom = this.reportForm.controls.issueDateFrom.value ?? '';
    const issueDateTo = this.reportForm.controls.issueDateTo.value ?? '';
    const reconciliationType = this.reportForm.controls.reconciliationType.value ?? 1;

    const pageNoToSend = this.searchValueChanged && !this.pageNoChanged ? 1 : this.reportForm.get('pageNo').value ?? 1;
    const pageSizeToSend = this.searchValueChanged ? this.reportForm.get('pageSize').value ?? 30 : this.pageSize;
    this.reportForm.patchValue({
      pageNo: pageNoToSend
    });

    this.commonService.getData(environment.getReconciliationConfirmData +
      `?supplierId=${supplierId}&issueDateFrom=${issueDateFrom}&issueDateTo=${issueDateTo}&reconciliationTypeId=${reconciliationType}&pageSize=${pageSizeToSend}&pageNo=${pageNoToSend}`)
      .subscribe(
        (res: any) => {
          if (res.isSuccess == true) {
            this.reconciliationConfirmData = res.data.data;
            this.totalRecords = res.data.totalRecords;
            this.pageSize = res.data.pageSize;
            this.pageNo = res.data.currentPageNumber;
            this.reconciliationType = reconciliationType;
          }
        },
      );
    this.pageNoChanged = false;
    this.searchValueChanged = false;
  }

  pageChangeEvent(pageNo: number) {
    this.reportForm.patchValue({
      pageNo
    });
    this.pageNoChanged = true;
    this.getReconciliationConfirmData();
  }

  exportSearch(event) {
    if (event === undefined) {
      return false
    }
    console.log('Event value ', event);
    this.fileDownloadExcel(event);
  }

  fileDownloadExcel = (fileType) => {
    const supplierId = this.reportForm.controls.supplierId.value ?? 0;
    const issueDateFrom = this.reportForm.controls.issueDateFrom.value ?? '';
    const issueDateTo = this.reportForm.controls.issueDateTo.value ?? '';
    const reconciliationType = this.reportForm.controls.reconciliationType.value ?? 1;
    this.commonService.fileDownload(environment.getReconciliationConfirmDataExport +
      `?supplierId=${supplierId}&issueDateFrom=${issueDateFrom}&issueDateTo=${issueDateTo}&reconciliationTypeId=${reconciliationType}&fileType=${fileType}`).subscribe((event: any) => {
      if (event !== undefined && event.type === HttpEventType.UploadProgress) {
      console.log('download in progress');
      } else if (event !== undefined && event.type === HttpEventType.Response) {
      // debugger;
      if (event.body.type === 'application/json') {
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
    a.download = 'Reconciliation Report ' + this.datePipe.transform(new Date(), 'yyyy-MM-dd hh:mm');
    a.href = URL.createObjectURL(downloadedFile);
    a.target = '_blank';
    a.click();
    document.body.removeChild(a);
  }

  SetDate(day) {
    this.reportForm.patchValue({
      issueDateFrom: this.datePipe.transform(new Date().setDate(new Date().getDate() - Number(day)), 'yyyy-MM-dd'),
      issueDateTo: this.datePipe.transform(new Date().setDate(new Date().getDate()), 'yyyy-MM-dd')
    });
  }

  searchCollapse() {
    this.isCollapsed = !this.isCollapsed;
    this.onResize();
  }

  ngOnDestroy(): void {
    // localStorage.removeItem('searchValue');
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
        if (data.status === 'Ticket Cancelled') {
          window.open('/reports/ticketdetails-cancel/' + data.uniqueTransID + '/' + this.urlStatus, '_blank');
        } else {
          window.open('/reports/ticketdetails/' + data.uniqueTransID + '/' + statusToSend, '_blank');
        }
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
}
