import {DatePipe} from '@angular/common';
import {Component, OnDestroy, HostListener, OnInit} from '@angular/core';
import {FormBuilder, FormGroup} from '@angular/forms';
import {ActivatedRoute, Router} from '@angular/router';
import {NgbModal} from '@ng-bootstrap/ng-bootstrap';
import {CommonService} from 'src/app/shared/service/common.service';
import {NotificationService} from 'src/app/shared/service/notification.service';
import {environment} from 'src/environments/environment';
import {HttpEventType, HttpResponse} from '@angular/common/http';
import {ClientSettings} from 'src/settings/clientSettings';
import { DataValidationService } from 'src/app/shared/service/data-validation.service';

@Component({
  selector: 'app-sales-details',
  templateUrl: './sales-details.component.html',
  styleUrls: ['./sales-details.component.scss']
})
export class SalesDetailsComponent implements OnInit, OnDestroy {
  @HostListener('document:keydown.enter')
  onDocumentKeydownEnter() {
    this.getalldata();
  }

  client: ClientSettings = new ClientSettings();
  clientInfo: any;

  public reportForm: FormGroup;
  public reportList = [];
  public salesreportsTotal;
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
  public totalsourceAITAmount = 0;
  public urlStatus = '';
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
    {id: 5, name: 5},
    {id: 15, name: 15},
    {id: 30, name: 30},
    {id: 50, name: 50},
    {id: 100, name: 100}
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
              private commonService: CommonService,
              private notifyService: NotificationService) {
    this.createForm();
    this.clientInfo = this.client.getClientInfo();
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
        },
      );
    }
    return data.isExpand = !data.isExpand;
  }

  createForm() {
    this.reportForm = this.formBuilder.group({
      agentId: [null],
      fromDate: [null],
      toDate: [null],
      pnr: '',
      pageSize: [30],
      pageNo: [1],
    });
  }

  ngOnInit(): void {
    this.createForm();

    this.fromDate = this.datePipe.transform(new Date().setDate(new Date().getDate() - 0), 'yyyy-MM-dd');
    this.toDate = this.datePipe.transform(new Date(), 'yyyy-MM-dd');
    this.reportForm.controls.fromDate.setValue(this.fromDate);
    this.reportForm.controls.toDate.setValue(this.toDate);

    const searchValue = JSON.parse(localStorage.getItem('rowData'));
    searchValue.agentId = this.route.snapshot.paramMap.get('IsFromSalesReport') ? searchValue.agentId : 0;
    // if(!searchValue.IsFromSalesReport){
    //   searchValue.agentId = 0;
    // }
    if (searchValue) {
      this.reportForm.patchValue({
        toDate: searchValue.toDate,
        fromDate: searchValue.fromDate,
        agentId: searchValue.agentId,
      });
    } else {
      this.SetDate(0);
    }
    this.getAgentList();
    this.getReports();
    this.exportTypeList = this.commonService.GetExportType();

    this.reportForm.valueChanges.subscribe(() => {
      this.searchValueChanged = true;
    });
    console.log('agent list :', this.agentList);
    this.onResize();
  }

  clearForm() {
    this.reportForm.reset();
    const rowData = JSON.parse(localStorage.getItem('rowData'));
    if (this.route.snapshot.paramMap.get('IsFromSalesReport')) {
      this.reportForm.controls.agentId.setValue(rowData.agentId);
    }
    this.reportForm.controls.pageSize.setValue(30);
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
    this.commonService.getData(environment.agentinfoDrpodownList).subscribe(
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

    this.oldFromDate = fromDate;
    this.oldToDate = toDate;
    this.oldAgentId = agentId;

    const pageNoToSend = this.searchValueChanged && !this.pageNoChanged ? 1 : this.reportForm.get('pageNo').value ?? 1;
    const pageSizeToSend = this.searchValueChanged ? this.reportForm.get('pageSize').value ?? 30 : this.pageSize;
    this.reportForm.patchValue({
      pageNo: pageNoToSend
    });
    const testsd = this.reportForm.get('pnr').value;
    this.reportForm.controls.pnr.setValue(testsd?.trim());
    this.commonService.postData(environment.salesreportList + `?pageNumber=${pageNoToSend}&pageSize=${pageSizeToSend}`,
      this.reportForm.value).subscribe(
      (res: any) => {
        this.reportList = res.data;
        this.salesreportsTotal = res.grandTotal;
        this.totalRecords = res.totalRecords;
        this.pageSize = res.pageSize;
        this.pageNo = res.currentPageNumber;
        console.log('Sales Report:', this.reportList);
        this.totalRecords = res.totalRecords;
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
        this.totalsourceAITAmount = 0;
        this.totalProfit = 0;
        this.reportList.forEach((item) => {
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
          this.totalsourceAITAmount += item.sourceAITAmount;
        });
      },
    );

    this.pageNoChanged = false;
    this.searchValueChanged = false;
  }

  // getReportTotal() {
  //   this.commonService.postData(environment.salesreportTotal, this.reportForm.value).subscribe(
  //     (res: any) => {
  //       console.log('test', res);
  //       this.salesreportsTotal = res.data;
  //       // console.log(this.salesreportsTotal);
  //     },
  //   );
  // }

  pageChangeEvent(pageNo: number) {
    this.reportForm.patchValue({
      pageNo
    });
    this.pageNoChanged = true;
    this.getReports();
  }

  fileDownloadExcel = (fileName) => {
    const obj = {
      agentId: this.reportForm.controls.agentId.value ?? 0,
      fromDate: this.reportForm.controls.fromDate.value,
      toDate: this.reportForm.controls.toDate.value,
      pnr: this.reportForm.controls.pnr.value,
    };
    console.log('fromdate :', obj.fromDate);
    console.log('todate :', obj.toDate);

    this.commonService.fileDownload(environment.excelExportSalesreportallList + `?type=${fileName}&agentId=${obj.agentId}&fromDate=${obj.fromDate}&toDate=${obj.toDate}`).subscribe((event: any) => {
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

  exportSearch(event) {

    if (event === undefined) {
      return false
    }
    console.log('Event value ', event);
    this.fileDownloadExcel(event);
  }

  private downloadFile = (data: HttpResponse<Blob>) => {
    const downloadedFile = new Blob([data.body], {type: data.body.type});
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
    this.reportForm.patchValue({
      fromDate: this.datePipe.transform(new Date().setDate(new Date().getDate() - Number(day)), 'yyyy-MM-dd'),
      toDate: this.datePipe.transform(new Date(), 'yyyy-MM-dd')
    });
    this.getReports();
  }

  getalldata() {
    this.getReports();
  }

  getAgentName() {
    return this.agentList.find(x => x.id === this.oldAgentId)?.name;
  }

  searchCollapse() {
    this.isCollapsed = !this.isCollapsed;
    this.onResize();
  }

  ngOnDestroy(): void {
    // localStorage.removeItem('searchValue');
  }
}
