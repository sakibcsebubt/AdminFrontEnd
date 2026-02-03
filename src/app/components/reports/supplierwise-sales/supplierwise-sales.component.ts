import { DatePipe } from '@angular/common';
import { HttpEventType, HttpResponse } from '@angular/common/http';
import { Component, HostListener, OnInit } from '@angular/core';
import { FormBuilder, FormGroup } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { CommonService } from 'src/app/shared/service/common.service';
import { NotificationService } from 'src/app/shared/service/notification.service';
import { environment } from 'src/environments/environment';
import { DataValidationService } from 'src/app/shared/service/data-validation.service';

@Component({
  selector: 'app-supplierwise-sales',
  templateUrl: './supplierwise-sales.component.html',
  styleUrls: ['./supplierwise-sales.component.scss']
})
export class SupplierwiseSalesComponent implements OnInit {
  @HostListener('document:keydown.enter')
  onDocumentKeydownEnter() {
    this.BoundMethods();
  }
  public reportForm: FormGroup;
  public reportList = [];
  public totalDebit = 0;
  public totalCredit = 0;
  public isCollapsed = false;
  searchValueChanged = false;
  pageNoChanged = false;
  public fromDate = '';
  public toDate = '';
  public totalTickets = 0;
  public openingBalance = 0;
  public salesduringPeriod = 0;
  public grosssalesduringPeriod = 0;
  public closingbalance = 0;
  pageNo = 1;
  pageSize = 30;
  totalRecords: number;
  pageSizeList = [];
  supplierWiseSalesTotal;
  exportTypeList = [];
  apiList=[]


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

  constructor(private modalService: NgbModal,
    private datePipe: DatePipe,
    private formBuilder: FormBuilder,
    private router: Router,
    private dateValidation: DataValidationService,
    private route: ActivatedRoute,
    private commonService: CommonService,
    private notifyService: NotificationService) {
    this.createForm();
  }

  createForm() {
    this.reportForm = this.formBuilder.group({
      id: [null] ,
      fromDate: [''],
      toDate: [''],
      pageSize: [30],
      pageNo: [1],
    });
  }

  ngOnInit(): void {
    this.pageSizeList = this.commonService.GetItemPerPage();
    const searchValue = JSON.parse(localStorage.getItem('searchValue'));
    if (searchValue) {
      this.reportForm.patchValue({
        toDate: searchValue.toDate,
        fromDate: searchValue.fromDate
      });
      localStorage.removeItem('searchValue');
      this.BoundMethods();
    } else {
      this.SetDate(0);
    }
    this.reportForm.valueChanges.subscribe(() => {
      this.searchValueChanged = true;
    });
    this.onResize(null);
    this.exportTypeList = this.commonService.GetExportType();
    this.getApiList();
  }

  getApiList() {
    
    this.commonService.getData(environment.apiDrpodownList).subscribe(
      (res: any) => {
          this.apiList = res;
          console.log(this.apiList);
      },
      error => {
        // this.notifyService.showError("Data Not Found.", "Please Try again!");
      }
    );
  }

  search(pageNo, pageSize) {
    console.log(this.reportForm.value);
    const fromDate = this.reportForm.get('fromDate').value
    const toDate =  this.reportForm.get('toDate').value
    const apiId = this.reportForm.get('id').value
    const dateDiff = this.dateValidation.DateDifference(fromDate, toDate)

    if(!dateDiff){
      this.dateValidation.InvalidDateError();
      return false;
    }
    
    const pageNoToSend = this.searchValueChanged && !this.pageNoChanged ? 1 : this.reportForm.get('pageNo').value ?? 1;
    const pageSizeToSend = this.searchValueChanged ? this.reportForm.get('pageSize').value ?? 30 : this.pageSize;
    this.reportForm.patchValue({
      pageNo: pageNoToSend
    });

    this.commonService.postData(environment.supplierWiseSales + `?pageNumber=${pageNoToSend}&pageSize=${pageSizeToSend}`, this.reportForm.value).subscribe(
      (res: any) => {
        this.reportList = res.supplierSalesSummery.data;
        this.supplierWiseSalesTotal = res.supplierSalesSummery.grandTotal;
        console.log('supplier :', this.reportList);
        this.totalRecords = res.supplierSalesSummery.totalRecords;
        this.pageSize = res.supplierSalesSummery.pageSize;
        this.pageNo = res.supplierSalesSummery.currentPageNumber;
        this.totalTickets = 0;
        this.openingBalance = 0;
        this.salesduringPeriod = 0;
        this.grosssalesduringPeriod = 0;
        this.closingbalance = 0;

        this.reportList.forEach((item, index) => {
          this.totalTickets += item.totalTicket;
          this.openingBalance += item.salesBeforePeriod;
          this.salesduringPeriod += item.salesDuringPeriod;
          this.grosssalesduringPeriod += item.grossSalesDuringPeriod;
          this.closingbalance += item.salesAfterPeriod;
          
        });
      },
      error => {
        // this.notifyService.showError("Data Not Found.", "Please Try again!");
      }
    );
    this.pageNoChanged = false;
    this.searchValueChanged = false;
  }

