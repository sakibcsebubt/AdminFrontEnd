import { DatePipe } from '@angular/common';
import { HttpEventType, HttpResponse } from '@angular/common/http';
import {Component, HostListener, OnDestroy, OnInit} from '@angular/core';
import { FormBuilder, FormGroup } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { CommonService } from 'src/app/shared/service/common.service';
import { NotificationService } from 'src/app/shared/service/notification.service';
import { environment } from 'src/environments/environment';
import { ClientSettings } from 'src/settings/clientSettings';
import {Subscription} from "rxjs";
import { DataValidationService } from 'src/app/shared/service/data-validation.service';

@Component({
  selector: 'app-airlinewise-sales-details',
  templateUrl: './airlinewise-sales-details.component.html',
  styleUrls: ['./airlinewise-sales-details.component.scss']
})
export class AirlinewiseSalesDetailsComponent implements OnInit, OnDestroy {
  paramsSubscription : Subscription;
  @HostListener('document:keydown.enter')
  onDocumentKeydownEnter() {
    this.getsearchResult();
  }
  client: ClientSettings = new ClientSettings();
  clientInfo: any;

  public reportForm: FormGroup;
  public reportList = [];
  public airLineList = [];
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
  pageNo = 1;
  pageSize = 30;
  totalRecords: number;
  isCollapsed = false;
  public reportDetailsList = [];
  public fromDate = '';
  public toDate = '';
  currentAirline: any;
  searchValueChanged = false;
  pageNoChanged = false;
  currentdate = new Date();
  pageSizeList = [];
  public airlineId: any;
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
    this.paramsSubscription = this.route.params.subscribe(() => {
        this.urlStatus = this.route.snapshot.params.data;
        if (this.urlStatus === 'All') {
          this.getReport();
        } else if (this.urlStatus === 'Details') {
          const currentdate = new Date();
          this.toDate = this.datePipe.transform(currentdate, 'yyyy-MM-dd');
          this.reportForm.controls.fromDate.setValue(this.toDate);
          this.reportForm.controls.toDate.setValue(this.toDate);
          this.getReport();
        }
    });
  }

  createForm() {
    this.reportForm = this.formBuilder.group({
      airlineId: [null],
      fromDate: [''],
      toDate: [''],
      pageSize: [30],
      pageNo: [1]
    });
  }

  ngOnInit(): void {
    this.clientInfo = this.client.getClientInfo();
    const rowData = JSON.parse(localStorage.getItem('rowData'));
    console.log(rowData);
    this.pageSizeList = this.commonService.GetItemPerPage();
    this.airlineId = rowData.airlineId;
    this.reportForm.patchValue({
      airlineId: rowData.airlineId,
      fromDate: rowData.fromDate,
      toDate: rowData.toDate,
    });
    this.getAirlineList();
    this.getReport();
    this.exportTypeList = this.commonService.GetExportType();

    // this.getReportTotal();
    this.reportForm.valueChanges.subscribe(() => {
      this.searchValueChanged = true;
    });
    this.onResize(null);
  }

  clearForm() {
    this.reportForm.reset();
    this.reportForm.controls.pageSize.setValue(30);
    this.reportForm.controls.pageNo.setValue(1);
  }

  getAirlineList() {
    this.commonService.getData(environment.airlineListDropdown).subscribe(
      (res: any) => {
        this.airLineList = res;
        this.currentAirline = this.airLineList.find(x => x.code === this.reportForm.get('airlineId').value);
        console.log(this.airLineList);
        // console.log(this.currentAirline.name);
      },
    );
  }


  fileDownloadExcel = (fileName) => {
    var obj = {
      fromDate: this.reportForm.controls.fromDate.value,
      toDate: this.reportForm.controls.toDate.value,
      airlineId: this.reportForm.controls.airlineId.value,
    }
    this.commonService.fileDownload(environment.airlineWisesalesReportExcelExport + `?type=${fileName}&fromDate=${obj.fromDate}&toDate=${obj.toDate}&airlineId=${obj.airlineId}`).subscribe((event:any) => {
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
    a.download = 'Airline Wise Sales Report ' + this.datePipe.transform(new Date(), 'yyyy-MM-dd hh:mm');
    a.href = URL.createObjectURL(downloadedFile);
    a.target = '_blank';
    a.click();
    document.body.removeChild(a);
  }
  getsearchResult() {
    this.getReport();
    // this.getReportTotal();
  }
  getReport() {
    if (this.airLineList.length > 0) {
      this.currentAirline = this.airLineList.find(x => x.code === this.reportForm.get('airlineId').value);
    }
    console.log('Airline Form value :', this.reportForm.value);

    const fromDate = this.reportForm.get('fromDate').value;
    const toDate = this.reportForm.get('toDate').value;
    const airlineId = this.reportForm.get('airlineId').value

    const dateDiff = this.dateValidation.DateDifference(fromDate, toDate)

    if(airlineId == null && !dateDiff){
      this.dateValidation.InvalidDateError();
      return false;
    }

    this.fromDate = fromDate;
    this.toDate = toDate;

    const pageNoToSend = this.searchValueChanged && !this.pageNoChanged ? 1 : this.reportForm.get('pageNo').value ?? 1;
    const pageSizeToSend = this.searchValueChanged ? this.reportForm.get('pageSize').value ?? 30 : this.pageSize;

    this.commonService.postData(environment.airlineWiseSalesDetails + `?pageNumber=${pageNoToSend}&pageSize=${pageSizeToSend}`,
      this.reportForm.value).subscribe(
        (res: any) => {

          this.reportList = res.airlineSalesDetails.data;
          this.salesreportsTotal = res.airlineSalesDetails.grandTotal;
          console.log('Airlines Details ', res.airlineSalesDetails);
          this.totalRecords = res.airlineSalesDetails.totalRecords;
          this.pageSize = res.airlineSalesDetails.pageSize;
          this.pageNo = res.airlineSalesDetails.currentPageNumber;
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
      );
    this.pageNoChanged = false;
    this.searchValueChanged = false;
  }

  pageChangeEvent(pageNo: number) {
    this.reportForm.patchValue({
      pageNo
    });
    this.pageNoChanged = true;
    this.getReport();
  }

  backToList() {
    this.router.navigate(['/reports/airline-sales']);
  }

  loadRowClick(data) {
    console.log(data);
    this.reportList.forEach((item, index) => {
      console.log(item.uniqueTransID);
      if (data.uniqueTransID !== item.uniqueTransID) {

        item.isExpand = false;
      }
    });
    console.log(data.isExpand);
    if (!data.isExpand) {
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
    console.log(data);
    switch (flag) {
      case 1: {
        window.open('/reports/agentinfo/' + data.bookingId, '_blank');
      }
        break;
      case 3: {
        if (data.bookingId) {
          window.open('/reports/ticketdetails/' + data.bookingId, '_blank');
        } else {
          window.open('/reports/ticketdetails/' + data.uniqueTransID + '/Confirmed', '_blank');
        }
      }
        break;
    }
  }

  SetDate(day) {
    this.reportForm.patchValue({
      fromDate: this.datePipe.transform(new Date().setDate(new Date().getDate() - Number(day)), 'yyyy-MM-dd'),
      toDate: this.datePipe.transform(new Date(), 'yyyy-MM-dd')
    });
    this.getReport();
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

  ngOnDestroy() {
    this.paramsSubscription.unsubscribe();
  }
}
