import {DatePipe} from '@angular/common';
import {HttpClient} from '@angular/common/http';
import {ChangeDetectorRef, Component, OnInit} from '@angular/core';
import {FormBuilder, FormGroup} from '@angular/forms';
import {ActivatedRoute} from '@angular/router';
import {NgbModal} from '@ng-bootstrap/ng-bootstrap';
import {CommonService} from 'src/app/shared/service/common.service';
import {ConfirmationService} from 'src/app/shared/service/confirmation.service';
import {environment} from 'src/environments/environment';

@Component({
  selector: 'app-admin-users-history',
  templateUrl: './admin-users-history.component.html',
  styleUrls: ['./admin-users-history.component.scss']
})
export class AdminUsersHistoryComponent implements OnInit {

  public searchForm: FormGroup;

  public adminId;
  public fromDate = "";
  public toDate = "";
  public totalRecordsRefund: number;
  public totalRecordsBooking: number;
  public adminRefundHistory = [];
  public adminBookingHistory = [];
  public adminDefaultMarkupHistory = [];
  public adminDynamicMarkupHistory = [];
  public totalRecordsDynamicMarkup: number;
  public totalRecordsAirlineAllowBlock: number;
  public airlineAllowBlockHistory = [];
  public airportAllowBlockHistory = [];
  public totalRecordsAirportAllowBlock: number;
  public currencyConHistory = [];
  public totalRecordscurrencyConHistory: number;
  public invoiceHistory = [];
  public totalRecordsInvoiceHistory: number;
  pageSize = 30;
  totalRecordsTopup: number;
  totalRecordsRecipt: number;
  totalRecordsDefaultMarkup: number;

  public admin_info = {mobile: '', fullName: '', email: ''};
  public admintopUpHistory = [];
  public adminReceptHistory = [];
  public baseApiURL = "";
  public pageNoTopup: number = 1;
  public pageNoRecept: number = 1;
  public pageNoRefund: number = 1;
  public pageNoBkHistory: number = 1;
  public pageNoDMarkup: number = 1;
  public pageNoAirport: number = 1;
  public pageNoAirAllow: number = 1;
  public pageNoInvHistory: number = 1;
  public pageNoCHistory: any = 1;
  public pageNoDyMarkup: number = 1;

  constructor(private changeDetectorRef: ChangeDetectorRef,
              private route: ActivatedRoute,
              private datePipe: DatePipe,
              private confirmationService: ConfirmationService,
              private formBuilder: FormBuilder,
              private modalService: NgbModal,
              private http: HttpClient,
              private _commonService: CommonService,
  ) {
    this.CreateFormInstance();
  }

  ngOnInit(): void {
    this.adminId = this.route.snapshot.paramMap.get('data');
    let splitData = this.adminId.split(',');
    this.adminId = splitData[0]
    this.fromDate = splitData[1]
    this.toDate = splitData[2]

    this.getAdminUserById(this.adminId);
    let currentdate = new Date();
    this.toDate = this.datePipe.transform(currentdate, 'yyyy-MM-dd');
    if (this.fromDate != undefined || this.fromDate == '') {
      this.searchForm.controls.fromDate.setValue(this.fromDate);
    } else {
      this.searchForm.controls.fromDate.setValue(this.toDate);
    }
    this.searchForm.controls.toDate.setValue(this.toDate);
    this.onClickSearchButton();
    this.getAdminTopUpHistory();
    this.getAdminReceptHistory();
    this.getAdminRefundHistory();
    this.getAdminBookingHistory();
    this.getAdminDefaultMarkupHistory();
    this.getAdminDynamicMarkupHistory();
    this.getAdminAirlineBlockAllowHistory();
    this.getAdminAirportBlockAllowHistory();
    this.getAdminCurrencyConHistory();
    this.getAdminInvoiceHistory();
  }

  ngAfterViewInit(): void {
    this.changeDetectorRef.detectChanges();
  }

  CreateFormInstance() {
    this.searchForm = this.formBuilder.group({
      id: [0],
      fromDate: [''],
      toDate: ['',],
    })
  }

  getAdminUserById(adminId) {
    this._commonService.getData(environment.adminUserById + "/" + adminId).subscribe(
      (res: any) => {
        this.admin_info = res;
      },
    );
  }

