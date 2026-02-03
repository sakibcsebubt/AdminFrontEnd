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
  selector: 'app-airlinewise-sales',
  templateUrl: './airlinewise-sales.component.html',
  styleUrls: ['./airlinewise-sales.component.scss']
})
export class AirlinewiseSalesComponent implements OnInit {
  @HostListener('document:keydown.enter')
  onDocumentKeydownEnter() {
    this.BoundMethods();
  }
  public reportForm: FormGroup;
  public reportList = [];
  public totalDebit = 0;
  public totalCredit = 0;
  public isCollapsed = false;
  public fromDate = '';
  public toDate = '';
  public totalTickets = 0;
  public openingBalance = 0;
  public salesduringPeriod = 0;
  public airLineList = [];
  public grosssalesduringPeriod = 0;
  public closingbalance = 0;
  searchValueChanged = false;
  pageNoChanged = false;
  currentdate = new Date();
  pageNo = 1;
  pageSize = 30;
  totalRecords: number;
  pageSizeList = [];
  currentAirline: any;
  airlineSalesSummerytotal;
  exportTypeList = [];


  constructor(private modalService: NgbModal,
    private datePipe: DatePipe,
    private formBuilder: FormBuilder,
    private router: Router,
    private route: ActivatedRoute,
    private commonService: CommonService,
    private dateValidation: DataValidationService,
    private notifyService: NotificationService) {
    this.createForm();
  }

  createForm() {
    this.reportForm = this.formBuilder.group({
      fromDate: [''],
      toDate: [''],
      pageSize: [30],
      airlineId: null,
      pageNo: [1]
    });
  }

  ngOnInit(): void {
    const searchValue = JSON.parse(localStorage.getItem('searchValue'));
    if (searchValue) {
      this.reportForm.patchValue({
        toDate: searchValue.toDate,
        fromDate: searchValue.fromDate
      });
      this.BoundMethods();
    } else {
      this.SetDate(0);
    }
    this.pageSizeList = this.commonService.GetItemPerPage();
    this.getAirlineList();
    this.reportForm.valueChanges.subscribe(() => {
      this.searchValueChanged = true;
    });
    this.exportTypeList = this.commonService.GetExportType();
  }

  getAirlineList() {
    this.commonService.getData(environment.airlineListDropdown).subscribe(
      (res: any) => {
        console.log('airline list : ', res);
        this.airLineList = res;
        this.currentAirline = this.airLineList.find(x => x.code === this.reportForm.get('airlineId').value);
      },
    );
  }

  getReport() {
    console.log(this.reportForm.value);
    const fromDate = this.reportForm.get('fromDate').value;
    const toDate = this.reportForm.get('toDate').value;
    const airlineId = this.reportForm.get('airlineId').value;

    const dateDiff = this.dateValidation.DateDifference(fromDate, toDate)

    if(!airlineId && !dateDiff){
      this.dateValidation.InvalidDateError();
      return false;
    }

    this.fromDate = fromDate;
    this.toDate = toDate;

    const pageNoToSend = this.searchValueChanged && !this.pageNoChanged ? 1 : this.reportForm.get('pageNo').value ?? 1;
    const pageSizeToSend = this.searchValueChanged ? this.reportForm.get('pageSize').value ?? 30 : this.pageSize;

    this.reportForm.patchValue({
      pageNo: pageNoToSend
    });
    this.commonService.postData(environment.airlineWiseSales + `?pageNumber=${pageNoToSend}&pageSize=${pageSizeToSend}`,
      this.reportForm.value).subscribe(
        (res: any) => {
          console.log('Result:', res);

          this.reportList = res.airlineSalesSummery.data;
          this.airlineSalesSummerytotal = res.airlineSalesSummery.grandTotal;

          this.totalRecords = res.airlineSalesSummery.totalRecords;
          this.pageSize = res.airlineSalesSummery.pageSize;
          this.pageNo = res.airlineSalesSummery.currentPageNumber;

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
            this.closingbalance += item.totalSales;
          });
        },
      );
    this.pageNoChanged = false;
    this.searchValueChanged = false;
  }

  fileDownloadExcel = (fileName) => {
    const obj = {
      fromDate: this.reportForm.controls.fromDate.value,
      toDate: this.reportForm.controls.toDate.value,
      airlineId: this.reportForm.controls.airlineId.value,
    };
    console.log(obj);
    this.commonService.fileDownload(environment.allairlinesalesReportExcelExport
      + `?type=${fileName}&fromDate=${obj.fromDate}&toDate=${obj.toDate}&airlineId=${obj.airlineId}`).subscribe((event:any) => {

        if (event !== undefined && event.type === HttpEventType.UploadProgress) {
          alert('download in progress');
        } else if (event !== undefined && event.type === HttpEventType.Response) {
          if (event.body.type === 'application/json') {
            this.notifyService.showWarning('We could not find any data to build Excel File', 'No Data Found!!');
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
    a.download = 'AirLine Wise Sales Report ' + this.datePipe.transform(this.currentdate, 'yyyy-MM-dd hh:mm');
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
    this.reportForm.controls.pageNo.setValue(1);
    this.reportForm.controls.pageSize.setValue(30);
  }

  showDetails(data) {
    console.log(data);
    const obj: any = {
      airlineId: data.platingCarrier,
      fromDate: this.reportForm.get('fromDate').value,
      toDate: this.reportForm.get('toDate').value,
    };
    console.log(obj);
    localStorage.setItem('rowData', JSON.stringify(obj));
    this.router.navigate(['/reports/airline-sales/details']);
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

  SetDate(day) {
    this.reportForm.patchValue({
      fromDate: this.datePipe.transform(new Date().setDate(new Date().getDate() - Number(day)), 'yyyy-MM-dd'),
      toDate: this.datePipe.transform(new Date(), 'yyyy-MM-dd')
    });
    this.BoundMethods();
  }

  // GetTotalReport() {
  //   this.commonService.postData(environment.airlineWiseSalesTotal, this.reportForm.value).subscribe(
  //     (res: any) => {
  //       console.log('airlinewisesalesTotal: ', res)
  //       this.airlineSalesSummerytotal = res.data;
  //     },
  //   );
  // }

  BoundMethods() {
    this.getReport();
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
