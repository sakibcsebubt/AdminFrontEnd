import { DatePipe } from '@angular/common';
import { HttpEventType, HttpResponse } from '@angular/common/http';
import { Component, HostListener, OnDestroy, OnInit, VERSION } from '@angular/core';
import { FormBuilder, FormGroup } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { CommonService } from 'src/app/shared/service/common.service';
import { NotificationService } from 'src/app/shared/service/notification.service';
import { environment } from 'src/environments/environment';
import { ChartType, ChartOptions } from 'chart.js';
import { Label, SingleDataSet } from 'ng2-charts';
import { NgxSpinnerService } from 'ngx-spinner';
@Component({
  selector: 'app-b2b-search-counthistory',
  templateUrl: './b2b-search-counthistory.component.html',
  styleUrls: ['./b2b-search-counthistory.component.scss']
})
export class B2bSearchCounthistoryComponent implements OnInit, OnDestroy {
  public reportForm: FormGroup;
  public reportList = [];
  public isCollapsed = false;
  searchValueChanged = false;
  pageNoChanged = false;
  public fromDate = '';
  public toDate = '';
  public totalB2BSearchCounts = 0;
  public totalBookingCounts = 0;
  public totalTicketCounts = 0;
  pageNo = 1;
  pageSize = 30;
  public IsDashboard = false;
  totalRecords: number;
  pageSizeList = [];
  exportTypeList = [];
  totalB2BSearchCount;
  // Pie Chart Code 
  name = 'Angular ' + VERSION.major;
  public pieChartOptions: ChartOptions = {
    responsive: true,
  };
  public pieChartLabels: Label[] = ['', '', ''];
  public pieChartData: SingleDataSet = [0, 0, 0];
  public pieChartType: ChartType = 'pie';
  public pieChartLegend = true;
  public pieChartPlugins = [];
  public FlightSearchCount = 0;
  public BookingCount = 0;
  public TicketCount = 0;
  public agentFlightSearchCount = 0;
  public agentBookingCount = 0;
  public agentTicketCount = 0;
  public agentName = '';
  public agentpieChartLabels: Label[] = ['', '', ''];
  public agentpieChartData: SingleDataSet = [0, 0, 0];
  public agentpieChartList ;gTotal: any;
;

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
    private spinner: NgxSpinnerService,
    private commonService: CommonService,
    private notifyService: NotificationService) {
    this.IsDashboard = this.route.snapshot.params['IsDashboard'];
    this.createForm();
  }

  createForm() {
    this.reportForm = this.formBuilder.group({
      fromDate: [''],
      toDate: [''],
      pageSize: [30],
      pageNo: [1],
    });
  }

  ngOnInit(): void {
    this.pageSizeList = this.commonService.GetItemPerPage();
    this.exportTypeList = this.commonService.GetExportType();
    const searchValue = JSON.parse(localStorage.getItem('searchValue'));
    console.log('Admin test for local item ::', searchValue);
    if (searchValue) {
      this.reportForm.patchValue({
        toDate: searchValue.toDate,
        fromDate: searchValue.fromDate
      });
      localStorage.removeItem('searchValue');
      this.BoundMethods();
    } else {
      this.SetDate(0);
      this.getb2bbookingratioData();
    }
    this.reportForm.valueChanges.subscribe(() => {
      this.searchValueChanged = true;
    });
    this.onResize(null);
  }
  
  ngOnDestroy(): void {
    localStorage.removeItem('searchValue');
  }
  AgentwisePieCharts(agentid){
    //alert(agentid)
    console.log('filtered Pie chart list ' ,this.reportList);
    this.agentpieChartList = this.reportList.find(x => x.agentId === agentid);
    if(this.AgentwisePieCharts === undefined){
      return false;
    }
    console.log('filtered Pie chart list ' ,this.agentpieChartList);
        this.agentName = this.agentpieChartList.agentName;
        this.agentFlightSearchCount = this.agentpieChartList.totalSearch;
        this.agentBookingCount = this.agentpieChartList.totalBooking;
        this.agentTicketCount = this.agentpieChartList.totalTicketing;
        this.agentpieChartLabels = ['Unbooked Search', 'Unticketed Booking', 'Ticketed', 'Total Search '+this.agentFlightSearchCount]
        this.agentpieChartData = [ this.agentFlightSearchCount - this.agentBookingCount, this.agentBookingCount - this.agentTicketCount, this.agentTicketCount,0];
  }
  showDetails(data) {
    console.log('agentwise search Result ' ,data);
    const obj: any = {
      agentId: data.agentId,
      fromDate: this.reportForm.get('fromDate').value,
      toDate: this.reportForm.get('toDate').value,
    };
    console.log(obj);
    localStorage.setItem('agetnwiseSearchData', JSON.stringify(obj));
    this.router.navigate(['/dashboard/userbased-searchdetails']);
  }
  getb2bbookingratioData() {
    const data = {
      fromDate: this.reportForm.get('fromDate').value,
      toDate: this.reportForm.get('toDate').value
    };
    console.log(data);
    this.commonService.postData(environment.b2bbookingratioData, data).subscribe(
      (res: any) => {
        console.log('booking ratio data ', res.data);
        this.FlightSearchCount = res.data.totalSearch;
        this.BookingCount = res.data.totalBooking;
        this.TicketCount = res.data.totalTicketing;

        //this.pieChartLabels = ['FlightSearch', 'Booking', 'Ticket']
        this.pieChartLabels = ['Unbooked Search', 'Unticketed Booking', 'Ticketed', 'Total Search '+this.FlightSearchCount]
        this.pieChartData = [ this.FlightSearchCount - this.BookingCount, this.BookingCount - this.TicketCount, this.TicketCount,0];
        //console.log('pie chart data : ', this.pieChartData);
      },
      (error) => {
        this.spinner.hide();
        console.log(error);
      }
    );
  }
  
  search(pageNo, pageSize) {
    //console.log(this.reportForm.value);
    const pageNoToSend = this.searchValueChanged && !this.pageNoChanged ? 1 : this.reportForm.get('pageNo').value ?? 1;
    const pageSizeToSend = this.searchValueChanged ? this.reportForm.get('pageSize').value ?? 30 : this.pageSize;
    this.reportForm.patchValue({
      pageNo: pageNoToSend
    });
    this.commonService.postData(environment.b2bSearchCount + `?pageNumber=${pageNoToSend}&pageSize=${pageSizeToSend}`, this.reportForm.value).subscribe(
      (res: any) => {
        console.log('SearchCount---> :', res);
        this.reportList = res.data.data;
        this.totalRecords = res.data.totalRecords;
        this.gTotal = res.data.grandTotal;
        this.pageSize = pageSizeToSend;
        this.pageNo = pageNoToSend;
        this.totalB2BSearchCounts = 0;
        this.totalBookingCounts = 0;
        this.totalTicketCounts = 0;
        this.reportList.forEach((item, index) => {
          this.totalB2BSearchCounts += item.totalSearch;
          this.totalBookingCounts += item.totalBooking;
          this.totalTicketCounts += item.totalTicketing;
        });
      },
      error => {
        // this.notifyService.showError("Data Not Found.", "Please Try again!");
      }
    );
    this.pageNoChanged = false;
    this.searchValueChanged = false;
  }
  exportSearch(event) {

    if (event === undefined) { return false };
    console.log('Event value ', event);
    this.fileDownload(event);
  }
  fileDownload = (exportType) => {
    this.commonService.fileDownloadPost(environment.b2bSearchCountExport + `?type=${exportType}`, this.reportForm.value).subscribe((event:any) => {
      console.log(event);
      if (event !== undefined && event.type === HttpEventType.UploadProgress) {
        alert('download in progress');
      } else if (event !== undefined && event.type === HttpEventType.Response) {
        console.log('event information ' , event.body)
        if (event.body.type === 'application/json') {
          this.notifyService.showWarning('We could not find any data to build '+ exportType + ' File', 'No Data Found!!')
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
    a.download = 'User based Search Count Summary Report ' + this.datePipe.transform(new Date(), 'yyyy-MM-dd hh:mm ss');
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
        //this.router.navigate(['/reports/supplierwise-details/' + data.id + ',' + fromDate + ',' + toDate]);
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
    this.getb2bbookingratioData();
    this.search(this.pageNo, this.pageSize);
    //this.GetTotalReport();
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