  getAdminTopUpHistory() {
    this._commonService.postData(environment.adminTopupHistory + `?id=${this.adminId}&pageNumber=${this.pageNoTopup}&pageSize=${this.pageSize}`, this.searchForm.value).subscribe(
      (res: any) => {
        this.admintopUpHistory = res.topUpInfo.data;
        this.totalRecordsTopup = res.topUpInfo.totalRecords;
        //console.log('admin topup History ', this.admintopUpHistory);
        //console.log('admin topup History res -----------',  this.totalRecordsTopup);
      },
    );
  }

  getAdminReceptHistory() {
    this._commonService.postData(environment.adminReceiptHistory + `?id=${this.adminId}&pageNumber=${this.pageNoRecept}&pageSize=${this.pageSize}`, this.searchForm.value).subscribe(
      (res: any) => {
        this.adminReceptHistory = res.receptInfo.data;
        this.totalRecordsRecipt = res.receptInfo.totalRecords;
        console.log('admin recept ', this.adminReceptHistory);
        console.log('admin recept res ', res);
      },
    );
  }

//refundInfo
  getAdminRefundHistory() {
    this._commonService.postData(environment.adminRefundHistory + `?id=${this.adminId}&pageNumber=${this.pageNoRefund}&pageSize=${this.pageSize}`, this.searchForm.value).subscribe(
      (res: any) => {
        this.adminRefundHistory = res.refundInfo.data;
        this.totalRecordsRefund = res.refundInfo.totalRecords;
        //console.log('admin refund ', this.adminRefundHistory);
        //console.log('admin refund res ', res);
      },
    );
  }

//adminBookingHistory
  getAdminBookingHistory() {
    this._commonService.postData(environment.adminBookingHistory + `?id=${this.adminId}&pageNumber=${this.pageNoBkHistory}&pageSize=${this.pageSize}`, this.searchForm.value).subscribe(
      (res: any) => {
        this.adminBookingHistory = res.bookingDetails.data;
        this.totalRecordsBooking = res.bookingDetails.totalRecords;
        //console.log('admin booking ', this.adminBookingHistory);
      },
    );
  }

//adminDefaultMarkupHistory
  getAdminDefaultMarkupHistory() {
    this._commonService.postData(environment.adminDefaultMarkupHistory + `?id=${this.adminId}&pageNumber=${this.pageNoDMarkup}&pageSize=${this.pageSize}`, this.searchForm.value).subscribe(
      (res: any) => {
        this.adminDefaultMarkupHistory = res.defaultMarkup.data;
        this.totalRecordsDefaultMarkup = res.defaultMarkup.totalRecords;
        //console.log('admin default markup ', this.adminDefaultMarkupHistory);
      },
    );
  }

  getAdminDynamicMarkupHistory() {
    this._commonService.postData(environment.adminDynamicMarkupHistory + `?id=${this.adminId}&pageNumber=${this.pageNoDyMarkup}&pageSize=${this.pageSize}`, this.searchForm.value).subscribe(
      (res: any) => {
        this.adminDynamicMarkupHistory = res.dynamicMarkup.data;
        this.totalRecordsDynamicMarkup = res.dynamicMarkup.totalRecords;
        //console.log('admin dynamic markup ', this.adminDynamicMarkupHistory);
      },
    );
  }

  getAdminAirlineBlockAllowHistory() {
    this._commonService.postData(environment.adminAirlineAllowBlockHistory + `?id=${this.adminId}&pageNumber=${this.pageNoAirAllow}&pageSize=${this.pageSize}`, this.searchForm.value).subscribe(
      (res: any) => {
        this.airlineAllowBlockHistory = res.allowblock.data;
        this.totalRecordsAirlineAllowBlock = res.allowblock.totalRecords;
        //console.log('airline allow block ', res);
      },
    );
  }

  getAdminAirportBlockAllowHistory() {
    this._commonService.postData(environment.adminAirportAllowBlockHistory + `?id=${this.adminId}&pageNumber=${this.pageNoAirport}&pageSize=${this.pageSize}`, this.searchForm.value).subscribe(
      (res: any) => {
        this.airportAllowBlockHistory = res.airportAllowblock.data;
        this.totalRecordsAirportAllowBlock = res.airportAllowblock.totalRecords;
        //console.log('airport allow block ', res);
      },
    );
  }

