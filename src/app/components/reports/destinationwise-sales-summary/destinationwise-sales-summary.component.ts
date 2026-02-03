import { DatePipe } from '@angular/common';
import { HttpEventType, HttpResponse } from '@angular/common/http';
import { Component, HostListener, OnInit } from '@angular/core';
import { FormBuilder, FormGroup } from '@angular/forms';
import { Router } from '@angular/router';
import { CommonService } from 'src/app/shared/service/common.service';
import { NotificationService } from 'src/app/shared/service/notification.service';
import { environment } from 'src/environments/environment';
import { DataValidationService } from 'src/app/shared/service/data-validation.service';

@Component({
  selector: 'app-destinationwise-sales-summary',
  templateUrl: './destinationwise-sales-summary.component.html',
  styleUrls: ['./destinationwise-sales-summary.component.scss']
})
export class DestinationwiseSalesSummaryComponent implements OnInit {
  @HostListener('document:keydown.enter')
  onDocumentKeydownEnter() {
    this.boundMethods();
  }
  public reportForm: FormGroup;
  public airlineId = '';
  public airLineList = [];
  currentAirline: any;
  test: any;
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
  pageSizeList = [];
  totalRecords: number;
  destinationWiseSalesReportTotal;
  grandTotalApiCallFlag = true;
  grandInfo: any;
  exportTypeList = [];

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
    let currentdate = new Date();
    let previousdate = new Date();
    this.exportTypeList = this.commonService.GetExportType();
    this.pageSizeList = this.commonService.GetItemPerPage();
    this.fromDate = this.datePipe.transform(previousdate.setDate(previousdate.getDate() - 0), 'yyyy-MM-dd')
    this.toDate = this.datePipe.transform(currentdate, 'yyyy-MM-dd');
    this.reportForm.controls.fromDate.setValue(this.fromDate);
    this.reportForm.controls.toDate.setValue(this.toDate);
    this.getAriPortList();
    this.getAirlineList();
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
      airlineId: null,
      origin: null,
      destination: null,
    })
  }

  getAirportName(code) {
    return this.airportList.find(x => x.code === code);
  }
  clearForm() {
    this.reportForm.reset();
    this.reportForm.controls.pageSize.setValue(30);
  }
  fileDownloadExcel = (excelType) => {
    if (this.airLineList.length > 0) {
      this.currentAirline = this.airLineList.find(x => x.code === this.reportForm.get('airlineId').value);
    }
    const obj = {
      fromDate: this.reportForm.controls.fromDate.value,
      toDate: this.reportForm.controls.toDate.value,
      airlineId: this.reportForm.controls.airlineId.value,
      origin: this.reportForm.controls.origin.value,
      destination: this.reportForm.controls.destination.value,
    };
    this.commonService.fileDownload(environment.excelExportAirlineRouteSalesreportDetails + `?type=${excelType}&origin=${obj.origin}&destination=${obj.destination}&fromDate=${obj.fromDate}&toDate=${obj.toDate}&airlineId=${obj.airlineId}`).subscribe((event:any) => {
      console.log(event);
      if (event !== undefined && event.type === HttpEventType.UploadProgress) {
        console.log('download in progress');
      } else if (event !== undefined && event.type === HttpEventType.Response) {
        if (event.body.type === 'application/json') {
          this.notifyService.showWarning('We could not find any data to build ' + event + ' File', 'No Data Found!!')
        }
        else { this.downloadFile(event); }
      }
    });
  }

  private downloadFile = (data: HttpResponse<Blob>) => {
    const downloadedFile = new Blob([data.body], { type: data.body.type });
    const a = document.createElement('a');
    a.setAttribute('style', 'display:none;');
    document.body.appendChild(a);
    a.download = 'Airline & Route Wise Sales Summary Report ' + this.datePipe.transform(new Date(), 'yyyy-MM-dd hh:mm');
    a.href = URL.createObjectURL(downloadedFile);
    a.target = '_blank';
    a.click();
    document.body.removeChild(a);
  }
  getAirlineList() {
    this.commonService.getData(environment.airlineListDropdown).subscribe(
      (res: any) => {
        this.airLineList = res;
        this.currentAirline = this.airLineList.find(x => x.code === this.reportForm.get('airlineId').value);
      },
    );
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
      airlineId: data.platingCarrier,
      origin: this.reportForm.get('origin').value,
      destination: this.reportForm.get('destination').value,
      fromDate: this.reportForm.get('fromDate').value,
      toDate: this.reportForm.get('toDate').value,
    };
    console.log(obj);
    localStorage.setItem('rowData', JSON.stringify(obj));
    this.router.navigate(['/reports/destinationwise-sales-details']);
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
    const airlineId = this.reportForm.get('airlineId').value

    const dateDiff = this.dateValidation.DateDifference(fromDate, toDate)

    if(airlineId == null && !dateDiff){
      this.dateValidation.InvalidDateError();
      return false;
    }
    
    if (this.airLineList.length > 0) {
      this.currentAirline = this.airLineList.find(x => x.code === this.reportForm.get('airlineId').value);
    }
    this.airlinesNamesearch = this.currentAirline?.name ?? 'Any';
    this.originsearch = this.reportForm.controls.origin.value ?? 'Any';
    this.destinationsearch = this.reportForm.controls.destination.value ?? 'Any';
    this.fromdatesearch = this.reportForm.controls.fromDate.value;
    this.todatesearch = this.reportForm.controls.toDate.value;

    const pageNoToSend = this.searchValueChanged && !this.pageNoChanged ? 1 : this.reportForm.get('pageNo').value ?? 1;
    const pageSizeToSend = this.searchValueChanged ? this.reportForm.get('pageSize').value ?? 30 : this.pageSize;
    this.reportForm.patchValue({
      pageNo: pageNoToSend
    });

    

    this.commonService.postData(environment.destinationWiseSalesReport + `?pageNumber=${pageNoToSend}&pageSize=${pageSizeToSend}`, this.reportForm.value).subscribe(
      (res: any) => {
        //console.log(this.reportForm.value);
        //console.log(res);
        this.reportList = res.data.data;
        this.grandInfo = res.data.grandTotal;
        console.log('grand total :', this.grandInfo);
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
        console.log(this.reportList);
      },
    );
    this.pageNoChanged = false;
    this.searchValueChanged = false;
  }

  setDate(day) {
    var tempFromDate = this.datePipe.transform(new Date().setDate(new Date().getDate() - Number(day)), 'yyyy-MM-dd');
    var tempToDate = this.datePipe.transform(new Date(), 'yyyy-MM-dd');
    if (tempFromDate != this.reportForm.controls.fromDate.value || tempToDate != this.reportForm.controls.toDate.value) {
      this.reportForm.patchValue({
        fromDate: this.datePipe.transform(new Date().setDate(new Date().getDate() - Number(day)), 'yyyy-MM-dd'),
        toDate: this.datePipe.transform(new Date(), 'yyyy-MM-dd')
      });
    }
    this.reportForm.controls.pageNo.setValue(1);
    this.boundMethods();
  }

  // getTotalReport() {
  //   this.commonService.postData(environment.destinationWiseSalesReportTotal, this.reportForm.value).subscribe(
  //     (res: any) => {
  //       console.log('destinationWiseSalesReportTotal: ', res)
  //       this.destinationWiseSalesReportTotal = res.data;
  //     },
  //   );
  // }

  boundMethods() {
    this.reportForm.controls.pageNo.setValue(1);
    this.getReport();
    if (this.grandTotalApiCallFlag) {
      //this.getTotalReport();
      this.grandTotalApiCallFlag = false;
    }
  }
  exportSearch(event) {

    if (event === undefined) { return false };
    console.log('Event value ', event);
    this.fileDownloadExcel(event);
  }
}
