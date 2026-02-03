import {DatePipe} from '@angular/common';
import {HttpEventType, HttpResponse} from '@angular/common/http';
import {Component, HostListener, OnDestroy, OnInit} from '@angular/core';
import {FormBuilder, FormGroup} from '@angular/forms';
import {ActivatedRoute, Router} from '@angular/router';
import {NgbModal} from '@ng-bootstrap/ng-bootstrap';
import {CommonService} from 'src/app/shared/service/common.service';
import {NotificationService} from 'src/app/shared/service/notification.service';
import {environment} from 'src/environments/environment';
import {Subscription} from "rxjs";
import { DataValidationService } from 'src/app/shared/service/data-validation.service';


@Component({
  selector: 'app-routewise-sales-details',
  templateUrl: './routewise-sales-details.component.html',
  styleUrls: ['./routewise-sales-details.component.scss']
})
export class RoutewiseSalesDetailsComponent implements OnInit, OnDestroy {
  paramsSubscription: Subscription;

  @HostListener('document:keydown.enter')
  onDocumentKeydownEnter() {
    this.boundMethods();
  }

  public reportForm: FormGroup;
  public reportList = [];
  public airportList = [];
  public origin = null;
  public destination = null;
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
  public totalCommission = 0;
  public urlStatus = '';
  pageNo = 1;
  pageSize = 30;
  totalRecords: number;
  isCollapsed = false;
  public reportDetailsList = [];
  public fromDate = '';
  public toDate = '';
  searchValueChanged = false;
  pageNoChanged = false;
  pageSizeList = [];
  currentAirline: any;
  grandTotalApiCallFlag = true;
  totalSum: any;
  exportTypeList = [];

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
              private dateValidation: DataValidationService,
              private route: ActivatedRoute,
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

  searchCollapse() {
    this.isCollapsed = !this.isCollapsed;
    this.onResize();
  }

  createForm() {
    this.reportForm = this.formBuilder.group({
      origin: null,
      destination: null,
      fromDate: [''],
      toDate: [''],
      pageSize: [30],
      pageNo: [1],
    });
  }

  ngOnInit(): void {
    const rowData = JSON.parse(localStorage.getItem('rowData'));
    this.exportTypeList = this.commonService.GetExportType();
    console.log(rowData);
    this.reportForm.patchValue({
      origin: rowData.origin,
      destination: rowData.destination,
      fromDate: rowData.fromDate,
      toDate: rowData.toDate,
    });
    this.pageSizeList = this.commonService.GetItemPerPage();
    // this.getAirlineList();
    this.getAriPortList();
    this.boundMethods();
    this.reportForm.valueChanges.subscribe(() => {
      this.searchValueChanged = true;
    });
    this.onResize();
    for (const controlElement in this.reportForm.controls) {
      if (controlElement === 'pageSize' || controlElement === 'pageNo') {
        continue;
      }
      this.reportForm.controls[controlElement].valueChanges.subscribe(() => {
        this.grandTotalApiCallFlag = true;
      });
    }
  }

  clearForm() {
    this.reportForm.reset();
    const rowData = JSON.parse(localStorage.getItem('rowData'));
    // this.reportForm.controls.origin.setValue(rowData.origin);
    // this.reportForm.controls.destination.setValue(rowData.destination);
    this.reportForm.controls.pageSize.setValue(30);
  }

  getAriPortList() {
    this.commonService.getData(environment.AirportsDropdown).subscribe(
      (res: any) => {
        this.airportList = res;
      });
  }

  search() {
    this.getReport();
  }

