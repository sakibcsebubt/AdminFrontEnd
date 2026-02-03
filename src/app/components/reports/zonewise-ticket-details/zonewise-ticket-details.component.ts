import {DatePipe} from '@angular/common';
import {HttpEventType, HttpResponse} from '@angular/common/http';
import {Component, HostListener, OnInit} from '@angular/core';
import {FormBuilder, FormGroup} from '@angular/forms';
import {ActivatedRoute, Router} from '@angular/router';
import {NgbModal} from '@ng-bootstrap/ng-bootstrap';
import {CommonService} from 'src/app/shared/service/common.service';
import {NotificationService} from 'src/app/shared/service/notification.service';
import {environment} from 'src/environments/environment';
import {ClientSettings} from 'src/settings/clientSettings';
import { DataValidationService } from 'src/app/shared/service/data-validation.service';

@Component({
  selector: 'app-zonewise-ticket-details',
  templateUrl: './zonewise-ticket-details.component.html',
  styleUrls: ['./zonewise-ticket-details.component.scss']
})

export class ZonewiseTicketDetailsComponent implements OnInit {

  @HostListener('document:keydown.enter')
  onDocumentKeydownEnter() {
    this.boundMethods();
  }

  client: ClientSettings = new ClientSettings();
  clientInfo: any;
  public reportForm: FormGroup;
  public reportList = [];
  public zoneList = [];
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
  public toDate = '';
  public fromDate = '';
  totalRecords: number;
  isCollapsed = false;
  public reportDetailsList = [];
  currentZone: any;
  agentList = [];
  currentAgent: any;
  zoneId: number;
  pageSizeList = [];
  searchValueChanged = false;
  pageNoChanged = false;
  agentId: number;
  grandTotalApiCallFlag = true;
  exportTypeList = [];

  constructor(
              private datePipe: DatePipe,
              private formBuilder: FormBuilder,
              private router: Router,
              private route: ActivatedRoute,
              private dateValidation: DataValidationService,
              private commonService: CommonService,
              private notifyService: NotificationService) {
    this.createForm();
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
  }

  createForm() {
    this.reportForm = this.formBuilder.group({
      zoneId: [null],
      fromDate: [''],
      toDate: [''],
      agentId: [null],
      pageSize: [30],
      pageNo: [1]
    });
  }

  ngOnInit(): void {
    this.clientInfo = this.client.getClientInfo();
    this.exportTypeList = this.commonService.GetExportType();
    const rowData = JSON.parse(localStorage.getItem('rowData'));
    // console.log('rowData: ', rowData);
    this.reportForm.patchValue({
      zoneId: rowData.zoneId,
      fromDate: rowData.fromDate,
      toDate: rowData.toDate,
      agentId: rowData.agentId
    });
    this.pageSizeList = this.commonService.GetItemPerPage();
    this.getZoneList();
    this.getAgentList();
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
    this.reportForm.controls.pageSize.setValue(30);
  }

  getZoneList() {
    this.commonService.getData(environment.zoneDropdownList).subscribe(
      (res: any) => {
        this.zoneList = res;
        this.currentZone = this.zoneList.find(x => x.id === this.reportForm.get('zoneId').value);
        console.log(this.zoneList);
        console.log(this.currentZone);
      },
    );
  }

  search() {
    this.getReport();
    this.getReportTotal();
  }

  getReportTotal() {
    this.commonService.postData(environment.airlinesdetailssalesreportTotal, this.reportForm.value).subscribe(
      (res: any) => {
        console.log('test', res);
        this.salesreportsTotal = res.data;
        console.log('total AI Details :', this.salesreportsTotal);
      },
    );
  }

