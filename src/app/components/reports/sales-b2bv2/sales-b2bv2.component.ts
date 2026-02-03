import { DatePipe } from '@angular/common';
import { HttpEventType, HttpResponse } from '@angular/common/http';
import {
  Component,
  HostListener,
  OnDestroy,
  OnInit,
  ViewChild,
} from '@angular/core';
import { FormBuilder, FormGroup } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { NgSelectComponent } from '@ng-select/ng-select';
import { CommonService } from 'src/app/shared/service/common.service';
import { NotificationService } from 'src/app/shared/service/notification.service';
import { environment } from 'src/environments/environment';
import { ClientSettings } from 'src/settings/clientSettings';
import { Subscription } from 'rxjs';
import { DataValidationService } from 'src/app/shared/service/data-validation.service';

@Component({
  selector: 'app-sales-b2bv2',
  templateUrl: './sales-b2bv2.component.html',
  styleUrls: ['./sales-b2bv2.component.scss'],
})
export class SalesB2bv2Component implements OnInit, OnDestroy {
  paramsSubscription: Subscription;

  @HostListener('document:keydown.enter')
  onDocumentKeydownEnter() {
    this.getReports(this.isPageLoading);
  }

  @ViewChild('pageSizeSelect') pageSizeSelect: NgSelectComponent;
  client: ClientSettings = new ClientSettings();
  clientInfo: any;

  public reportForm: FormGroup;
  public userList = [];
  public agentList = [];
  public airportList = [];
  public airlineList = [];
  public reportList = [];
  public statusList = [];
  public dateTypeList = [
    { id: 0, name: 'Booking Date' },
    { id: 1, name: 'Ticket Issue Date' },
  ];
  public bookingTypeList = [
    { id: 'Online', name: 'Online' },
    { id: 'Ticket Invoice', name: 'Ticket Invoice' },
    { id: 'Manual', name: 'Manual' },
    { id: 'Import', name: 'Import' },
  ];
  public status = '';
  public reportDetailsList = [];
  public fromDate = '';
  public toDate = '';
  public totalBaseFare: number = 0;
  public totalTax1: number = 0;
  public totalAIT: number = 0;
  public totalNetFAre: number = 0;
  public totalGrossFare: number = 0;
  public totalSupAirlineTktCom: number = 0;
  public totalAirlineCom: number = 0;
  public totalReceivedAmount: number = 0;
  public totalSupplierComm: number = 0;
  public totalSupplierPayble: number = 0;
  public totalMarkup: number = 0;
  public totalTicketCount: number = 0;
  public totalDiscount: number = 0;
  public totalRabate: number = 0;
  public totalSegmentCount: number = 0;
  currentdate = new Date();
  oldFromDate = '';
  oldToDate = '';
  oldAgentId = null;
  pageSizeList = [];
  pageNo: number = 1;
  public pageSize = 30;
  totalRecords: number;
  isPageLoading: boolean = true;
  isCollapsed: boolean = false;
  searchValueChanged = false;
  pageNoChanged = false;
  gTotal: any;
  exportTypeList = [];
  airlineInitial = '';
  bookingId = '';
  supplierPNR = '';
  zoneList = [];

  public allColumnsVisible = true;

