import { Component, HostListener, OnInit } from '@angular/core';
import { HttpClient, HttpEventType, HttpResponse } from '@angular/common/http';
import { ActivatedRoute } from '@angular/router';
import { ToastrService } from 'ngx-toastr';
import { CommonService } from 'src/app/shared/service/common.service';
import { ConfirmationService } from 'src/app/shared/service/confirmation.service';
import { NotificationService } from 'src/app/shared/service/notification.service';
import { environment } from 'src/environments/environment';
import { FormBuilder, FormGroup } from '@angular/forms';
import { DatePipe } from '@angular/common';
import { DataValidationService } from 'src/app/shared/service/data-validation.service';

@Component({
  selector: 'app-invoice-list',
  templateUrl: './invoice-list.component.html',
  styleUrls: ['./invoice-list.component.scss'],
})
export class InvoiceListComponent implements OnInit {
  isCollapsed = false;
  public invoice_list = [];
  pageNo = 1;
  pageSize = 30;
  totalRecords: number;
  public searchForm: FormGroup;
  public agentList = [];
  public totalAmount: number = 0;
  pageSizeList = [];
  searchValueChanged = false;
  pageNoChanged = false;
  public fromDate = '';
  public toDate = '';
  agentId = null;
  currentAgent: any;
  grandtotalAmount;
  grandTotalApiCallFlag = true;
  purposeTypeList = [];
  invoiceBalancetypeId = '0';
  exportTypeList = [];
  description = null;
  invoiceNo = null;

  constructor(
    private route: ActivatedRoute,
    private confirmationService: ConfirmationService,
    private http: HttpClient,
    private _commonService: CommonService,
    private toastr: ToastrService,
    private dateValidation: DataValidationService,
    private notifyService: NotificationService,
    private formBuilder: FormBuilder,
    private datePipe: DatePipe
  ) {
    this.createForm();
  }

  ngOnInit(): void {
    this.pageSizeList = this._commonService.GetItemPerPage();
    this.exportTypeList = this._commonService.GetExportType();
    this.getAgentList();
    const searchValue = JSON.parse(localStorage.getItem('searchValue'));
    if (searchValue) {
      this.searchForm.patchValue({
        toDate: searchValue.toDate,
        fromDate: searchValue.fromDate,
      });
      this.boundMethods();
      this.invoiceList();
      localStorage.removeItem('searchValue');
    } else {
      this.SetDate(0);
    }
    this.searchForm.valueChanges.subscribe(() => {
      this.searchValueChanged = true;
    });
    this.onResize();
    this.getPurposeTypeList();
    for (const controlElement in this.searchForm.controls) {
      if (controlElement === 'pageSize' || controlElement === 'pageNo') {
        continue;
      }
      this.searchForm.controls[controlElement].valueChanges.subscribe(() => {
        this.grandTotalApiCallFlag = true;
      });
    }
  }

  createForm() {
    this.searchForm = this.formBuilder.group({
      agentId: [null],
      fromDate: [''],
      toDate: [''],
      pageSize: [30],
      pageNo: [1],
      purposeTypeId: [null],
      description: [null],
      invoiceNo: [null],
    });
  }

  invoiceList() {
    this.fromDate = this.searchForm.get('fromDate').value;
    this.toDate = this.searchForm.get('toDate').value;
    this.agentId = this.searchForm.get('agentId').value ?? 0;
    this.description = this.searchForm.get('description').value ?? 'none';
    this.invoiceNo = this.searchForm.get('invoiceNo').value ?? 'none';
    const purposeTypeId = this.searchForm.controls.purposeTypeId.value ?? 0;
    const pageNoToSend =
      this.searchValueChanged && !this.pageNoChanged
        ? 1
        : this.searchForm.get('pageNo').value ?? 1;
    const pageSizeToSend = this.searchValueChanged
      ? this.searchForm.get('pageSize').value ?? 30
      : this.pageSize;
    this.searchForm.patchValue({
      pageNo: pageNoToSend,
    });
    this.currentAgent = this.agentList.find(
      (x) => x.id === this.searchForm.get('agentId').value
    );
    this._commonService
      .getData(
        environment.invoiceList +
          `?purposeTypeId=${purposeTypeId}&pageNumber=${pageNoToSend}&pageSize=${pageSizeToSend}&agentId=${this.agentId}&fromDate=${this.fromDate}&toDate=${this.toDate}&Description=${this.description}&Invoice=${this.invoiceNo}`
      )
      .subscribe(
        (res: any) => {
          this.invoice_list = res.data;
          this.totalRecords = res.totalRecords;
          this.totalAmount = 0;
          this.pageSize = res.pageSize;
          this.pageNo = res.currentPageNumber;
          this.invoice_list.forEach((item) => {
            this.totalAmount += item.amount;
          });
          console.log('invoice list ', this.invoice_list);
        },
        (error) => {
          console.log(error);
        }
      );
    this.pageNoChanged = false;
    this.searchValueChanged = false;
  }

  search() {
    const fromDate = this.searchForm.get('fromDate').value;
    const toDate = this.searchForm.get('toDate').value;
    const agentId = this.searchForm.get('agentId').value;
    const description = this.searchForm.get('description').value;
    const invoiceNo = this.searchForm.get('invoiceNo').value;
    const dateDiff = this.dateValidation.DateDifference(fromDate, toDate);

    if (!agentId && !description && !agentId && !dateDiff) {
      this.dateValidation.InvalidDateError();
      return false;
    }

    this.invoiceList();
    this.boundMethods();
  }

  getPurposeTypeList() {
    this._commonService
      .getData(
        environment.purposeTypeDrpodownList +
          `?balancetypeid=${this.invoiceBalancetypeId}`
      )
      .subscribe((res: any) => {
        this.purposeTypeList = res;
      });
  }

