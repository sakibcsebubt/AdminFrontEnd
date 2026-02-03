import {DatePipe} from '@angular/common';
import {HttpEventType, HttpResponse} from '@angular/common/http';
import {Component, HostListener, OnInit} from '@angular/core';
import {FormBuilder, FormGroup} from '@angular/forms';
import {ActivatedRoute, Router} from '@angular/router';
import {NgbModal} from '@ng-bootstrap/ng-bootstrap';
import {CommonService} from 'src/app/shared/service/common.service';
import {NotificationService} from 'src/app/shared/service/notification.service';
import {environment} from 'src/environments/environment';
import { DataValidationService } from 'src/app/shared/service/data-validation.service';

@Component({
  selector: 'app-zonewise-ticket',
  templateUrl: './zonewise-ticket.component.html',
  styleUrls: ['./zonewise-ticket.component.scss'],
})
export class ZonewiseTicketComponent implements OnInit {
  @HostListener('document:keydown.enter')
  onDocumentKeydownEnter() {
    this.BoundMethods();
  }

  public reportForm: FormGroup;
  public reportList = [];
  public isCollapsed = false;
  public fromDate = '';
  public toDate = '';
  pageNo = 1;
  pageSize = 30;
  totalRecords: number;
  agentList = [];
  currentAgent: any;
  agentId = null;
  pageSizeList = [];
  searchValueChanged = false;
  pageNoChanged = false;
  public totalTickets = 0;
  public openingBalance = 0;
  public totalPriceBuying = 0;
  public salesduringPeriod = 0;
  public grosssalesduringPeriod = 0;
  public closingbalance = 0;
  zoneWiseTicketTotal;
  grandTotalApiCallFlag = true;
  exportTypeList = [];
  zoneList=[];

  constructor(
    private modalService: NgbModal,
    private datePipe: DatePipe,
    private formBuilder: FormBuilder,
    private router: Router,
    private route: ActivatedRoute,
    private dateValidation: DataValidationService,
    private commonService: CommonService,
    private notifyService: NotificationService
  ) {
    this.createForm();
  }

  createForm() {
    this.reportForm = this.formBuilder.group({
      fromDate: [''],
      toDate: [''],
      agentId: [null],
      pageSize: [30],
      pageNo: [1],
      zoneId:[null]
    });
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
      this.BoundMethods();
    } else {
      this.SetDate(0);
    }
    this.getAgentList();
    this.getZoneList();
    this.pageSizeList = this.commonService.GetItemPerPage();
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

  getReport() {
    const fromDate = this.reportForm.get('fromDate').value;
    const toDate =  this.reportForm.get('toDate').value;
    const zoneId= this.reportForm.controls.zoneId.value??0;
    const dateDiff = this.dateValidation.DateDifference(fromDate, toDate);

    if (
      !dateDiff
    ) {
      this.dateValidation.InvalidDateError();
      return false;
    }

    this.fromDate = fromDate;
    this.toDate = toDate;
    this.agentId = this.reportForm.get('agentId').value;
    const pageNoToSend =
      this.searchValueChanged && !this.pageNoChanged
        ? 1
        : this.reportForm.get('pageNo').value ?? 1;
    const pageSizeToSend = this.searchValueChanged
      ? this.reportForm.get('pageSize').value ?? 30
      : this.pageSize;
    this.reportForm.patchValue({
      pageNo: pageNoToSend,
    });
    console.log('this.reportForm.value: ', this.reportForm.value);
    this.currentAgent = this.agentList.find(
      (x) => x.id === this.reportForm.get('agentId').value
    );
    console.log(this.reportForm.value);
    this.commonService
      .postData(
        environment.zonewiseTicketCount +
        `?pageNumber=${pageNoToSend}&pageSize=${pageSizeToSend}`,
        this.reportForm.value
      )
      .subscribe(
        (res: any) => {
          console.log('zonewise ', res);
          this.reportList = res.zoneWiseTicketCount.data;
          this.zoneWiseTicketTotal = res.zoneWiseTicketCount.grandTotal;
          this.totalRecords = res.zoneWiseTicketCount.totalRecords;
          this.pageSize = res.zoneWiseTicketCount.pageSize;
          this.pageNo = res.zoneWiseTicketCount.currentPageNumber;
          this.totalTickets = 0;
          this.openingBalance = 0;
          this.totalPriceBuying = 0;
          this.salesduringPeriod = 0;
          this.grosssalesduringPeriod = 0;
          this.closingbalance = 0;
          this.reportList.forEach((item) => {
            this.totalTickets += item.ticketCount;
            this.openingBalance += item.salesBeforePeriod;
            this.salesduringPeriod += item.totalSellingPrice;
            this.totalPriceBuying += item.totalBuyingPrice;
            this.grosssalesduringPeriod += item.grossSalesDuringPeriod;
            this.closingbalance += item.totalSales;
          });
        });
    this.pageNoChanged = false;
    this.searchValueChanged = false;
  }

