import { DatePipe } from '@angular/common';
import { HttpEventType, HttpResponse } from '@angular/common/http';
import { Component, HostListener, OnInit } from '@angular/core';
import { FormBuilder, FormGroup } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { CommonService } from 'src/app/shared/service/common.service';
import { NotificationService } from 'src/app/shared/service/notification.service';
import { environment } from 'src/environments/environment';
import { ClientSettings } from 'src/settings/clientSettings';
import { DataValidationService } from 'src/app/shared/service/data-validation.service';


@Component({
  selector: 'app-flight-type-wise-ticket-details',
  templateUrl: './flight-type-wise-ticket-details.component.html',
  styleUrls: ['./flight-type-wise-ticket-details.component.scss']
})
export class FlightTypeWiseTicketDetailsComponent implements OnInit {
  @HostListener('document:keydown.enter')
  onDocumentKeydownEnter() {
    this.boundMethods();
  }
  client: ClientSettings = new ClientSettings();
  clientInfo: any;

  public reportForm: FormGroup;
  public reportList = [];
  public totalBasePriceBuying = 0;
  public totalTaxBuying = 0;
  public totalPriceBuying = 0;
  public totalBasePriceSelling = 0;
  public totalTaxSelling = 0;
  public totalPriceSelling = 0;
  public totalProfit = 0;
  public urlStatus = '';
  public toDate = '';
  pageNo = 1;
  pageSize = 30;
  totalRecords: number;
  isCollapsed = false;
  public reportDetailsList = [];
  flightType = '';
  public fromDate = '';
  pageSizeList = [];
  searchValueChanged = false;
  pageNoChanged = false;
  flightTypeWiseTicketDetailsTotal = null;
  grandTotalApiCallFlag = true;
  exportTypeList = [];

  constructor(private modalService: NgbModal,
    private datePipe: DatePipe,
    private formBuilder: FormBuilder,
    private router: Router,
    private dateValidation: DataValidationService,
    private route: ActivatedRoute,
    private commonService: CommonService,
    private notifyService: NotificationService) {
    this.createForm();
    this.clientInfo = this.client.getClientInfo();
  }

  createForm() {
    this.reportForm = this.formBuilder.group({
      fromDate: [''],
      toDate: [''],
      flightType: [''],
      pageSize: [30],
      pageNo: [1]
    });
  }

  ngOnInit(): void {
    const rowData = JSON.parse(localStorage.getItem('rowData'));
    this.exportTypeList = this.commonService.GetExportType();
    console.log('rowData: ', rowData);
    this.pageSizeList = this.commonService.GetItemPerPage();
    this.reportForm.patchValue({
      fromDate: rowData.fromDate,
      toDate: rowData.toDate,
      flightType: rowData.flightType
    });
    this.flightType = rowData.flightType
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
    this.reportForm.controls['pageSize'].setValue(30);
    this.reportForm.controls['flightType'].setValue(this.flightType);
  }

  search() {
    this.getReport();
  }

  getReport() {
    const fromDate = this.reportForm.get('fromDate').value;
    const toDate = this.reportForm.get('toDate').value;

    const dateDiff = this.dateValidation.DateDifference(fromDate, toDate)

    if(!dateDiff){
      this.dateValidation.InvalidDateError();
      return false;
    }

    this.fromDate = fromDate;
    this.toDate = toDate;
    this.flightType = this.reportForm.get('flightType').value;
    const pageNoToSend = this.searchValueChanged && !this.pageNoChanged ? 1 : this.reportForm.get('pageNo').value ?? 1;
    const pageSizeToSend = this.searchValueChanged ? this.reportForm.get('pageSize').value ?? 30 : this.pageSize;
    this.reportForm.patchValue({
      pageNo: pageNoToSend
    });
    console.log(this.reportForm.value);
    this.commonService.postData(environment.flightTypeWiseTicketDetails + `?pageNumber=${pageNoToSend}&pageSize=${pageSizeToSend}`,
      this.reportForm.value).subscribe(
        (res: any) => {
          console.log(res.data);
          this.reportList = res.data.data;
          this.flightTypeWiseTicketDetailsTotal = res.data.grandTotal;
          this.totalRecords = res.data.totalRecords;
          this.pageSize = res.data.pageSize;
          this.pageNo = res.data.currentPageNumber;
          console.log(this.reportList);
          this.totalBasePriceBuying = 0;
          this.totalTaxBuying = 0;
          this.totalPriceBuying = 0;
          this.totalBasePriceSelling = 0;
          this.totalTaxSelling = 0;
          this.totalPriceSelling = 0;
          this.totalProfit = 0;
          this.reportList.forEach((item) => {
            this.totalBasePriceBuying += item.basePriceBuying;
            this.totalTaxBuying += item.taxesBuying;
            this.totalPriceBuying += item.totalPriceBuying;
            this.totalBasePriceSelling += item.basePriceSelling;
            this.totalTaxSelling += item.taxesSelling;
            this.totalPriceSelling += item.totalPriceSelling;
            this.totalProfit += item.profit;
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
    this.router.navigate(['/reports/zonewise-ticket/summery']);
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
      this.commonService.getData(environment.salesreportPaxwise + '/' + data.bookingId).subscribe(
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

  exportSearch(event) {
    if (event === undefined) { return false }
    console.log('Event value ', event);
    this.fileDownloadExcel(event);
  }
  fileDownloadExcel = (fileName) => {
    const obj = {
      fromDate: this.reportForm.controls.fromDate.value,
      toDate: this.reportForm.controls.toDate.value,
    };
    this.commonService.fileDownload(environment.flightTypeWiseTicketDetailsExcel + `?type=${fileName}&fromDate=${obj.fromDate}&toDate=${obj.toDate}&flightType=${this.flightType}`).subscribe((event:any) => {
      console.log(event)
      if (event != undefined && event.type === HttpEventType.UploadProgress) {
        console.log("download in progress");
      }
      else if (event != undefined && event.type === HttpEventType.Response) {
        if (event.body.type === 'application/json') {
          this.notifyService.showWarning('We could not find any data to build ' + fileName + '  File', 'No Data Found!!');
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
    a.download = 'Flight type wise ticket details ' + this.datePipe.transform(new Date(), 'yyyy-MM-dd hh:mm:ss');
    a.href = URL.createObjectURL(downloadedFile);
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
    if (tempFromDate != this.reportForm.controls.fromDate.value || tempToDate != this.reportForm.controls.toDate.value) {
      this.reportForm.patchValue({
        fromDate: this.datePipe.transform(new Date().setDate(new Date().getDate() - Number(day)), 'yyyy-MM-dd'),
        toDate: this.datePipe.transform(new Date(), 'yyyy-MM-dd')
      });
    }
    this.reportForm.controls.pageNo.setValue(1);
    this.boundMethods();
  }

  boundMethods() {
    this.getReport();
  }
}
