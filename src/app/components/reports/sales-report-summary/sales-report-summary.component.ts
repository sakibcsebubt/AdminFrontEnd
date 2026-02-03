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
  selector: 'app-sales-report-summary',
  templateUrl: './sales-report-summary.component.html',
  styleUrls: ['./sales-report-summary.component.scss']
})
export class SalesReportSummaryComponent implements OnInit {

  @HostListener('document:keydown.enter')
  onDocumentKeydownEnter() {
    this.getAllData();
  }
  public reportForm: FormGroup;
  public reportList = [];
  public salesSummaryTotal;
  public agentList = [];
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

  public totalTickets = 0;
  public openingBalance = 0;
  public salesduringPeriod = 0;
  public grosssalesduringPeriod = 0;
  public closingbalance = 0;

  pageNo = 1;
  pageSize = 30;
  totalRecords: number;
  isCollapsed = false;
  public reportDetailsList = [];
  public fromDate = '';
  public toDate = '';
  public pnr = '';
  oldFromDate = '';
  oldToDate = '';
  oldAgentId = null;
  searchValueChanged = false;
  pageNoChanged = false;
  exportTypeList = [];
  pageSizeList = [
    { id: 5, name: 5 },
    { id: 15, name: 15 },
    { id: 30, name: 30 },
    { id: 50, name: 50 },
    { id: 100, name: 100 }
  ];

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
    private route: ActivatedRoute,
    private dateValidation: DataValidationService,
    private commonSevice: CommonService,
    private notifyService: NotificationService) {
    this.createForm();
  }
  loadReportFromReroutingData() {
    this.reportForm.controls.fromDate.setValue(this.toDate);
    this.reportForm.controls.toDate.setValue(this.toDate);

    const searchValue = JSON.parse(localStorage.getItem('searchValue'));
    if (searchValue) {
      this.reportForm.patchValue({
        toDate: searchValue.toDate,
        fromDate: searchValue.fromDate
      });
    }
  }

  createForm() {
    this.reportForm = this.formBuilder.group({
      agentId: [null],
      fromDate: [null],
      toDate: [null],
      pnr: '',
      pageSize: [30],
      // pageNo: [1],
    });
  }

  ngOnInit(): void {
    const x = localStorage.getItem("dashboard");
    const searchValue = JSON.parse(localStorage.getItem('searchValue'));
    if (x === "dashboardSales") {
      this.SetDate(0);
      localStorage.removeItem("dashboard");
    }
    else if (searchValue) {
      this.loadReportFromReroutingData();
      localStorage.removeItem("searchValue");
    }
    else {
      this.SetDate(0);
    }
    //NEED TO COMMIT
    this.exportTypeList = this.commonSevice.GetExportType();
    this.getAgentList();
    this.getReports();
    this.getReportTotal();

    this.reportForm.valueChanges.subscribe(() => {
      this.searchValueChanged = true;
    });
    this.onResize();
  }

  clearForm() {
    this.reportForm.reset();
    this.reportForm.controls.pageSize.setValue(30);
    this.pageNoChanged = true;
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

  getAgentList() {
    this.commonSevice.getData(environment.agentinfoDrpodownList).subscribe(
      (res: any) => {
        this.agentList = res;
        // console.log(this.agent_List);
      },
    );
  }

  getReports() {
    const fromDate = this.reportForm.get('fromDate').value
    const toDate =  this.reportForm.get('toDate').value
    const agentId = this.reportForm.get('agentId').value

    const dateDiff = this.dateValidation.DateDifference(fromDate, toDate)

    if(agentId == null && !dateDiff){
      this.dateValidation.InvalidDateError();
      return false;
    }
    var searchFiler=false;
    if( this.oldFromDate !=fromDate ||  this.oldToDate != toDate  ||    this.oldAgentId != agentId)
      {
        searchFiler=true;
      }
    this.oldFromDate =fromDate;
    this.oldToDate = toDate;
    this.oldAgentId = agentId;

    const pageNoToSend =  this.pageNo;
    const pageSizeToSend = this.searchValueChanged ? this.reportForm.get('pageSize').value ?? 30 : this.pageSize;
    // this.reportForm.patchValue({
    //   pageNo: pageNoToSend
    // });
    const pnr = this.reportForm.get('pnr').value;
    this.reportForm.controls.pnr.setValue(pnr?.trim()); 

    this.commonSevice.postData(environment.salessammaryListV2 + `?pageNumber=${pageNoToSend}&pageSize=${pageSizeToSend}`,
      this.reportForm.value).subscribe(
        (res: any) => {
          this.reportList = res.data;
          console.log('main Data :', this.reportList)
          //this.salesSummaryTotal = res.grandTotal;
          this.totalRecords = res.totalRecords;
          this.pageSize = res.pageSize;
          // this.pageNo = res.currentPageNumber;
          console.log('Sales Summary Report:', this.reportList);
          this.totalTickets = 0;
          this.openingBalance = 0;
          this.salesduringPeriod = 0;
          this.grosssalesduringPeriod = 0;
          this.fromDate = this.reportForm.get('fromDate').value;
          this.toDate =  this.reportForm.get('toDate').value;
          //this.closingbalance = 0;
          this.reportList.forEach((item) => {
            this.totalTickets += item.totalTicket;
            this.openingBalance += item.openingBalance;
            this.salesduringPeriod += item.selling_Total;
            this.grosssalesduringPeriod += item.grossSaleDuringPeriod;
            //this.closingbalance += item.closingBalance;
          });
        },
      );
    if (this.pageNoChanged === true || searchFiler) {
      this.getReportTotal();
    }
    this.pageNoChanged = false;
    this.searchValueChanged = false;
  }

  getReportTotal() {
    this.commonSevice.postData(environment.salesSummaryTotalV2, this.reportForm.value).subscribe(
      (res: any) => {
        this.salesSummaryTotal = res[0];
        console.log('grand total information', this.salesSummaryTotal);
      },
    );
  }

  pageChangeEvent(pageNo: number) {

    this.pageNo=pageNo;
    // this.reportForm.patchValue({
    //   pageNo: pageNo
    // });
    // console.log('page Number show:',this.reportForm.controls.pageNo.value,pageNo)
    // this.pageNoChanged = true;
    this.getReports();
  }
  exportSearch(event) {

    if (event === undefined) { return false }
    console.log('Event value ', event);
    this.fileDownloadExcel(event);
  }

  fileDownloadExcel = (fileName) => {
    const obj = {
      agentId: this.reportForm.controls.agentId.value ?? 0,
      fromDate: this.reportForm.controls.fromDate.value,
      toDate: this.reportForm.controls.toDate.value,
      pnr: this.reportForm.controls.pnr.value,
    };
    this.commonSevice.fileDownload(environment.excelExportSalesreporSummeryV2 + `?type=${fileName}&agentId=${obj.agentId}&fromDate=${obj.fromDate}&toDate=${obj.toDate}`).subscribe((event: any) => {
      // console.log(event);
      if (event !== undefined && event.type === HttpEventType.UploadProgress) {
        console.log('download in progress');
      } else if (event !== undefined && event.type === HttpEventType.Response) {
        // console.log(event.body.type)
        if (event.body.type === 'application/json') {
          this.notifyService.showWarning('We could not find any data to build Excel File', 'No Data Found!!');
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
    a.download = 'Sales Report ' + this.datePipe.transform(new Date(), 'yyyy-MM-dd hh:mm');

    a.href = URL.createObjectURL(downloadedFile);
    a.target = '_blank';
    a.click();
    document.body.removeChild(a);
  }

  SetDate(day) {
    this.pageNo = 1;

    this.reportForm.patchValue({
      fromDate: this.datePipe.transform(new Date().setDate(new Date().getDate() - Number(day)), 'yyyy-MM-dd'),
      toDate: this.datePipe.transform(new Date(), 'yyyy-MM-dd')
    });
    this.getReports();
    this.getReportTotal();
  }

  getAllData() {
    this.pageNo = 1;
    this.getReports();
  }

  getAgentName() {
    return this.agentList.find(x => x.id === this.oldAgentId)?.name;
  }

  searchCollapse() {
    this.isCollapsed = !this.isCollapsed;
    this.onResize();
  }
  showDetails(data) {
    console.log(data);
    const obj: any = {
      agentId: data.agentId,
      fromDate: this.reportForm.get('fromDate').value,
      toDate: this.reportForm.get('toDate').value,
      isDirect: false
    };
    console.log(obj);
    localStorage.setItem('SalesDetailsRow', JSON.stringify(obj));
    this.router.navigate(['/reports/sales-report-details']);
  }
}
