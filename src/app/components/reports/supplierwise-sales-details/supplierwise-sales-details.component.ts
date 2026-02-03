import { DatePipe } from '@angular/common';
import { HttpEventType, HttpResponse } from '@angular/common/http';
import { Component, HostListener, OnInit } from '@angular/core';
import { FormBuilder, FormGroup } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { CommonService } from 'src/app/shared/service/common.service';
import { NotificationService } from 'src/app/shared/service/notification.service';
import { environment } from 'src/environments/environment';
import { ClientSettings } from 'src/settings/clientSettings';
import { DataValidationService } from 'src/app/shared/service/data-validation.service';

@Component({
  selector: 'app-supplierwise-sales-details',
  templateUrl: './supplierwise-sales-details.component.html',
  styleUrls: ['./supplierwise-sales-details.component.scss']
})
export class SupplierwiseSalesDetailsComponent implements OnInit {
  @HostListener('document:keydown.enter')
  onDocumentKeydownEnter() {
    this.getsearchResult();
  }
  client: ClientSettings = new ClientSettings();
  clientInfo: any;
  public reportForm: FormGroup;
  public reportList = [];
  public totalDebit = 0;
  public totalCredit = 0;
  public isCollapsed = false;
  public fromDate = '';
  public toDate = '';
  pageNo = 1;
  pageSize = 30;
  totalRecords: number;
  supplierId = 0;
  public reportDetailsList = [];
  public totalBasePriceBuying = 0;
  public totalsDiscount = 0;
  public totalpurchaseCommission = 0;
  public totalTaxBuying = 0;
  public totalPriceBuying = 0;
  public totalBasePriceSelling = 0;
  public totalTaxSelling = 0;
  public totalPriceSelling = 0;
  public totalBasePricePurchase = 0;
  public totalTaxesPurchase = 0;
  public totalPricePurchase = 0;
  public totalProfit = 0;
  public totalAit = 0;
  public urlStatus = '';
  public salesreportsTotal;
  pageSizeList = [];
  searchValueChanged = false;
  pageNoChanged = false;
  exportTypeList = [];

  constructor(private modalService: NgbModal,
    private datePipe: DatePipe,
    private formBuilder: FormBuilder,
    private router: Router,
    private route: ActivatedRoute,
    private dateValidation: DataValidationService,
    private commonService: CommonService,
    private notifyService: NotificationService) {
    this.createForm();
  }
  createForm() {
    this.reportForm = this.formBuilder.group({
      Id: [0],
      fromDate: [''],
      toDate: [''],
      pageSize: [30],
      pageNo: [1]
    });
  }
  ngOnInit(): void {
    this.clientInfo = this.client.getClientInfo();
    const supplierInfo = this.route.snapshot.paramMap.get('data');
    const splitData = supplierInfo.split(',');
    this.supplierId = Number(splitData[0]);
    this.fromDate = splitData[1];
    this.toDate = splitData[2];
    this.reportForm.controls.fromDate.setValue(this.fromDate);
    this.reportForm.controls.toDate.setValue(this.toDate);
    this.reportForm.controls.Id.setValue(this.supplierId);
    this.pageSizeList = this.commonService.GetItemPerPage();
    this.getReport();
    // this.getReportTotal();
    this.reportForm.valueChanges.subscribe(() => {
      this.searchValueChanged = true;
    });
    this.onResize(null);
    this.exportTypeList = this.commonService.GetExportType();

  }

