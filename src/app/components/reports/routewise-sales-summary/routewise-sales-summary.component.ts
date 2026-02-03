import {DatePipe} from '@angular/common';
import {HttpEventType, HttpResponse} from '@angular/common/http';
import {Component, HostListener, OnInit} from '@angular/core';
import {FormBuilder, FormGroup} from '@angular/forms';
import {Router} from '@angular/router';
import {CommonService} from 'src/app/shared/service/common.service';
import {NotificationService} from 'src/app/shared/service/notification.service';
import {environment} from 'src/environments/environment';
import { DataValidationService } from 'src/app/shared/service/data-validation.service';

@Component({
  selector: 'app-routewise-sales-summary',
  templateUrl: './routewise-sales-summary.component.html',
  styleUrls: ['./routewise-sales-summary.component.scss']
})
export class RoutewiseSalesSummaryComponent implements OnInit {
  @HostListener('document:keydown.enter')
  onDocumentKeydownEnter() {
    this.boundMethods();
  }
  public reportForm: FormGroup;
  currentAirline: any;
  test: any;
  public exportTypeList = [];
  public airportList = [];
  public reportList = [];
  public origin = '';
  public destination = '';
  public fromDate = '';
  public toDate = '';
  public isCollapsed = false;
  public totalTickets = 0;
  public openingBalance = 0;
  public salesduringPeriod = 0;
  public grossSalesDuringPeriod = 0;
  public closingbalance = 0;
  public airlinesNamesearch = '';
  public originsearch = '';
  public destinationsearch = '';
  public fromdatesearch = '';
  public todatesearch = '';

  searchValueChanged = false;
  pageNoChanged = false;
  pageNo = 1;
  pageSize = 30;
  totalRecords: number;
  routeWiseSalesReportTotal;
  grandTotalApiCallFlag = true;
  totalInfo: any;
  pageSizeList = [
    {id: 5, name: 5},
    {id: 15, name: 15},
    {id: 30, name: 30},
    {id: 50, name: 50},
    {id: 100, name: 100}
  ];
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

  constructor(private formBuilder: FormBuilder,
              private datePipe: DatePipe,
              private commonService: CommonService,
              private router: Router,
              private dateValidation: DataValidationService,
              private notifyService: NotificationService) {
    this.createForm();

  }

