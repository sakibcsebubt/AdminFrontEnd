import {DatePipe} from '@angular/common';
import {Component, HostListener, OnDestroy, OnInit} from '@angular/core';
import {FormBuilder, FormGroup} from '@angular/forms';
import {ActivatedRoute, Router} from '@angular/router';
import {NgbCalendar, NgbModal} from '@ng-bootstrap/ng-bootstrap';
import {NgxSpinnerService} from 'ngx-spinner';
import {CommonService} from 'src/app/shared/service/common.service';
import {environment} from 'src/environments/environment';
import {Subscription} from "rxjs";

@Component({
  selector: 'app-datewise-booking',
  templateUrl: 'datewise-booking.component.html',
  styleUrls: ['datewise-booking.component.scss']
})

export class DatewiseBookingComponent implements OnInit, OnDestroy {
  paramsSubscription: Subscription;
  public reportForm: FormGroup;
  public reportList = [];

  pageNo = 1;
  pageSize = 30;
  totalRecords: number;
  isPageLoading = false;
  isCollapsed = true;
  public currentItem;
  public cancellationServiceCharge = 0;
  public ticketingPrice = 0;
  adjustmentDate;
  public currentBalance = 0;
  public adminPin = '';
  public passengerList = [];
  public currentStatus = 'TicketConfirmed';
  public urlStatus = '';
  public fromDate = '';
  public toDate = '';
  segmentList = [];
  public agentId = 0;
  payloadFromDate = '';
  payloadToDate = '';
  pageNoChanged = false;
  searchValueChanged = false;
  oldFromDate = '';
  oldToDate = '';
  pageSizeList = [
    {id: 5, name: 5},
    {id: 15, name: 15},
    {id: 30, name: 30},
    {id: 50, name: 50},
    {id: 100, name: 100}
  ];
  public totaSellingPrice = 0;
  gTotalInfo: any;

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

  constructor(private ngSpinner: NgxSpinnerService,
              private modalService: NgbModal,
              private calendar: NgbCalendar,
              private datePipe: DatePipe,
              private formBuilder: FormBuilder,
              private router: Router,
              private route: ActivatedRoute,
              public commonService: CommonService,
  ) {
    this.createForm();

    this.paramsSubscription = this.route.params.subscribe(() => {
      this.pageNo = 1;
      this.toDate = this.datePipe.transform(new Date(), 'yyyy-MM-dd');
      this.reportForm.controls.fromDate.setValue(this.toDate);
      this.reportForm.controls.toDate.setValue(this.toDate);

      const searchValue = JSON.parse(localStorage.getItem('searchValue'));
      if (searchValue) {
        this.reportForm.patchValue({
          toDate: searchValue.toDate,
          fromDate: searchValue.fromDate
        });
        localStorage.removeItem('searchValue');
      } else {
        this.SetDate(0);
      }
    });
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
    this.getReports();
    this.reportForm.valueChanges.subscribe(() => {
      this.searchValueChanged = true;
    });
    this.onResize();
  }

  clearForm() {
    this.reportForm.reset();
    this.reportForm.controls.pageSize.setValue(30);
  }

  search() {
    this.isPageLoading = false;
    this.getReports();
  }

  getReports() {
    this.oldFromDate = this.reportForm.get('fromDate').value;
    this.oldToDate = this.reportForm.get('toDate').value;

    const pageNoToSend = this.searchValueChanged && !this.pageNoChanged ? 1 : this.reportForm.get('pageNo').value ?? 1;
    const pageSizeToSend = this.searchValueChanged ? this.reportForm.get('pageSize').value ?? 30 : this.pageSize;
    this.reportForm.patchValue({
      pageNo: pageNoToSend
    });

    console.log(this.reportForm.value);
    this.payloadFromDate = this.reportForm.controls.fromDate.value;
    this.payloadToDate = this.reportForm.controls.toDate.value;
    this.commonService.postData(environment.dateWiseBooking
      + `?isPageLoading=${false}&pageNumber=${pageNoToSend}&pageSize=${pageSizeToSend}`, this.reportForm.value)
      .subscribe((res: any) => {
        console.log(res);
        this.reportList = res.data.data;
        this.gTotalInfo = res.data.grandTotal;
        this.totaSellingPrice = 0;
        this.reportList.forEach(item => {
          this.totaSellingPrice += item.ticketingPrice;
        });
        console.log(res);
        this.totalRecords = res.data.totalRecords;
        this.pageSize = res.data.pageSize;
        this.pageNo = res.data.currentPageNumber;
      });

    this.pageNoChanged = false;
    this.searchValueChanged = false;
  }

  customEvent(e, flag, data) {
    switch (flag) {
      case 3:
        window.open('/reports/ticketdetails/' + data.uniqueTransID + '/Confirmed', '_blank');
        break;
    }
  }

  pageChangeEvent(pageNo: number) {
    this.reportForm.patchValue({
      pageNo
    });
    this.pageNoChanged = true;
    this.getReports();
  }

  SetDate(day) {
    this.reportForm.patchValue({
      fromDate: this.datePipe.transform(new Date().setDate(new Date().getDate() - Number(day)), 'yyyy-MM-dd'),
      toDate: this.datePipe.transform(new Date(), 'yyyy-MM-dd')
    });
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

