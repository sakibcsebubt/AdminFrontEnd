import { DatePipe } from '@angular/common';
import { Component, HostListener, OnDestroy, OnInit } from '@angular/core';
import { FormBuilder, FormGroup } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { NgbCalendar, NgbDateStruct, NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { CommonService } from 'src/app/shared/service/common.service';
import { NotificationService } from 'src/app/shared/service/notification.service';
import { environment } from 'src/environments/environment';
import { ClientSettings } from '../../../../settings/clientSettings';
import { StatusChangeComponent } from '../../modals/status-change/status-change.component';
import { ConfirmationService } from 'src/app/shared/service/confirmation.service';
import { TicketRefundComponent } from '../../modals/ticket-refund/ticket-refund.component';
import { HttpEventType, HttpResponse } from '@angular/common/http';
import { Subscription } from "rxjs";
import { DataValidationService } from 'src/app/shared/service/data-validation.service';

@Component({
  selector: 'app-soto-ticket',
  templateUrl: './soto-ticket.component.html',
  styleUrls: ['./soto-ticket.component.scss']
})
export class SotoTicketComponent implements OnInit, OnDestroy {

    paramsSubscription: Subscription;

  @HostListener('document:keydown.enter')
  onDocumentKeydownEnter() {
    this.search();
  }

  // ------------for mail invoice test----------------
  public passengerList1 = [{ first: '', middle: '', last: '', phone: '', totalPrice: 0, totalPriceEdited: 0 }];
  public segmentList = [{ createdDate: '', cabinClass: '', origin: '', destination: '', departure: '' }];
  public agentInfo = { name: '', address: '', mobileNo: '', email: '', code: '', tnxNumber: '' };
  public ticketDetails = { pnr: '', uniqueTransID: '', bookingDate: '', leadPaxName: '' };
  public totalPrice = 0;
  // ----------------------------------------------------

  client: ClientSettings = new ClientSettings();
  public reportForm: FormGroup;
  public mailInvoiceForm: FormGroup;
  public mailVoucharForm: FormGroup;
  public changeStatusForm: FormGroup;
  public userList = [];
  public agentList = [];
  public airportList = [];
  public airlineList = [];
  public reportList = [];
  public ticketReportTotal ;

  public totalPrice_rpt = 0;
  public baseFare_rpt = 0;
  public tax_rpt = 0;
  public ait_rpt = 0;
  public grossFare_rpt = 0;

  pageNo = 1;
  pageSize = 30;
  totalRecords: number;
  isPageLoading = false;
  isCollapsed = false;
  public closeResult: string;
  public adminPin = '';
  public currentItem;
  public cancellationServiceCharge = 0;
  public adjustmentDate;
  public ticketingPrice = 0;
  public changeStatusList = [];
  public passengerList = [];
  public currentStatus = 'All';
  // public ticketTypeStatus = '';
  public toDate = '';
  public selectedPassengerList = [];
  public newBasePrice = 0;
  public newTax = 0;
  public newTicketingPrice = 0;
  public totalBasePrice = 0;
  public totalTax = 0;
  clientInfo: any;
  public now = new Date();
  currentDate: NgbDateStruct = { year: this.now.getFullYear(), month: this.now.getMonth() + 1, day: this.now.getDate() };
  OriginalselectedPassengerList = [];
  // urlStatusPerior = '';
  public agentId = 0;
  pageSizeList = [];
  searchValueChanged = false;
  pageNoChanged = false;
  public agent;
  public actionPermission_list = [];
  public staticURLPassport = 'wwwroot/Uploads/Agent/Passenger/Passport/';
  public localURLPassport = '';
  exportTypeList = [];
  zoneList = [];
  countryList = []
  public ticketStatusList = [
    {id: 'Confirmed', name: 'Confirm Ticket'},
    {id: 'Failed', name: 'Failed Ticket'},
    {id: 'Cancelled', name: 'Cancel Ticket'},
    {id: 'Void', name: 'Void Ticket'},
    {id: 'Ordered', name: 'Ordered Ticket'},
    {id: 'Manual', name: 'Manual Ticket'},
    {id: 'ReIssue', name: 'ReIssue Ticket'},
  ]
  public showCreatedByAndFullName: boolean = false;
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

  constructor(private calendar: NgbCalendar,
    private modalService: NgbModal,
    private datePipe: DatePipe,
    private formBuilder: FormBuilder,
    private dateValidation: DataValidationService,
    private router: Router,
    // private route: ActivatedRoute,
    public commonService: CommonService,
    private notifyService: NotificationService,
    private confirmationService: ConfirmationService
  ) {
    this.createForm();
    this.localURLPassport = environment.baseUrl + this.staticURLPassport;
  }

  createForm() {
    const currentDate = this.datePipe.transform(new Date(), 'yyyy-MM-dd');
    this.reportForm = this.formBuilder.group({
      Origin: [null],
      status: [],
      fromDate: [currentDate],
      toDate: [currentDate],
      agentId: [],
      pnr: [''],
      uniqueTransId: [''],
      pageSize: [30],
      pageNo: [1],
      Destination: [null],
      DateType: ['0']
    });

    this.mailInvoiceForm = this.formBuilder.group({
      id: [0],
      mailTo: [''],
      ccTo: [''],
      subject: [''],
      mailBody: [''],
      uniqueTransId: ['']
    });
    this.mailVoucharForm = this.formBuilder.group({
      id: [0],
      mailTo: [''],
      ccTo: [''],
      subject: [''],
      mailBody: [''],
      uniqueTransId: ['']
    });
  }

  ngOnInit(): void {
    this.getMenuPermissionList();
    this.pageSizeList = this.commonService.GetItemPerPage();
    this.exportTypeList = this.commonService.GetExportType();
    // this.ticketTypeStatus = this.route.snapshot.params.status;
    // console.log('url', this.ticketTypeStatus);
    this.changeStatusList = [
      { id: 'TicketConfirmed', name: 'Ticket Confirmed' },
      { id: 'TicketCancelled', name: 'Ticket Cancelled' },
    ];
    this.reportForm.valueChanges.subscribe(() => {
      this.searchValueChanged = true;
    });
    this.onResize();
    this.getAgentList();
    this.getCountryList();
    this.isPageLoading = true;
    this.getReport()
    this.getReportTotal()
    this.clientInfo = this.client.getClientInfo();
    console.log('client information :', this.clientInfo);
  }

  onOptionsSelected(data) {
    this.reportForm.controls.status.setValue(data);
  }

  getUserList() {
    this.commonService.getData(environment.userList).subscribe(
      (res: any) => {
        this.userList = res;
        console.log(this.userList);
      }, () => {
        // this.notifyService.showError("Data Not Found.", "Please Try again!");
      }
    );
  }

  getMenuPermissionList() {
    this.commonService.GetRoleWiseActionsPermission(this.router.url).subscribe(
      (res: any) => {
        this.actionPermission_list = res;
      },
      (error) => {
        console.log(error);
        this.actionPermission_list = [];
      }
    );
  }

  getAgentList() {
    this.commonService.getData(environment.agentinfoDrpodownList).subscribe(
      (res: any) => {
        this.agentList = res;
        console.log(this.agentList);
      }, () => {
        // this.notifyService.showError("Data Not Found.", "Please Try again!");
      }
    );
  }

  getAirlineList() {
    this.commonService.getData(environment.airlineList).subscribe(
      (res: any) => {
        this.airlineList = res;
        console.log(this.airlineList);
      }, () => {
        // this.notifyService.showError("Data Not Found.", "Please Try again!");
      }
    );
  }

  clearForm() {
    this.reportForm.reset();
    this.showCreatedByAndFullName = false;
    this.reportForm.controls.pageSize.setValue(30);
  }

  search() {
    this.isPageLoading = false;
    this.getReport();
    this.getReportTotal();
  }

  getReport() {
    console.log(this.reportForm.value);

    const fromDate = this.reportForm.get('fromDate').value;
    const toDate = this.reportForm.get('toDate').value;
    const origin = this.reportForm.get('Origin').value;
    const destination = this.reportForm.get('Destination').value;
    // const dateType = this.reportForm.get('DateType').value;
    const pnr = this.reportForm.get('pnr').value;
    const bookingId = this.reportForm.get('uniqueTransId').value;

    const dateDiff = this.dateValidation.DateDifference(fromDate, toDate)

    if(!dateDiff){
      this.dateValidation.InvalidDateError();
      return false;
    }

    this.reportList = [];
    this.totalRecords = 0;
    const pageNoToSend = this.searchValueChanged && !this.pageNoChanged ? 1 : this.reportForm.get('pageNo').value ?? 1;
    const pageSizeToSend = this.searchValueChanged ? this.reportForm.get('pageSize').value ?? 30 : this.pageSize;
    this.reportForm.patchValue({
      pageNo: pageNoToSend
    });
    this.commonService.postData(environment.sototicketingreportList + `?pageNumber=${pageNoToSend}&pageSize=${pageSizeToSend}`,
      this.reportForm.value).subscribe(
        (res: any) => {
          this.totalPrice_rpt = 0;
          this.baseFare_rpt = 0;
          this.tax_rpt = 0;
          this.ait_rpt = 0;
          this.grossFare_rpt = 0;

          this.reportList = res.data;
          this.totalRecords = res.totalRecords;
          this.pageSize = res.pageSize;
          this.pageNo = res.currentPageNumber;

          this.reportList.forEach((item) => {
            this.totalPrice_rpt += item.totalPrice;
            this.baseFare_rpt += item.baseFare;
            this.tax_rpt += item.tax;
            this.ait_rpt += item.ait;
            this.grossFare_rpt += item.grossFare
          });
        }, () => {
          // this.notifyService.showError("Data Not Found.", "Please Try again!");
        }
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

  getReportTotal() {
    console.log('Report Search  Data ', this.reportForm.value);
    this.commonService.postData(environment.sototicketGrandTotal, this.reportForm.value).subscribe(
      (res: any) => {
        console.log('Report Total Data ', res);
        this.ticketReportTotal = res;
        // console.log(this.salesreportsTotal);
      },
    );
  }

  searchCollapse() {
    this.isCollapsed = !this.isCollapsed;
    this.onResize();
  }


  ngOnDestroy() {
    this.paramsSubscription.unsubscribe();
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
    this.getReport();
    this.getReportTotal();
  }

  exportSearch(event) {
    if (event === undefined) {
      return false
    }
    console.log('Event value ', event);
    this.fileDownloadExcel(event);
  }

  fileDownloadExcel = (fileName) => {
    this.commonService.fileDownloadPost(environment.SotoTicketingB2BExportExcel + `?type=${fileName}&isPageLoading=${false}`, this.reportForm.value).subscribe((event: any) => {
      // console.log(event);
      if (event !== undefined && event.type === HttpEventType.UploadProgress) {
        console.log('download in progress');
      } else if (event !== undefined && event.type === HttpEventType.Response) {
        // console.log(event.body.type)
        if (event.body.type === 'application/json') {
          this.notifyService.showWarning('We could not find any data to build ' + fileName + ' File', 'No Data Found!!');
        } else {
          this.downloadFile(event);
        }
      }
    });
  }

  getCountryList() {
    this.commonService.getData(environment.countryDrpodownList).subscribe(
      (res: any) => {
        this.countryList = res;
        this.countryList.push({ id: -1, name: 'No Country' });
        console.log(this.countryList);
      }
    );
  }

  private downloadFile = (data: HttpResponse<Blob>) => {
    const downloadedFile = new Blob([data.body], { type: data.body.type });
    const a = document.createElement('a');
    a.setAttribute('style', 'display:none;');
    document.body.appendChild(a);
    a.download = 'SOTO Ticket ' + this.datePipe.transform(new Date(), 'yyyy-MM-dd hh-mm');

    a.href = URL.createObjectURL(downloadedFile);
    a.target = '_blank';
    a.click();
    document.body.removeChild(a);
  }

}