  public tableColumns = [
    {
      headerName: 'Agent Name',
      isVisible: true,
      include: true,
    },
    {
      headerName: 'Booking Type',
      isVisible: true,
    },
    {
      headerName: 'Booking Ref',
      isVisible: true,
    },
    {
      headerName: 'Region',
      isVisible: true,
    },
    {
      headerName: 'Zone',
      isVisible: true,
    },
    {
      headerName: 'Lead Pax',
      isVisible: true,
    },
    {
      headerName: 'Pax Type',
      isVisible: true,
    },
    {
      headerName: 'Booked Date',
      isVisible: true,
    },
    {
      headerName: 'Issue Date',
      isVisible: true,
    },
    {
      headerName: 'Departure Date',
      isVisible: true,
    },
    {
      headerName: 'Return Date',
      isVisible: true,
    },
    {
      headerName: 'Ticket Count',
      isVisible: true,
    },
    {
      headerName: 'Route',
      isVisible: true,
    },
    {
      headerName: 'Route Type',
      isVisible: true,
    },
    {
      headerName: 'Segment Count',
      isVisible: true,
    },
    {
      headerName: 'In Route Stop',
      isVisible: true,
    },
    {
      headerName: 'Supplier',
      isVisible: true,
    },
    {
      headerName: 'Carrier',
      isVisible: true,
    },
    {
      headerName: 'Airline PNR',
      isVisible: true,
    },
    {
      headerName: 'Supplier PNR',
      isVisible: true,
    },
    {
      headerName: 'Ticket Number',
      isVisible: true,
    },
    {
      headerName: 'Cabin Class',
      isVisible: true,
    },
    {
      headerName: 'RBD',
      isVisible: true,
    },
    {
      headerName: 'Ticket Status',
      isVisible: true,
    },
    {
      headerName: 'Sector',
      isVisible: true,
    },
    {
      headerName: 'Currency',
      isVisible: true,
    },
    {
      headerName: 'Issued Amount',
      isVisible: true,
    },
    {
      headerName: 'Rate of Exchange',
      isVisible: true,
    },
    {
      headerName: 'Base Currency',
      isVisible: true,
    },
    {
      headerName: 'Base Fare',
      isVisible: true,
    },
    {
      headerName: 'TAX',
      isVisible: true,
    },
    {
      headerName: 'AIT',
      isVisible: true,
    },
    {
      headerName: 'Gross Fare',
      isVisible: true,
    },
    {
      headerName: 'Discount (%)',
      isVisible: true,
    },
    {
      headerName: 'Discount',
      isVisible: true,
    },
    {
      headerName: 'Received Amount',
      isVisible: true,
    },
    {
      headerName: 'Payment Gateway',
      isVisible: true,
    },
    {
      headerName: 'Supplier Commission (%)',
      isVisible: true,
    },
    {
      headerName: 'Supplier Commission',
      isVisible: true,
    },
    {
      headerName: 'Supplier Payable Amount',
      isVisible: true,
    },
    {
      headerName: 'Markup',
      isVisible: true,
    },
    {
      headerName: 'Service Charge',
      isVisible: true,
    },
    {
      headerName: 'Rebate',
      isVisible: true,
    },
    {
      headerName: 'Flown Revenue',
      isVisible: true,
    },
    {
      headerName: 'Flown Segment',
      isVisible: true,
    },
    {
      headerName: 'Gross Revenue',
      isVisible: true,
    },
    {
      headerName: 'Bank Charge (%)',
      isVisible: true,
    },
    {
      headerName: 'Bank Charge',
      isVisible: true,
    },
    {
      headerName: 'Subsidy',
      isVisible: true,
    },
    {
      headerName: 'Net Revenue',
      isVisible: true,
    },
    {
      headerName: 'SSR Message',
      isVisible: true,
    },
  ];

  public ngxSelectConfig = {
    displayKey: 'headerName', // if objects array passed which key to be displayed defaults to description
    search: true,
    placeholder: "Select Columns to Filter Out",
    height: '250px'
    // selectAllLabel: 'Select all', // label that is displayed in multiple selection for select all
    // enableSelectAll: true, // enable select all option to select all available items, default is false0
  };

  public totalVisibleColumns = 0;

  // Has no purpose other than resetting the dropdown by emptying it.
  public columFilterDropdownModel: any;

  constructor(
    private modalService: NgbModal,
    private dateValidation: DataValidationService,
    private datePipe: DatePipe,
    private formBuilder: FormBuilder,
    private router: Router,
    private route: ActivatedRoute,
    private commonSevice: CommonService,
    private notifyService: NotificationService
  ) {
    this.createForm();
    this.clientInfo = this.client.getClientInfo();
    this.paramsSubscription = this.route.params.subscribe(() => {
      this.status = this.route.snapshot.params['data'];
      this.reportForm.reset();
      let currentdate = new Date();
      let previousdate = new Date();
      this.fromDate = this.datePipe.transform(
        previousdate.setDate(previousdate.getDate() - 0),
        'yyyy-MM-dd'
      );
      this.toDate = this.datePipe.transform(currentdate, 'yyyy-MM-dd');
      this.reportForm.controls.fromDate.setValue(this.fromDate);
      this.reportForm.controls.toDate.setValue(this.toDate);
      this.reportForm.controls.status.setValue(this.status);
      this.reportForm.controls.dateType.setValue(0);
      this.getReports(this.isPageLoading);
    });
  }

