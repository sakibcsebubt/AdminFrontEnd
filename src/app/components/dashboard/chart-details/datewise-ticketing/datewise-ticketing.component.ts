import {DatePipe} from '@angular/common';
import {Component, HostListener, OnDestroy, OnInit} from '@angular/core';
import {FormBuilder, FormGroup} from '@angular/forms';
import {ActivatedRoute, Router} from '@angular/router';
import {NgbCalendar, NgbDateStruct, NgbModal} from '@ng-bootstrap/ng-bootstrap';
import {CommonService} from 'src/app/shared/service/common.service';
import {environment} from 'src/environments/environment';
import {ClientSettings} from '../../../../../settings/clientSettings';
import {Subscription} from "rxjs";

@Component({
  selector: 'app-datewise-ticketing',
  templateUrl: 'datewise-ticketing.component.html',
  styleUrls: ['datewise-ticketing.component.scss']
})
export class DateWiseTicketingComponent implements OnInit, OnDestroy {
  paramsSubscription: Subscription;

  client: ClientSettings = new ClientSettings();
  public reportForm: FormGroup;
  public userList = [];
  public agentList = [];
  public airportList = [];
  public airlineList = [];
  public reportList = [];
  pageNo = 1;
  pageSize = 30;
  totalRecords: number;
  isPageLoading = false;
  isCollapsed = true;
  public closeResult: string;
  public adminPin = '';
  public currentItem;
  public cancellationServiceCharge = 0;
  public adjustmentDate;
  public ticketingPrice = 0;
  public changeStatusList = [];
  public passengerList = [];
  public currentStatus = 'All';
  public urlStatus = '';
  public toDate = '';
  public newTicketingPrice = 0;
  public totalTax = 0;
  clientInfo: any;
  public now = new Date();
  currentDate: NgbDateStruct = {year: this.now.getFullYear(), month: this.now.getMonth() + 1, day: this.now.getDate()};
  public agentId = 0;
  searchDate: any;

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
              private router: Router,
              private route: ActivatedRoute,
              private commonService: CommonService,
  ) {
    this.createForm();
    this.paramsSubscription = this.route.params.subscribe(() => {
      this.urlStatus = this.route.snapshot.params.status;
      this.loadReportByStatus();
    });
  }

  loadReportByStatus() {
    this.reportForm.controls.status.setValue('Issued');
    this.toDate = this.datePipe.transform(new Date(), 'yyyy-MM-dd');
    this.reportForm.controls.fromDate.setValue(this.toDate);
    this.reportForm.controls.toDate.setValue(this.toDate);

    const searchValue = JSON.parse(localStorage.getItem('searchValue'));
    this.searchDate = searchValue;
    if (searchValue) {
      this.reportForm.patchValue({
        toDate: searchValue.toDate,
        fromDate: searchValue.fromDate
      });
      localStorage.removeItem('searchValue');
    }
    this.getReports();
  }

  createForm() {
    this.reportForm = this.formBuilder.group({
      agentId: [null],
      status: [''],
      fromDate: [''],
      toDate: [''],
      pnr: [''],
      uniqueTransId: ['']
    });
  }

  ngOnInit(): void {
    this.reportForm.controls.status.setValue('Issued');
    this.isPageLoading = true;
    this.clientInfo = this.client.getClientInfo();
    console.log('client information :', this.clientInfo);
    this.onResize();
  }

  clearForm() {
    this.reportForm.reset();
    this.reportForm.controls.status.setValue('');
    this.reportForm.controls.userId.setValue(0);
    this.reportForm.controls.apiId.setValue(0);
    this.reportForm.controls.sourceAirportId.setValue(0);
    this.reportForm.controls.destinationAirportId.setValue(0);
    this.reportForm.controls.carrierId.setValue(0);
  }

  search() {
    this.isPageLoading = false;
    this.getReports();
  }

  getReports() {
    this.reportList = [];
    this.totalRecords = 0;
    this.commonService.postData(environment.allAirticketingreportList
      + `?isPageLoading=${false}&pageNumber=${this.pageNo}&pageSize=${this.pageSize}`, this.reportForm.value)
      .subscribe((res: any) => {
        this.reportList = res.data;
        this.totalRecords = res.totalRecords;
        console.log('report list :', this.reportList);
      });
  }

  customEvent(e, flag, data) {
    switch (flag) {
      case 1:
        window.open('/reports/agentinfo/' + data.bookingId, '_blank');
        break;

      case 2:
        if (data.status === 'Ticket Cancelled') {
          window.open('/reports/ticketdetails-cancel/' + data.uniqueTransID, '_blank');
        } else {
          window.open('/reports/pnrdetails/' + data.uniqueTransID, '_blank');
        }
        break;

      case 3:
        if (data.status === 'Ticket Cancelled') {
          window.open('/reports/ticketdetails-cancel/' + data.uniqueTransID, '_blank');
        } else {
          window.open('/reports/ticketdetails/' + data.uniqueTransID + '/Confirmed', '_blank');
        }
        break;

      case 4:
        window.open('/reports/invoice/' + data.uniqueTransID, '_blank');
        break;

      case 5:
        window.open('/reports/mailinvoice/' + data.uniqueTransID, '_blank');
        break;

      case 6:
        window.open('/reports/voucher/' + data.uniqueTransID, '_blank');
        break;

      case 7:
        window.open('/reports/mailvoucher/' + data.uniqueTransID, '_blank');
        break;

      case 8:
        window.open('/reports/bookingcancel/' + data.uniqueTransID, '_blank');
        break;

      case 10: // Re-Issue
        window.open('/tickets/ticket-details-editable/' + data.uniqueTransID + '/' + this.urlStatus, '_blank');
        break;
    }
  }

  pageChangeEvent(pageNo: number) {
    this.pageNo = pageNo;
    this.getReports();
  }

  searchCollapse() {
    this.isCollapsed = !this.isCollapsed;
    this.onResize();
  }

  ngOnDestroy(): void {
    this.paramsSubscription.unsubscribe();
  }
}