  fileDownloadExcel = (fileName) => {
    const obj = {
      fromDate: this.reportForm.controls.fromDate.value,
      toDate: this.reportForm.controls.toDate.value,
      // airlineId: this.reportForm.controls.airlineId.value,
      origin: this.reportForm.controls.origin.value,
      destination: this.reportForm.controls.destination.value,
    };
    console.log(obj)
    this.commonService.fileDownload(environment.excelExportRouteSalesreportDetails
      + `?type=${fileName}&origin=${obj.origin}&destination=${obj.destination}&fromDate=${obj.fromDate}&toDate=${obj.toDate}`)
      .subscribe((event:any) => {
        console.log(event)
        if (event != undefined && event.type === HttpEventType.UploadProgress) {
        } else if (event != undefined && event.type === HttpEventType.Response) {
          if (event.body.type === 'application/json') {
            this.notifyService.showWarning('We could not find any data to build' + fileName + ' File', 'No Data Found!!')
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
    a.href = URL.createObjectURL(downloadedFile);
    a.download = 'Route Wise Sales Details ' + this.datePipe.transform(new Date(), 'yyyy-MM-dd hh:mm');
    a.target = '_blank';
    a.click();
    document.body.removeChild(a);
  }

  getAirportName(code) {
    return this.airportList.find(x => x.code === code);
  }

  getReport() {
    console.log('Page no', this.reportForm.get('pageNo').value)
    const fromDate = this.reportForm.get('fromDate').value
    const toDate =  this.reportForm.get('toDate').value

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

    console.log('new page count', pageNoToSend, pageSizeToSend)

    this.commonService.postData(environment.routeWiseSalesDetails + `?pageNumber=${pageNoToSend}&pageSize=${pageSizeToSend}`,
      this.reportForm.value).subscribe(
      (res: any) => {
        console.log(res.airlineSalesDetails);
        this.reportList = res.airlineSalesDetails.data;
        this.totalSum = res.airlineSalesDetails.grandTotal;

        this.totalRecords = res.airlineSalesDetails.totalRecords;
        this.pageSize = res.airlineSalesDetails.pageSize;
        this.pageNo = res.airlineSalesDetails.currentPageNumber;
        this.totalBasePriceBuying = 0;
        this.totalTaxBuying = 0;
        this.totalPriceBuying = 0;
        this.totalBasePriceSelling = 0;
        this.totalTaxSelling = 0;
        this.totalPriceSelling = 0;
        this.totalProfit = 0;
        this.totalBasePricePurchase = 0;
        this.totalTaxesPurchase = 0;
        this.totalPricePurchase = 0;
        this.totalAit = 0;
        this.totalCommission = 0;
        this.reportList.forEach((item) => {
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
          this.totalCommission += item.commission;
        });
      },
    );
    this.pageNoChanged = false;
    this.searchValueChanged = false;
  }

  setDate(day) {
    const tempFromDate = this.datePipe.transform(new Date().setDate(new Date().getDate() - Number(day)), 'yyyy-MM-dd');
    const tempToDate = this.datePipe.transform(new Date(), 'yyyy-MM-dd');
    if (tempFromDate != this.reportForm.controls.fromDate.value || tempToDate != this.reportForm.controls.toDate.value) {
      this.reportForm.patchValue({
        fromDate: this.datePipe.transform(new Date().setDate(new Date().getDate() - Number(day)), 'yyyy-MM-dd'),
        toDate: this.datePipe.transform(new Date(), 'yyyy-MM-dd')
      });
    }
    this.reportForm.controls.pageNo.setValue(1);
    this.boundMethods();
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
    this.reportList.forEach((item) => {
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
    console.log(data);
    switch (flag) {
      case 1:
        window.open('/reports/agentinfo/' + data.bookingId, '_blank');
        break;
      case 3:
        if (data.bookingId) {
          window.open('/reports/ticketdetails/' + data.bookingId, '_blank');
        } else {
          window.open('/reports/ticketdetails/' + data.uniqueTransID + '/' + data.status, '_blank');
        }
        break;
    }
  }

  exportSearch(event) {
    if (event === undefined) {
      return false
    }
    console.log('Event value ', event);
    this.fileDownloadExcel(event);
  }

  boundMethods() {
    this.reportForm.controls.pageNo.setValue(1);
    this.getReport();
    if (this.grandTotalApiCallFlag) {
      this.grandTotalApiCallFlag = false;
    }
  }

  ngOnDestroy() {
    this.paramsSubscription.unsubscribe();
  }

}