  getAdminCurrencyConHistory() {
    this._commonService.postData(environment.adminCurrencyConHistory + `?id=${this.adminId}&pageNumber=${this.pageNoCHistory}&pageSize=${this.pageSize}`, this.searchForm.value).subscribe(
      (res: any) => {
        this.currencyConHistory = res.currencyConHistory.data;
        this.totalRecordscurrencyConHistory = res.currencyConHistory.totalRecords;
        //console.log('currency conversion history ', res);
      },
    );
  }

  getAdminInvoiceHistory() {
    this._commonService.postData(environment.adminInvoiceHistory + `?id=${this.adminId}&pageNumber=${this.pageNoInvHistory}&pageSize=${this.pageSize}`, this.searchForm.value).subscribe(
      (res: any) => {
        this.invoiceHistory = res.invoiceHistory.data;
        this.totalRecordsInvoiceHistory = res.invoiceHistory.totalRecords;
        //console.log('Invoice history Admin', res);
      },
    );
  }

//adminCurrencyConHistory
  onClickSearchButton() {
    this.getAdminTopUpHistory();
    this.getAdminReceptHistory();
    this.getAdminRefundHistory();
    this.getAdminBookingHistory();
    this.getAdminDefaultMarkupHistory();
    this.getAdminDynamicMarkupHistory();
    this.getAdminAirlineBlockAllowHistory();
    this.getAdminAirportBlockAllowHistory();
    this.getAdminCurrencyConHistory();
    this.getAdminInvoiceHistory();
  }

  // onclickMoreButton(flag){
  //   this.fromDate = this.searchControlForm.controls.fromDate.value;
  //   this.toDate = this.searchControlForm.controls.toDate.value;
  //   this.router.navigate(['/apis/agentinfo-details/' + this.adminId +","+this.fromDate+","+this.toDate+","+flag]);
  // }

  pageChangeEventTopUp(pageNo: number) {
    this.pageNoTopup = pageNo;
    this.getAdminTopUpHistory();
  }

  pageChangeEventRecept(pageNo: number) {
    this.pageNoRecept = pageNo;
    this.getAdminReceptHistory();
  }

  pageChangeEventRefund(pageNo: number) {
    this.pageNoRefund = pageNo;
    this.getAdminRefundHistory();
  }

  pageChangeEventBooking(pageNo: number) {
    this.pageNoBkHistory = pageNo;
    this.getAdminBookingHistory();
  }

  pageChangeEventDefaultMarkup(pageNo: number) {
    this.pageNoDMarkup = pageNo;
    this.getAdminDefaultMarkupHistory();
  }

  pageChangeEventDynamicMarkup(pageNo: number) {
    this.pageNoDyMarkup = pageNo;
    this.getAdminDynamicMarkupHistory();
  }

  pageChangeEventAirportAllowBlock(pageNo: number) {
    this.pageNoAirport = pageNo;
    this.getAdminAirportBlockAllowHistory();
  }

  pageChangeEventDAirlineAllowBlock(pageNo: number) {
    this.pageNoAirAllow = pageNo;
    this.getAdminAirlineBlockAllowHistory();
  }

  pageChangeEventCurrencyConHistory(pageNo: number) {
    this.pageNoCHistory = pageNo;
    this.getAdminCurrencyConHistory();
  }

  pageChangeEventInvoiceHistory(pageNo: number) {
    this.pageNoInvHistory = pageNo;
    this.getAdminInvoiceHistory();
  }

  customEvent(e, flag, data) {
    switch (flag) {
      case 1: {
        window.open('/reports/agentinfo/' + data.bookingId, '_blank');
      }
        break;

      case 2:
      case 3: {
        window.open('/reports/ticketdetails/' + data.uniqueTransID + '/Confirmed', '_blank');
      }
        break;

      case 4: {
        window.open('/reports/invoice/' + data.uniqueTransID, '_blank');
      }
        break;

      case 5: {
        window.open('/reports/mailinvoice/' + data.uniqueTransID, '_blank');
      }
        break;

      case 6: {
        window.open('/reports/voucher/' + data.uniqueTransID, '_blank');
      }
        break;

      case 7: {
        window.open('/reports/mailvoucher/' + data.uniqueTransID, '_blank');
      }

        break;

      case 8: {
        window.open('/reports/bookingcancel/' + data.uniqueTransID, '_blank');
      }
        break;
    }
  }
}
