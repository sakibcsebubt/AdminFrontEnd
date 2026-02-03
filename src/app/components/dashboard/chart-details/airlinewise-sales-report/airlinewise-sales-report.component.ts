import {DatePipe} from '@angular/common';
import {Component, HostListener, OnDestroy, OnInit} from '@angular/core';
import {FormBuilder, FormGroup} from '@angular/forms';
import {ActivatedRoute, Router} from '@angular/router';
import {NgbModal} from '@ng-bootstrap/ng-bootstrap';
import {CommonService} from 'src/app/shared/service/common.service';
import {NotificationService} from 'src/app/shared/service/notification.service';
import {environment} from 'src/environments/environment';
import {HttpEventType, HttpResponse} from '@angular/common/http';

@Component({
  selector: 'app-airlinewise-sales-report',
  templateUrl: 'airlinewise-sales-report.component.html',
  styleUrls: ['airlinewise-sales-report.component.scss']
})
export class AirlineWiseSalesReportComponent implements OnInit, OnDestroy {

  public reportForm: FormGroup;
  public reportList = [];
  public airlineList = [];
  public totalBasePriceBuying = 0;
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
  pageNo = 1;
  pageSize = 30;
  totalRecords: number;
  isCollapsed = true;
  public reportDetailsList = [];
  public fromDate = '';
  public toDate = '';
  payloadFromDate = '';
  payloadToDate = '';
  searchValueChanged = false;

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
              private route: ActivatedRoute,
              private commonSevice: CommonService,
              private notifyService: NotificationService) {
  }

  loadRowClick(data) {
    this.reportList.forEach((item, index) => {
      if (data.uniqueTransID !== item.uniqueTransID) {
        item.isExpand = false;
      }
    });
    if (data.isExpand === false) {
      this.commonSevice.getData(environment.salesreportPaxwise + '/' + data.uniqueTransID).subscribe(
        (res: any) => {
          this.reportDetailsList = res.data;
          // console.log(res.data);
        },
      );
    }
    return data.isExpand = !data.isExpand;
  }

  createForm() {
    this.reportForm = this.formBuilder.group({
      airlineCode: [null],
      fromDate: [null],
      toDate: [null]
    });
  }

  ngOnInit(): void {
    this.createForm();

    this.fromDate = this.datePipe.transform(new Date().setDate(new Date().getDate() - 0), 'yyyy-MM-dd');
    this.toDate = this.datePipe.transform(new Date(), 'yyyy-MM-dd');
    this.reportForm.controls.fromDate.setValue(this.fromDate);
    this.reportForm.controls.toDate.setValue(this.toDate);

    const searchValue = JSON.parse(localStorage.getItem('searchValue'));
    if (searchValue) {
      this.reportForm.patchValue({
        toDate: searchValue.toDate,
        fromDate: searchValue.fromDate
      });
      localStorage.removeItem('searchValue');
      this.reportForm.controls.airlineCode.setValue(this.route.snapshot.params.data);
    }

    this.getAirlineList();
    this.getReports();

    this.onResize(null);

    this.reportForm.valueChanges.subscribe(value => {
      this.searchValueChanged = true;
    });
  }

  clearForm() {
    this.reportForm.reset();
    this.fromDate = this.datePipe.transform(new Date().setDate(new Date().getDate() - 1), 'yyyy-MM-dd');
    this.toDate = this.datePipe.transform(new Date(), 'yyyy-MM-dd');
  }

  customEvent(e, flag, data) {
    switch (flag) {
      case 1:
        window.open('/reports/agentinfo/' + data.bookingId, '_blank');
        break;
      case 3:
        window.open('/reports/ticketdetails/' + data.uniqueTransID+'/Confirmed', '_blank');
        break;
    }
  }

  getAirlineList() {
    this.commonSevice.getData(environment.airlineListDropdown).subscribe(
      (res: any) => {
        this.airlineList = res;
        console.log(this.airlineList);
      },
    );
  }

  getReports() {
    // console.log(this.reportForm.value);
    this.payloadFromDate = this.reportForm.controls.fromDate.value;
    this.payloadToDate = this.reportForm.controls.toDate.value;

    if (this.searchValueChanged) {
      this.pageNo = 1;
    }
    this.searchValueChanged = false;

    this.commonSevice.postData(environment.salesreportList + `?pageNumber=${this.pageNo}&pageSize=${this.pageSize}`, this.reportForm.value).subscribe(
      (res: any) => {
        this.reportList = res.data;
        this.totalRecords = res.totalRecords;
        // console.log(this.reportList);
        this.totalRecords = res.totalRecords;
        this.totalBasePriceBuying = 0;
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
  }

  pageChangeEvent(pageNo: number) {
    this.pageNo = pageNo;
    this.getReports();
  }

  fileDownloadExcel = () => {
    const obj = {
      airlineCode: this.reportForm.controls.airlineCode.value ?? 0,
      fromDate: this.reportForm.controls.fromDate.value,
      toDate: this.reportForm.controls.toDate.value,
    };
    this.commonSevice.fileDownload(environment.excelExportAirlineWiseSalesreportList + `?airlineCode=${obj.airlineCode}&fromDate=${obj.fromDate}&toDate=${obj.toDate}`).subscribe((event: any) => {
      // console.log(event);
      if (event !== undefined && event.type === HttpEventType.UploadProgress) {
        console.log('download in progress');
      } else if (event !== undefined && event.type === HttpEventType.Response) {
        // console.log(event.body.type)
        if (event.body.type !== 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet') {
          this.notifyService.showWarning('We could not find any data to build Excel File', 'No Data Found!!');
        } else {
          this.downloadFile(event);
        }
      }
    });
  }

  private downloadFile = (data: HttpResponse<Blob>) => {
    const downloadedFile = new Blob([data.body], {type: data.body.type});
    const a = document.createElement('a');
    a.setAttribute('style', 'display:none;');
    document.body.appendChild(a);
    a.download = 'Airline Wise Sales Report ' + this.datePipe.transform(new Date(), 'yyyy-MM-dd hh-mm');

    a.href = URL.createObjectURL(downloadedFile);
    a.target = '_blank';
    a.click();
    document.body.removeChild(a);
  }

  searchCollapse() {
    this.isCollapsed = !this.isCollapsed;
    this.onResize(null);
  }

  ngOnDestroy(): void {
    // localStorage.removeItem('searchValue');
  }
}