  getReport() {
    const fromDate = this.reportForm.get('fromDate').value
    const toDate =  this.reportForm.get('toDate').value
    const zoneId = this.reportForm.get('zoneId').value;

    const dateDiff = this.dateValidation.DateDifference(fromDate, toDate)

    if (
      !zoneId && !dateDiff
    ) {
      this.dateValidation.InvalidDateError();
      return false;
    }

    this.fromDate = fromDate;
    this.toDate = toDate;
    this.agentId = this.reportForm.get('agentId').value;
    this.zoneId = zoneId;

    if (this.zoneList.length > 0) {
      this.currentZone = this.zoneList.find(x => x.id === this.reportForm.get('zoneId').value);
    }
    if (this.agentList.length > 0) {
      this.currentAgent = this.agentList.find(x => x.id === this.reportForm.get('agentId').value);
    }
    const pageNoToSend = this.searchValueChanged && !this.pageNoChanged ? 1 : this.reportForm.get('pageNo').value ?? 1;
    const pageSizeToSend = this.searchValueChanged ? this.reportForm.get('pageSize').value ?? 30 : this.pageSize;
    this.reportForm.patchValue({
      pageNo: pageNoToSend
    });
    console.log(this.reportForm.value);
    this.commonService.postData(environment.zonewiseTicketDetails + `?pageNumber=${pageNoToSend}&pageSize=${pageSizeToSend}`,
      this.reportForm.value).subscribe(
      (res: any) => {
        console.log('Zone Details :', res.zoneWiseTicketDetails);
        this.reportList = res.zoneWiseTicketDetails.data;
        this.salesreportsTotal = res.zoneWiseTicketDetails.grandTotal;
        this.totalRecords = res.zoneWiseTicketDetails.totalRecords;
        this.pageSize = res.zoneWiseTicketDetails.pageSize;
        this.pageNo = res.zoneWiseTicketDetails.currentPageNumber;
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
        });
      },
    );
    this.pageNoChanged = false;
    this.searchValueChanged = false;
  }

  pageChangeEvent(pageNo: number) {
    this.reportForm.controls.pageNo.setValue(pageNo);
    this.pageNoChanged = true;
    this.getReport();
  }

  loadRowClick(data) {
    console.log(data);
    this.reportList.forEach((item) => {
      if (data.bookingId !== item.bookingId) {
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
      case 1:
        window.open('/reports/agentinfo/' + data.bookingId, '_blank');
        break;
      case 3:
        if (data.bookingId) {
          window.open('/reports/ticketdetails/' + data.bookingId, '_blank');
        } else {
          window.open('/reports/ticketdetails/' + data.uniqueTransID + '/Confirmed', '_blank');
        }
        break;
    }
  }

  getAgentList() {
    this.commonService.getData(environment.agentinfoDrpodownList).subscribe(
      (res: any) => {
        this.agentList = res;
        this.currentAgent = this.agentList.find(x => x.id === this.reportForm.get('agentId').value);
        console.log(this.agentList);
        console.log(this.currentAgent);
      },
    );
  }

  exportSearch(event) {
    if (event === undefined) {
      return false
    }
    console.log('Event value ', event);
    this.fileDownloadExcel(event);
  }

  fileDownloadExcel = (fileName) => {
    const fromDate = this.reportForm.controls.fromDate.value;
    const toDate = this.reportForm.controls.toDate.value;
    const agentId = this.reportForm.get('agentId').value ?? 0;
    const zoneId = this.reportForm.get('zoneId').value ?? 0;

    this.commonService.fileDownload(environment.zonewiseTicketDetailsExcel + `?type=${fileName}&fromDate=${fromDate}&toDate=${toDate}&zoneId=${zoneId}&agentId=${agentId}`).subscribe((event:any) => {
      console.log(event);
      if (event !== undefined && event.type === HttpEventType.UploadProgress) {
        console.log('download in progress');
      } else if (event !== undefined && event.type === HttpEventType.Response) {
        if (event.body.type === 'application/json') {
          this.notifyService.showWarning('We could not find any data to build ' + fileName + '  File', 'No Data Found!!');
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
    a.download = 'Zonewise Ticket Details Report ' + this.datePipe.transform(new Date(), 'yyyy-MM-dd hh:mm');
    a.target = '_blank';
    a.click();
    document.body.removeChild(a);
  }

  searchCollapse() {
    this.isCollapsed = !this.isCollapsed;
    this.onResize();
  }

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

  setDate(day) {
    const tempFromDate = this.datePipe.transform(new Date().setDate(new Date().getDate() - Number(day)), 'yyyy-MM-dd');
    const tempToDate = this.datePipe.transform(new Date(), 'yyyy-MM-dd');
    if (tempFromDate !== this.reportForm.controls.fromDate.value || tempToDate != this.reportForm.controls.toDate.value) {
      this.reportForm.patchValue({
        fromDate: this.datePipe.transform(new Date().setDate(new Date().getDate() - Number(day)), 'yyyy-MM-dd'),
        toDate: this.datePipe.transform(new Date(), 'yyyy-MM-dd')
      });
    }
    this.reportForm.controls.pageNo.setValue(1);
    this.boundMethods();
  }

  boundMethods() {
    this.reportForm.controls.pageNo.setValue(1);
    this.getReport();
  }
}