  customEvent(event, data) {
    window.open('/accounts/view-invoice-manual/' + data.id, '_blank');
  }

  pageChangeEvent(pageNo: number) {
    this.searchForm.patchValue({
      pageNo,
    });
    this.pageNoChanged = true;
    this.invoiceList();
  }

  getAgentList() {
    this._commonService
      .getData(environment.agentinfoDrpodownList)
      .subscribe((res: any) => {
        this.agentList = res;
        console.log(this.agentList);
      });
  }

  clearForm() {
    this.searchForm.reset();
    this.searchForm.controls.pageSize.setValue(30);
  }

  searchCollapse() {
    this.isCollapsed = !this.isCollapsed;
    this.onResize();
  }

  @HostListener('window:resize', ['$event'])
  onResize() {
    setTimeout(() => {
      const style = window.getComputedStyle(
        document.getElementById('main-page-body')
      );
      const searchElement = document.getElementById('search');
      const targetDiv = document.getElementById('auto-height');
      if (targetDiv) {
        targetDiv.style.maxHeight = searchElement
          ? `calc(100vh - ${style.marginTop} - ${searchElement.clientHeight}px - 80px)`
          : `calc(100vh - ${style.marginTop} - 80px`;
      }
    }, 0.5);
  }

  SetDate(day) {
    this.searchForm.patchValue({
      fromDate: this.datePipe.transform(
        new Date().setDate(new Date().getDate() - Number(day)),
        'yyyy-MM-dd'
      ),
      toDate: this.datePipe.transform(new Date(), 'yyyy-MM-dd'),
    });
    this.invoiceList();
    this.boundMethods();
  }

  getTotalReport() {
    this.fromDate = this.searchForm.get('fromDate').value;
    this.toDate = this.searchForm.get('toDate').value;
    this.agentId = this.searchForm.get('agentId').value ?? 0;
    this.description = this.searchForm.get('description').value ?? 'none';
    this.invoiceNo = this.searchForm.get('invoiceNo').value ?? 'none';
    const pageNoToSend =
      this.searchValueChanged && !this.pageNoChanged
        ? 1
        : this.searchForm.get('pageNo').value ?? 1;
    const pageSizeToSend = this.searchValueChanged
      ? this.searchForm.get('pageSize').value ?? 30
      : this.pageSize;
    this.searchForm.patchValue({
      pageNo: pageNoToSend,
    });
    this.currentAgent = this.agentList.find(
      (x) => x.id === this.searchForm.get('agentId').value
    );
    this._commonService
      .getData(
        environment.invoiceListTotal +
          `?pageNumber=${pageNoToSend}&pageSize=${pageSizeToSend}&agentId=${this.agentId}&fromDate=${this.fromDate}&toDate=${this.toDate}&Description=${this.description}&Invoice=${this.invoiceNo}`
      )
      .subscribe((res: any) => {
        console.log('grandtotalAmount: ', res);
        this.grandtotalAmount = res.totalAmount;
      });
    this.pageNoChanged = false;
    this.searchValueChanged = false;
  }

  boundMethods() {
    this.searchForm.controls.pageNo.setValue(1);
    if (this.grandTotalApiCallFlag) {
      this.getTotalReport();
      this.grandTotalApiCallFlag = false;
    }
  }

  exportSearch(event) {
    if (event === undefined) {
      return false;
    }
    this.fileDownloadExcel(event);
  }

  fileDownloadExcel = (fileName) => {
    this.fromDate = this.searchForm.get('fromDate').value;
    this.toDate = this.searchForm.get('toDate').value;
    this.agentId = this.searchForm.get('agentId').value ?? 0;
    this.invoiceNo = this.searchForm.get('invoiceNo').value ?? 'none';
    const purposeTypeId = this.searchForm.controls.purposeTypeId.value ?? 0;
    const pageNoToSend =
      this.searchValueChanged && !this.pageNoChanged
        ? 1
        : this.searchForm.get('pageNo').value ?? 1;
    const pageSizeToSend = this.searchValueChanged
      ? this.searchForm.get('pageSize').value ?? 30
      : this.pageSize;
    this.searchForm.patchValue({
      pageNo: pageNoToSend,
    });
    this.currentAgent = this.agentList.find(
      (x) => x.id === this.searchForm.get('agentId').value
    );
    this._commonService
      .fileDownload(
        environment.invoiceListExcelDownload +
          `?type=${fileName}&purposeTypeId=${purposeTypeId}&pageNumber=${pageNoToSend}&pageSize=${pageSizeToSend}&agentId=${this.agentId}&fromDate=${this.fromDate}&toDate=${this.toDate}&Invoice=${this.invoiceNo}`
      )
      .subscribe((event: any) => {
        console.log('Bangladesh 1 ', event);
        if (event != undefined && event.type === HttpEventType.UploadProgress) {
          console.log('download in progress');
        } else if (
          event !== undefined &&
          event.type === HttpEventType.Response
        ) {
          if (event.body.type === 'application/json') {
            this.notifyService.showWarning(
              'We could not find any data to build Excel File',
              'No Data Found!!'
            );
          } else {
            this.downloadFile(event);
          }
        }
      });
  };

  private downloadFile = (data: HttpResponse<Blob>) => {
    const downloadedFile = new Blob([data.body], { type: data.body.type });
    const a = document.createElement('a');
    a.setAttribute('style', 'display:none;');
    document.body.appendChild(a);
    a.download =
      'Invoice Information ' +
      this.datePipe.transform(new Date(), 'yyyy-MM-dd hh:mm');
    a.href = URL.createObjectURL(downloadedFile);
    a.target = '_blank';
    a.click();
    document.body.removeChild(a);
  };
}