  createForm() {
    this.reportForm = this.formBuilder.group({
      agentId: [null],
      dateType: [0],
      bookingType: [null],
      status: [''],
      fromDate: [''],
      toDate: [''],
      isPageLoading: [true],
      pageSize: [30],
      pageNo: [1],
      airlineCode: [''],
      uniqueTransID: [''],
      pnr: [''],
      zoneId: [null],
    });
  }

  ngOnInit(): void {
    console.log('Form Value', this.reportForm.value);
    this.reportForm.controls.dateType.setValue(0);
    this.clientInfo = this.client.getClientInfo();
    this.exportTypeList = this.commonSevice.GetExportType();
    this.SetDate(0);
    this.pageSizeList = this.commonSevice.GetItemPerPage();
    this.getReports(this.isPageLoading);
    this.reportForm.valueChanges.subscribe(() => {
      this.searchValueChanged = true;
    });
    this.onResize();
    this.reportForm.controls.pageSize.setValue(30);
    this.statusList = [
      { id: '', name: 'All' },
      { id: 'Hold', name: 'Hold' },
      { id: 'Pending', name: 'Pending' },
      { id: 'Booked', name: 'Booked' },
      { id: 'Failed', name: 'Failed' },
      { id: 'Cancelled', name: 'Cancelled' },
      { id: 'Issued', name: 'Issued' },
      { id: 'Ordered', name: 'Ticket Ordered' },
    ];

    this.getAgentList();
    this.getAirlineList();
    this.search(this.isPageLoading);
    this.getZoneList();

    if(this.status != 'B2B' && this.status != 'API') {
      this.tableColumns[0].include = false;
    }

    this.calculateTotalVisibleColumns();
  }

  getUserList() {
    this.commonSevice.getData(environment.userList).subscribe((res: any) => {
      this.userList = res;
      console.log('User list ', this.userList);
    });
  }

  getAgentList() {
    this.commonSevice
      .getData(environment.agentinfoDrpodownList)
      .subscribe((res: any) => {
        this.agentList = res;
      });
  }

  getAirlineList() {
    this.commonSevice
      .getData(environment.airlineListDropdown)
      .subscribe((res: any) => {
        this.airlineList = res;
      });
  }

  clearForm() {
    this.reportForm.controls.agentId.setValue(null);
    this.reportForm.controls.dateType.setValue(null);
    this.reportForm.controls.fromDate.setValue(null);
    this.reportForm.controls.toDate.setValue(null);
    this.reportForm.controls.pageSize.setValue(30);
    this.reportForm.controls.airlineCode.setValue(null);
    this.reportForm.controls.uniqueTransID.setValue(null);
    this.reportForm.controls.pnr.setValue(null);
    this.reportForm.controls.zoneId.setValue(null);
    this.reportForm.controls.bookingType.setValue(null);
  }

  search(val) {
    this.reportForm.controls.isPageLoading.setValue(val);
    this.getReports(this.isPageLoading);
  }

  customEvent(e, flag, data) {
    switch (flag) {
      case 3:
        window.open(
          '/reports/ticketdetails/' + data.uniqueTransID + '/Confirmed',
          '_blank'
        );
        break;
    }
  }