  pageChangeEvent(pageNo: number) {
    this.reportForm.patchValue({
      pageNo,
    });
    this.pageNoChanged = true;
    this.getReport();
  }

  clearForm() {
    this.reportForm.reset();
    this.reportForm.controls.pageSize.setValue(30);
  }

  showDetails(data) {
    console.log('showDetails-data', data);
    const obj: any = {
      zoneId: data.zoneId === 0 ? null : data.zoneId,
      fromDate: this.reportForm.get('fromDate').value,
      toDate: this.reportForm.get('toDate').value,
      agentId: this.agentId,
    };
    console.log(obj);
    localStorage.setItem('rowData', JSON.stringify(obj));
    this.router.navigate(['/reports/zonewise-ticket/details']);
  }

  getAgentList() {
    this.commonService
      .getData(environment.agentinfoDrpodownList)
      .subscribe((res: any) => {
        this.agentList = res;
        this.currentAgent = this.agentList.find(
          (x) => x.id === this.reportForm.get('agentId').value
        );
        console.log(this.agentList);
      });
  }

  exportSearch(event) {
    if (event === undefined) {
      return false
    }
    console.log('Event value ', event);
    this.fileDownloadExcel(event);
  }

  fileDownloadExcel = (fileName) => {
    this.fromDate = this.reportForm.controls.fromDate.value;
    this.toDate = this.reportForm.controls.toDate.value;
    const agentId = this.reportForm.controls.agentId.value ?? 0;
    const zoneId = this.reportForm.controls.zoneId.value??null;
    // let status = this.reportForm.controls.topupTypeId.value ?? 0;
    let url=environment.excelZonewiseTicket +
    `?type=${fileName}&agentId=${agentId}&fromDate=${this.fromDate}&toDate=${this.toDate}`;
    if(zoneId!=null && zoneId!=undefined)
      {
        url+=`&zoneId=${zoneId}`;
      }
    this.commonService
      .fileDownload(
        url
      )
      .subscribe((event:any) => {
        console.log(event);
        if (
          event !== undefined &&
          event.type === HttpEventType.UploadProgress
        ) {
          console.log('download in progress');
        } else if (
          event !== undefined &&
          event.type === HttpEventType.Response
        ) {
          if (event.body.type === 'application/json') {
            this.notifyService.showWarning('We could not find any data to build ' + fileName + '  File', 'No Data Found!!');
          } else {
            this.downloadFile(event);
          }
        }
      });
  };

  private downloadFile = (data: HttpResponse<Blob>) => {
    const downloadedFile = new Blob([data.body], {type: data.body.type});
    const a = document.createElement('a');
    a.setAttribute('style', 'display:none;');
    document.body.appendChild(a);
    a.href = URL.createObjectURL(downloadedFile);
    a.download =
      'Zonewise Ticket Report ' +
      this.datePipe.transform(new Date(), 'yyyy-MM-dd hh:mm');
    a.target = '_blank';
    a.click();
    document.body.removeChild(a);
  }

  SetDate(day) {
    this.reportForm.patchValue({
      fromDate: this.datePipe.transform(
        new Date().setDate(new Date().getDate() - Number(day)),
        'yyyy-MM-dd'
      ),
      toDate: this.datePipe.transform(new Date(), 'yyyy-MM-dd'),
    });
    this.BoundMethods();
  }

  getAgentName() {
    return this.agentList.find((x) => x.id === this.agentId)?.name;
  }

  searchCollapse() {
    this.isCollapsed = !this.isCollapsed;
    this.onResize();
  }

  @HostListener('window:resize', ['$event'])
  onResize() {
    setTimeout(() => {
      const style = window.getComputedStyle(
        document.getElementById('main-page-body')
      );
      const searchElement = document.getElementById('search');
      const targetDiv = document.getElementById('auto-height');
      if (targetDiv) {
        targetDiv.style.maxHeight = searchElement
          ? `calc(100vh - ${style.marginTop} - ${searchElement.clientHeight}px - 80px)`
          : `calc(100vh - ${style.marginTop} - 80px`;
      }
    }, 0.5);
  }

  BoundMethods() {
    this.getReport();
  }

  isEmpty(element: any) {
    try {
      return element.length <= 0;
    } catch (ex) {
      return true;
    }
  }
  getZoneList() {
    this.commonService
      .getData(environment.getZoneList)
      .subscribe((res: any) => {
        if (res) {
          this.zoneList = res;
          this.zoneList.push({ id: -1, name: 'No Zone' });
        }
      });
  }

}
