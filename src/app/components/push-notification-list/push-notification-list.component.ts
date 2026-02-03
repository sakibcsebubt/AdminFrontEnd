import {Component, HostListener, OnDestroy, OnInit} from '@angular/core';
import {NgxSpinnerService} from 'ngx-spinner';
import {CommonService} from '../../shared/service/common.service';
import {environment} from '../../../environments/environment';
import {SignalrService} from '../../shared/service/signalR.Service';
import {FormBuilder, FormGroup} from '@angular/forms';
import {NotificationStaticNames} from '../../shared/NotificationStaticNames';
import {ActivatedRoute} from '@angular/router';
import {Subscription} from "rxjs";

@Component({
  selector: 'app-push-notification-list',
  templateUrl: 'push-notification-list.component.html',
  styleUrls: ['push-notification-list.component.scss']
})

export class PushNotificationListComponent implements OnInit, OnDestroy {
  paramsSubscription : Subscription;
  public reportForm: FormGroup;
  pageNo = 1;
  pageSize = 30;
  totalRecords: number;
  isCollapsed = false;
  searchValueChanged = false;
  pageNoChanged = false;
  pageSizeList = [];
  notifications = [];

  notificationTypeList = [
    {id: 0, name: 'Unread'},
    {id: 1, name: 'Read'}
  ];

  notificationCategory = [
    {name: NotificationStaticNames.NotificationCategoryAll},
    {name: NotificationStaticNames.NotificationCategorySupport},
    {name: NotificationStaticNames.NotificationCategoryTransaction},
    {name: NotificationStaticNames.NotificationCategoryBooking},
    {name: NotificationStaticNames.NotificationCategoryTicketing},
    {name: NotificationStaticNames.NotificationCategorySuspiciousActivity},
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

  constructor(private ngSpinner: NgxSpinnerService,
              private commonService: CommonService,
              public signalRService: SignalrService,
              private formBuilder: FormBuilder,
              private route: ActivatedRoute,
  ) {
    this.createForm();

    this.paramsSubscription = this.route.params.subscribe(() => {
        this.reportForm.patchValue({
          category: this.signalRService.activeNotificationList === '' ?
            NotificationStaticNames.NotificationCategoryAll : this.signalRService.activeNotificationList
        });
        this.GetNotificationCount();
    });
  }

  ngOnInit() {
    this.pageSizeList = this.commonService.GetItemPerPage();
    this.GetNotificationCount();
    this.reportForm.valueChanges.subscribe(() => {
      this.searchValueChanged = true;
    });
    this.onResize();
    console.log(this.signalRService.activeNotificationList);
    this.signalRService.notificationReadCycle.subscribe(() => {
      this.GetNotificationCount();
    });
  }

  createForm() {
    this.reportForm = this.formBuilder.group({
      pageSize: [30],
      pageNo: [1],
      type: [0],
      category: [this.signalRService.activeNotificationList === '' ?
        NotificationStaticNames.NotificationCategoryAll : this.signalRService.activeNotificationList]
    });
  }

  public GetNotificationCount = () => {
    const pageNoToSend = this.searchValueChanged && !this.pageNoChanged ? 1 : this.reportForm.get('pageNo').value ?? 1;
    this.reportForm.patchValue({
      pageNo: pageNoToSend
    });
    this.commonService.postData(environment.notificationList, this.reportForm.value).subscribe((res: any) => {
      if (res.data) {
        console.log(res);
        this.signalRService.pushNotificationData = res.data;
        this.totalRecords = res.data.totalRecords;
        this.pageNo = res.data.currentPageNumber;
        this.pageSize = res.data.pageSize;
        this.notifications = res.data.data;
        if (this.reportForm.controls.type.value === 0) {
          switch (this.reportForm.controls.category.value) {
            case(NotificationStaticNames.NotificationCategoryAll):
              this.signalRService.OriginalNotificationCount = this.totalRecords;
              this.signalRService.NotificationCount = this.totalRecords > 99 ? '99+' : this.totalRecords.toString();
              break;
            case(NotificationStaticNames.NotificationCategoryTransaction):
              this.signalRService.OriginalTransactionNotificationCount = this.totalRecords;
              this.signalRService.TransactionNotificationCount = this.totalRecords > 99 ? '99+' : this.totalRecords.toString();
              break;
            case(NotificationStaticNames.NotificationCategorySupport):
              this.signalRService.OriginalSupportNotificationCount = this.totalRecords;
              this.signalRService.supportNotificationCount = this.totalRecords > 99 ? '99+' : this.totalRecords.toString();
              break;
            case(NotificationStaticNames.NotificationCategoryBooking):
              this.signalRService.OriginalBookingNotificationCount = this.totalRecords;
              this.signalRService.BookingNotificationCount = this.totalRecords > 99 ? '99+' : this.totalRecords.toString();
              break;
            case(NotificationStaticNames.NotificationCategoryTicketing):
              this.signalRService.OriginalTicketingNotificationCount = this.totalRecords;
              this.signalRService.TicketingNotificationCount = this.totalRecords > 99 ? '99+' : this.totalRecords.toString();
              break;
            case(NotificationStaticNames.NotificationCategorySuspiciousActivity):
              this.signalRService.OriginalSuspiciousActivityNotificationCount = this.totalRecords;
              this.signalRService.SuspiciousActivityNotificationCount = this.totalRecords > 99 ? '99+' : this.totalRecords.toString();
              break;
          }
        }
      }
    });
    this.pageNoChanged = false;
    this.searchValueChanged = false;
  }

  searchCollapse() {
    this.isCollapsed = !this.isCollapsed;
    this.onResize();
  }

  pageChangeEvent(pageNo: number) {
    this.reportForm.patchValue({
      pageNo
    });
    this.pageNoChanged = true;
    this.GetNotificationCount();
  }

  RedirectToPage(item){
    this.signalRService.RedirectToPage(item);
  }

  ngOnDestroy() {
    this.paramsSubscription.unsubscribe();
  }

}