  getReports(isPageLoading) {
    const pageNoToSend =
      this.searchValueChanged && !this.pageNoChanged
        ? 1
        : this.reportForm.get('pageNo').value ?? 1;
    const pageSizeToSend = this.searchValueChanged
      ? this.reportForm.get('pageSize').value ?? 30
      : this.pageSize;
    this.reportForm.patchValue({
      pageNo: pageNoToSend,
      pageSize: pageSizeToSend,
    });

    const fromDate = this.reportForm.get('fromDate').value;
    const toDate = this.reportForm.get('toDate').value;
    const agentId = this.reportForm.get('agentId').value;
    const pnr = this.reportForm.get('pnr').value;
    const bookingId = this.reportForm.get('uniqueTransID').value;
    const airlineCode = this.reportForm.get('airlineCode').value;

    const dateDiff = this.dateValidation.DateDifference(fromDate, toDate);

    if (!agentId && !pnr && !bookingId && !airlineCode && !dateDiff) {
      this.dateValidation.InvalidDateError();
      return false;
    }

    this.oldFromDate = fromDate;
    this.oldToDate = toDate;
    this.oldAgentId = agentId;
    this.airlineInitial = airlineCode;
    this.bookingId = bookingId;
    this.supplierPNR = pnr;

    console.log(this.reportForm.value);
    this.commonSevice
      .postData(
        environment.salesreportListb2bV2 +
          `?isPageLoading=${isPageLoading}&pageNumber=${pageNoToSend}&pageSize=${pageSizeToSend}`,
        this.reportForm.value
      )
      .subscribe((res: any) => {
        console.log('Result:', res);
        this.reportList = res.data;
        this.totalRecords = res.totalRecords;
        this.pageSize = res.pageSize;
        this.pageNo = res.currentPageNumber;

        this.totalBaseFare = 0;
        this.totalTax1 = 0;
        this.totalAIT = 0;
        this.totalNetFAre = 0;
        this.totalGrossFare = 0;
        this.totalSupAirlineTktCom = 0;
        this.totalAirlineCom = 0;
        this.totalReceivedAmount = 0;
        this.totalSupplierComm = 0;
        this.totalSupplierPayble = 0;
        this.totalMarkup = 0;
        this.totalTicketCount = 0;
        this.totalDiscount = 0;
        this.totalRabate = 0;
        this.totalSegmentCount = 0;
        this.reportList.forEach((item) => {
          this.totalBaseFare += item.basePurchasePrice;
          this.totalTax1 += item.tax;
          this.totalAIT += item.ait;
          this.totalGrossFare += item.grossFare;
          this.totalDiscount += item.discount;
          this.totalReceivedAmount += item.grossFare + item.discount;
          this.totalSupplierComm += item.suplierCommission;
          this.totalSupplierPayble +=
            item.basePurchasePrice + item.tax - item.suplierCommission;
          this.totalMarkup += item.markup;
          this.totalTicketCount += item.ticketCount;
          this.totalRabate += item.rebate;
          this.totalSegmentCount += item.totalSegment;
        });
        this.gTotal = res.grandTotal;
        console.log('Sales report b2b-activity :', res);
      });
    this.pageNoChanged = false;
    this.searchValueChanged = false;
  }

  loadRowClick(data) {
    this.reportList.forEach((item) => {
      if (data.uniqueTransID !== item.uniqueTransID) {
        item.isExpand = false;
      }
    });
    if (data?.isExpand === false || data?.isExpand === undefined) {
      this.commonSevice
        .getData(environment.salesreportPaxwise + '/' + data.uniqueTransID)
        .subscribe((res: any) => {
          this.reportDetailsList = res.data;
        });
    }
    return (data.isExpand = !data.isExpand);
  }

  pageChangeEvent(pageNo: number) {
    this.reportForm.patchValue({
      pageNo,
    });
    this.pageNoChanged = true;
    this.getReports(this.isPageLoading);
  }

  exportSearch(event) {
    if (event === undefined) {
      return false;
    }
    console.log('Event value ', event);
    this.fileDownloadExcel(event);
  }

  fileDownloadExcel = (fileName) => {
    const obj = {
      agentId: this.reportForm.controls.agentId.value ?? 0,
      fromDate: this.reportForm.controls.fromDate.value,
      toDate: this.reportForm.controls.toDate.value,
      airlineCode: this.reportForm.controls.airlineCode.value ?? '',
      uniqueTransID: this.reportForm.controls.uniqueTransID.value ?? '',
      pnr: this.reportForm.controls.pnr.value ?? '',
      dateType: this.reportForm.controls.dateType.value ?? 0,
      bookingType: this.reportForm.controls.bookingType.value,
      zoneId: this.reportForm.controls.zoneId.value ?? 0,
    };

    const dateDiff = this.dateValidation.DateDifference(
      obj.fromDate,
      obj.toDate
    );

    if (
      !obj.agentId &&
      !obj.pnr &&
      !obj.uniqueTransID &&
      !obj.airlineCode &&
      !dateDiff
    ) {
      this.dateValidation.InvalidDateError();
      return false;
    }
    let url =
      environment.excelExportSalesreportListb2bv2 +
      `?type=${fileName}&agentId=${obj.agentId}&fromDate=${obj.fromDate}&toDate=${obj.toDate}&status=${this.status}&dateType=${obj.dateType}&bookingType=${obj.bookingType}&zoneId=${obj.zoneId}`;

    if (this.reportForm.controls.airlineCode.value) {
      url += `&airlineCode=${this.reportForm.controls.airlineCode.value}`;
    }

    if (this.reportForm.controls.uniqueTransID.value) {
      url += `&uniqueTransID=${this.reportForm.controls.uniqueTransID.value}`;
    }

    if (this.reportForm.controls.pnr.value) {
      url += `&pnr=${this.reportForm.controls.pnr.value}`;
    }

    this.commonSevice.fileDownload(url).subscribe((event: any) => {
      console.log(event);
      if (event != undefined && event.type === HttpEventType.UploadProgress) {
        console.log('download in progress');
      } else if (event != undefined && event.type === HttpEventType.Response) {
        if (event.body.type === 'application/json') {
          this.notifyService.showWarning(
            'We could not find any data to build' + fileName + ' File',
            'No Data Found!!'
          );
        } else {
          this.downloadFile(event);
        }
      }
    });
  };