  getReport() {
    const fromDate = this.reportForm.get('fromDate').value
    const toDate =  this.reportForm.get('toDate').value

    const dateDiff = this.dateValidation.DateDifference(fromDate, toDate)

    if(!dateDiff){
      this.dateValidation.InvalidDateError();
      return false;
    }

    this.fromDate = fromDate;
    this.toDate = fromDate;
    const pageNoToSend = this.searchValueChanged && !this.pageNoChanged ? 1 : this.reportForm.get('pageNo').value ?? 1;
    const pageSizeToSend = this.searchValueChanged ? this.reportForm.get('pageSize').value ?? 30 : this.pageSize;
    this.reportForm.patchValue({
      pageNo: pageNoToSend
    });

    this.commonService.postData(environment.supplierWiseSalesDetails + `?pageNumber=${pageNoToSend}&pageSize=${pageSizeToSend}`,
      this.reportForm.value).subscribe(
        (res: any) => {
          this.reportList = res.supplierwiseDetails.data;
          this.salesreportsTotal = res.supplierwiseDetails.grandTotal;

          this.totalRecords = res.supplierwiseDetails.totalRecords;
          this.pageSize = res.supplierwiseDetails.pageSize;
          this.pageNo = res.supplierwiseDetails.currentPageNumber;
          console.log('supplier Report  :', this.reportList);
          this.totalBasePriceBuying = 0;
          this.totalsDiscount = 0;
          this.totalpurchaseCommission = 0;
          this.totalTaxBuying = 0;
          this.totalPriceBuying = 0;
          this.totalBasePriceSelling = 0;
          this.totalTaxSelling = 0;
          this.totalPriceSelling = 0;
          this.totalBasePricePurchase = 0;
          this.totalTaxesPurchase = 0;
          this.totalPricePurchase = 0;
          this.totalAit = 0;
          this.totalProfit = 0;
          this.reportList.forEach((item, index) => {
            this.totalBasePriceBuying += item.basePriceBuying;
            this.totalsDiscount += item.discount;
            this.totalpurchaseCommission += item.purchaseCommision;
            this.totalTaxBuying += item.taxesBuying;
            this.totalPriceBuying += item.priceBuying;
            this.totalBasePriceSelling += item.basePriceSelling;
            this.totalTaxSelling += item.taxesSelling;
            this.totalPriceSelling += item.priceSelling;
            this.totalProfit += item.profit;
            this.totalBasePricePurchase += item.basePurchasePrice;
            this.totalTaxesPurchase += item.taxesPurchase;
            this.totalPricePurchase += item.pricePurchase;
            this.totalAit += item.ait;
          });
        },
        error => {
          // this.notifyService.showError("Data Not Found.", "Please Try again!");
        }
      );
    this.pageNoChanged = false;
    this.searchValueChanged = false;
  }
  // getReportTotal(){
  //   this.commonService.postData(environment.supplierdetailssalesreportTotal, this.reportForm.value).subscribe(
  //     (res: any) => {
  //       console.log('test',res)
  //       this.salesreportsTotal = res.data;
  //       console.log('total AI Details :',this.salesreportsTotal);
  //     },
  //   );
  // }
  fileDownloadExcel = (fileName) => {
    var obj = {
      fromDate: this.reportForm.controls.fromDate.value,
      toDate: this.reportForm.controls.toDate.value,
      supplierId: this.supplierId,
    }
    console.log(obj);
    this.commonService.fileDownload(environment.supplierWisesalesReportExcelExport + `?type=${fileName}&fromDate=${obj.fromDate}&toDate=${obj.toDate}&supplierId=${obj.supplierId}`).subscribe((event:any) => {
      console.log(event)
      if (event != undefined && event.type === HttpEventType.UploadProgress) {
        alert("download in progress");
      }
      else if (event != undefined && event.type === HttpEventType.Response) {
        if (event.body.type === 'application/json') {
          this.notifyService.showWarning('We could not find any data to build Excel File', 'No Data Found!!')
        }
        else { this.downloadFile(event); }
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
    a.download = 'Supplier Sales Details Report ' + this.datePipe.transform(new Date(), 'yyyy-MM-dd hh:mm');
    a.href = URL.createObjectURL(downloadedFile);
    a.target = '_blank';
    a.click();
    document.body.removeChild(a);
  }
  pageChangeEvent(pageNo: number) {
    this.reportForm.patchValue({
      pageNo
    });
    this.pageNoChanged = true;
    this.getReport();
  }

  clearForm() {
    this.reportForm.reset();
    this.reportForm.controls.Id.setValue(this.supplierId);
    this.reportForm.controls.pageNo.setValue(1);
    this.reportForm.controls.pageSize.setValue(30);
  }

  backToList() {
    this.router.navigate(['/reports/supplier-sales']);
  }
  loadRowClick(data) {
    this.reportList.forEach((item, index) => {
      if (data.uniqueTransID !== item.uniqueTransID) {
        item.isExpand = false;
      }
    });
    if (data.isExpand === false) {
      this.commonService.getData(environment.salesreportPaxwise + '/' + data.uniqueTransID).subscribe(
        (res: any) => {
          this.reportDetailsList = res.data;
          console.log(res.data);
        },
      );
    }
    return data.isExpand = !data.isExpand;
  }

  customEvent(e, flag, data) {
    switch (flag) {
      case 1:
        window.open('/reports/agentinfo/' + data.bookingId, '_blank');
        break;
      case 3:
        window.open('/reports/ticketdetails/' + data.uniqueTransID + '/Confirmed', '_blank');
        break;
    }
  }

  searchCollapse() {
    this.isCollapsed = !this.isCollapsed;
    this.onResize(null);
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
  getsearchResult() {
    this.getReport();
    // this.getReportTotal();
  }

  SetDate(day) {
    this.reportForm.patchValue({
      fromDate: this.datePipe.transform(new Date().setDate(new Date().getDate() - Number(day)), 'yyyy-MM-dd'),
      toDate: this.datePipe.transform(new Date(), 'yyyy-MM-dd')
    });
    this.getReport();
    // this.getReportTotal();
  }
}