  fileDownloadExcel = (fileName) => {
    const obj = {
      fromDate: this.reportForm.controls.fromDate.value,
      toDate: this.reportForm.controls.toDate.value,
    };
    this.commonService.fileDownload(environment.allsuppliersalesReportExcelExport + `?type=${fileName}&fromDate=${obj.fromDate}&toDate=${obj.toDate}`).subscribe((event:any) => {
      console.log(event);
      if (event !== undefined && event.type === HttpEventType.UploadProgress) {
        alert('download in progress');
      } else if (event !== undefined && event.type === HttpEventType.Response) {
        if (event.body.type === 'application/json') {
          this.notifyService.showWarning('We could not find any data to build Excel File', 'No Data Found!!')
        } else {
          this.downloadFile(event);
        }
      }
    });
  }
  exportSearch(event) {
    if (event === undefined) { return false };
    console.log('Event value ', event);
    this.fileDownloadExcel(event);
  }
  private downloadFile = (data: HttpResponse<Blob>) => {
    const downloadedFile = new Blob([data.body], { type: data.body.type });
    const a = document.createElement('a');
    a.setAttribute('style', 'display:none;');
    document.body.appendChild(a);
    a.download = 'Supplier Wise Sales Report ' + this.datePipe.transform(new Date(), 'yyyy-MM-dd hh:mm ss');
    a.href = URL.createObjectURL(downloadedFile);
    a.target = '_blank';
    a.click();
    document.body.removeChild(a);
  }


  pageChangeEvent(pageNo: number) {
    this.pageNo = pageNo;
    this.search(this.pageNo, this.pageSize);
  }

  clearForm() {
    this.reportForm.reset();
    this.reportForm.controls.pageSize.setValue(30);
  }

  customEvent(flag, data) {
    console.log(flag, data);
    switch (flag) {
      case 'historyEvent':
        const fromDate = this.reportForm.controls.fromDate.value;
        const toDate = this.reportForm.controls.toDate.value;
        this.router.navigate(['/reports/supplierwise-details/' + data.id + ',' + fromDate + ',' + toDate]);
        break;
    }
  }

  searchCollapse() {
    this.isCollapsed = !this.isCollapsed;
    this.onResize(null);
  }

  SetDate(day) {
    this.reportForm.patchValue({
      fromDate: this.datePipe.transform(new Date().setDate(new Date().getDate() - Number(day)), 'yyyy-MM-dd'),
      toDate: this.datePipe.transform(new Date(), 'yyyy-MM-dd')
    });
    this.BoundMethods();
  }

  // GetTotalReport() {
  //   this.commonService.postData(environment.supplierWiseSalesTotal, this.reportForm.value).subscribe(
  //     (res: any) => {
  //       console.log('adminLedgerDetailsTotal: ', res)
  //       this.supplierWiseSalesTotal = res.data;
  //     },
  //   );
  // }

  BoundMethods() {
    this.search(this.pageNo, this.pageSize);
    // this.GetTotalReport();
  }

  isEmpty(element: any) {
    try {
      if (element.length > 0)
        return false;
      else true;
    }
    catch (ex) {
      return true;
    }
  }
}