  private downloadFile = (data: HttpResponse<Blob>) => {
    const downloadedFile = new Blob([data.body], { type: data.body.type });
    const a = document.createElement('a');
    a.setAttribute('style', 'display:none;');
    document.body.appendChild(a);
    a.download =
      'Air Sales Report ' +
      this.status +
      this.datePipe.transform(this.currentdate, 'yyyy-MM-dd hh:mm');
    a.href = URL.createObjectURL(downloadedFile);
    a.target = '_blank';
    a.click();
    document.body.removeChild(a);
  };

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
          ? `calc(100vh - ${style.marginTop} - ${searchElement.clientHeight}px - 140px)`
          : `calc(100vh - ${style.marginTop} - 80px`;
      }
    }, 0.5);
  }

  searchCollapse() {
    this.isCollapsed = !this.isCollapsed;
    this.onResize();
  }

  getAgentName() {
    return this.agentList.find((x) => x.id === this.oldAgentId)?.name;
  }

  SetDate(day) {
    this.reportForm.patchValue({
      fromDate: this.datePipe.transform(
        new Date().setDate(new Date().getDate() - Number(day)),
        'yyyy-MM-dd'
      ),
      toDate: this.datePipe.transform(new Date(), 'yyyy-MM-dd'),
    });
    this.getReports(this.isPageLoading);
  }

  getPassengerType(type) {
    switch (type) {
      case 'ADT':
        return 'Adult';
      case 'CNN':
        return 'Child < 5';
      case 'CHD':
        return 'Child >=5';
      case 'INF':
        return 'Infant';
      default:
        return type;
    }
  }

  ngOnDestroy() {
    this.paramsSubscription.unsubscribe();
  }

  getZoneList() {
    this.commonSevice
      .getData(environment.zoneDropdownList)
      .subscribe((res: any) => {
        this.zoneList = res;
        this.zoneList.push({ id: -1, name: 'No Zone' });
      });
  }

  onChangeAllColumnVisibilityCheckbox() {
    this.columFilterDropdownModel = [];

    for(let column of this.tableColumns) {
      column.isVisible = this.allColumnsVisible;
    }

    this.calculateTotalVisibleColumns();
  }

  onChangeColumnVisibilityCheckbox() {
    this.allColumnsVisible = false;

    // Update total number of visible columns
    this.calculateTotalVisibleColumns();

    // If all columns are selected, set 'allColumnsVisible' to true.
    for(let column of this.tableColumns) {
      if(!column.isVisible) {
        return;
      }
    }

    this.allColumnsVisible = true;
  }

  calculateTotalVisibleColumns() {
    let totalVisible = this.tableColumns.filter(c => c.isVisible).length + 1;

    if(this.status != 'B2B' && this.status != 'API') {
      totalVisible -= 1;
    }

    this.totalVisibleColumns = totalVisible;
  }

  onChangeColumnFilterDropdown($event: any) {
    const namesToShow = $event.value.map((m) => {
      return m.headerName;
    });

    for(let column of this.tableColumns) {
      if(namesToShow.includes(column.headerName)) {
        column.isVisible = true;
      }  else {
        column.isVisible = false;
        this.allColumnsVisible = false;
      }
    }
    
    this.calculateTotalVisibleColumns();
  }
}