  ngOnInit(): void {
    const searchValue = JSON.parse(localStorage.getItem('searchValue'));
    this.exportTypeList = this.commonService.GetExportType();
    if (searchValue) {
      this.reportForm.patchValue({
        toDate: searchValue.toDate,
        fromDate: searchValue.fromDate
      });
      localStorage.removeItem('searchValue');
    } else {
      this.setDate(0);
    }
    this.pageSizeList = this.commonService.GetItemPerPage();
    this.getAriPortList();
    this.boundMethods();
    this.reportForm.valueChanges.subscribe(() => {
      this.searchValueChanged = true;
    });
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

  createForm() {
    this.reportForm = this.formBuilder.group({
      fromDate: [''],
      toDate: [''],
      pageSize: [30],
      pageNo: [1],
      origin: null,
      destination: null,
    });
  }

  getAirportName(code) {
    return this.airportList.find(x => x.code === code);
  }

  clearForm() {
    this.reportForm.reset();
    this.reportForm.controls.pageSize.setValue(30);
  }

  fileDownloadExcel = (fileName) => {
    const obj = {
      fromDate: this.reportForm.controls.fromDate.value,
      toDate: this.reportForm.controls.toDate.value,
      origin: this.reportForm.controls.origin.value,
      destination: this.reportForm.controls.destination.value,
    };
    this.commonService.fileDownload(environment.excelExportRouteSalesreport + `?type=${fileName}&origin=${obj.origin}&destination=${obj.destination}&fromDate=${obj.fromDate}&toDate=${obj.toDate}`).subscribe((event:any) => {
      console.log(event);
      if (event !== undefined && event.type === HttpEventType.UploadProgress) {
        console.log('download in progress');
      } else if (event !== undefined && event.type === HttpEventType.Response) {
        if (event.body.type === 'application/json') {
          this.notifyService.showWarning('We could not find any data to build' +fileName+' File', 'No Data Found!!');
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
    a.download = 'Route Wise Sales Summary Report ' + this.datePipe.transform(new Date(), 'yyyy-MM-dd hh:mm');
    a.href = URL.createObjectURL(downloadedFile);
    a.target = '_blank';
    a.click();
    document.body.removeChild(a);
  }

  search() {
    this.getReport();
  }

  getAriPortList() {
    this.commonService.getData(environment.AirportsDropdown).subscribe(
      (res: any) => {
        this.airportList = res;
        console.log(this.airportList);
      },
      error => {
      }
    );
  }

  pageChangeEvent(pageNo: number) {
    this.reportForm.patchValue({
      pageNo
    });
    this.pageNoChanged = true;
    this.getReport();
  }

  showDetails(data) {
    console.log(data);
    const obj: any = {
      origin: data.origin,
      destination: data.destination,
      fromDate: this.reportForm.get('fromDate').value,
      toDate: this.reportForm.get('toDate').value,
    };
    console.log(obj);
    localStorage.setItem('rowData', JSON.stringify(obj));
    this.router.navigate(['/reports/routewise-sales-details']);
  }

  OnAgentDropdownChange() {
    this.reportForm.controls.fromDate.setValue(null);
    this.reportForm.controls.toDate.setValue(null);
  }

  searchCollapse() {
    this.isCollapsed = !this.isCollapsed;
    this.onResize(null);
  }

  getReport() {
    const fromDate = this.reportForm.get('fromDate').value
    const toDate =  this.reportForm.get('toDate').value

    const dateDiff = this.dateValidation.DateDifference(fromDate, toDate)

    if(!dateDiff){
      this.dateValidation.InvalidDateError();
      return false;
    }

    this.originsearch = this.reportForm.controls.origin.value ?? 'Any';
    this.destinationsearch = this.reportForm.controls.destination.value ?? 'Any';
    this.fromdatesearch = this.reportForm.controls.fromDate.value;
    this.todatesearch = this.reportForm.controls.toDate.value;

    const pageNoToSend = this.searchValueChanged && !this.pageNoChanged ? 1 : this.reportForm.get('pageNo').value ?? 1;
    const pageSizeToSend = this.searchValueChanged ? this.reportForm.get('pageSize').value ?? 30 : this.pageSize;
    this.reportForm.patchValue({
      pageNo: pageNoToSend
    });
    this.commonService.postData(environment.routeWiseSalesReport
      + `?pageNumber=${pageNoToSend}&pageSize=${pageSizeToSend}`, this.reportForm.value).subscribe(
      (res: any) => {
        this.reportList = res.data.data;
        this.totalInfo = res.data.grandTotal;
        this.totalRecords = res.data.totalRecords;
        this.pageSize = res.data.pageSize;
        this.pageNo = res.data.currentPageNumber;
        this.totalTickets = 0;
        this.openingBalance = 0;
        this.salesduringPeriod = 0;
        this.grossSalesDuringPeriod = 0;
        this.closingbalance = 0;
        this.reportList.forEach((item, index) => {
          this.totalTickets += item.totalTicket;
          this.openingBalance += item.salesBeforePeriod;
          this.salesduringPeriod += item.salesDuringPeriod;
          this.grossSalesDuringPeriod += item.grossSalesDuringPeriod;
          this.closingbalance += item.totalSales;
        });
        console.log('grand total ->',this.totalInfo);
      },
    );
    this.pageNoChanged = false;
    this.searchValueChanged = false;
  }

  setDate(day) {
    const tempFromDate = this.datePipe.transform(new Date().setDate(new Date().getDate() - Number(day)), 'yyyy-MM-dd');
    const tempToDate = this.datePipe.transform(new Date(), 'yyyy-MM-dd');
    if (tempFromDate !== this.reportForm.controls.fromDate.value || tempToDate !== this.reportForm.controls.toDate.value) {
      this.reportForm.patchValue({
        fromDate: this.datePipe.transform(new Date().setDate(new Date().getDate() - Number(day)), 'yyyy-MM-dd'),
        toDate: this.datePipe.transform(new Date(), 'yyyy-MM-dd')
      });
    }
    this.reportForm.controls.pageNo.setValue(1);
    this.boundMethods();
  }

  // getTotalReport() {
  //   this.commonService.postData(environment.routeWiseSalesReportTotal, this.reportForm.value).subscribe(
  //     (res: any) => {
  //       console.log('routeWiseSalesReportTotal: ', res);
  //       this.routeWiseSalesReportTotal = res.data;
  //     },
  //   );
  // }

  exportSearch(event) {
    if (event === undefined) { return false };
    console.log('Event value ', event);
    this.fileDownloadExcel(event);
  }


  boundMethods() {
    this.reportForm.controls.pageNo.setValue(1);
    this.getReport();
    if (this.grandTotalApiCallFlag) {
      //this.getTotalReport();
      this.grandTotalApiCallFlag = false;
    }
  }

}
