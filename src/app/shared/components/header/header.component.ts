import { HttpClient } from '@angular/common/http';
import { Component, OnInit, Output, EventEmitter, Inject, LOCALE_ID } from '@angular/core';
import { Router } from '@angular/router';
import { environment } from 'src/environments/environment';
import { ClientSettings } from 'src/settings/clientSettings';
import { CommonService } from '../../service/common.service';
import { NavService } from '../../service/nav.service';
import { SignalrService } from '../../service/signalR.Service';
import { NotificationService } from '../../service/notification.service';
import { formatNumber } from '@angular/common';
import { timer } from 'rxjs';
import { NotificationStaticNames } from '../../NotificationStaticNames';
import { NgbModal } from "@ng-bootstrap/ng-bootstrap";
import { SettingsComponent } from "../../../components/modals/settings/settings.component";
import { SecurityService } from '../../service/security-service';


@Component({
  selector: 'app-header',
  templateUrl: './header.component.html',
  styleUrls: ['./header.component.scss']
})
export class HeaderComponent implements OnInit {
  public open = false;
  public openNav = false;
  public noticeList = [];
  public searchText = '';
  public userRole = '';
  client: ClientSettings = new ClientSettings();
  @Output() rightSidebarEvent = new EventEmitter<boolean>();
  clientInfo: any;
  lowApiBalanceForCss = false;
  CategoryAll = NotificationStaticNames.NotificationCategoryAll;
  CategoryTransaction = NotificationStaticNames.NotificationCategoryTransaction;
  CategoryBooking = NotificationStaticNames.NotificationCategoryBooking;
  CategoryReconciliation = NotificationStaticNames.NotificationCategoryReconciliation;
  CategoryTicketing = NotificationStaticNames.NotificationCategoryTicketing;
  CategorySupport = NotificationStaticNames.NotificationCategorySupport;
  CategorySuspiciousActivity = NotificationStaticNames.NotificationCategorySuspiciousActivity;

  constructor(private notifyService: NotificationService,
    private http: HttpClient,
    public commonService: CommonService,
    public navServices: NavService,
    private router: Router,
    public signalRService: SignalrService,
    private modalService: NgbModal,
    @Inject(LOCALE_ID) public locale: string,
    private securityService: SecurityService
  ) {
  }

  collapseSidebar() {
    this.open = !this.open;
    this.navServices.collapseSidebar = !this.navServices.collapseSidebar;
  }

  openMobileNav() {
    this.openNav = !this.openNav;
  }

  openList(type) {

    this.signalRService.HideNotifications();
    this.signalRService.activeNotificationList = type;
    this.router.navigate(['/push-notification/push-notification-list']);
  }

  ngOnInit() {
    this.userRole = JSON.parse(localStorage.getItem('authModel'))?.role;
    const token = JSON.parse(localStorage.getItem('authModel'));
    if (token !== null && token !== undefined) {
      this.signalRService.GetTop20LatestNotification();
      this.signalRService.GetTop20SupportNotification();
      this.signalRService.GetTop20TransactionNotification();
      this.signalRService.GetTop20BookingNotification();
      this.signalRService.GetTop20TicketNotification();
      this.signalRService.GetTop20SuspiciousActivityNotification();
      this.signalRService.GetTop20ReconciliationNotification();

      this.signalRService.startPushNotificationConnection();
      this.signalRService.getNotificationSoundSetting();
      this.signalRService.NotificationListener();
      this.signalRService.getNotificationSoundSetting();
      this.GetApiUserBalance(0);
      this.securityService.startRefreshTokenTimerTimer();
    }
    // this.startHttpRequest();

    this.clientInfo = this.client.getClientInfo();
    this.observableTimer();
  }

  observableTimer() {
    const source = timer(0, 500);
    source.subscribe((x) => {
      if (this.signalRService.lowApiBalance) {
        this.lowApiBalanceForCss = !this.lowApiBalanceForCss;
      }
    });
  }

  private startHttpRequest = () => {
    this.http.get(environment.notification)
      .subscribe(res => {
        console.log(res);
      });
  }

  logOut() {
    localStorage.clear();
    sessionStorage.clear();
    this.router.navigate(['/auth/login']).then(() => {
      window.location.reload();
    });
  }

  ChangePassword() {
    this.router.navigate(['/users/change-password']);
  }

  ToggleNotification() {
    this.signalRService.showPushNotificationList = !this.signalRService.showPushNotificationList;
    if (this.signalRService.showPushNotificationList !== false)
      this.signalRService.GetTop20LatestNotification();
  }

  ToggleSupportNotification() {
    this.signalRService.showSupportNotificationList = !this.signalRService.showSupportNotificationList;
    if (this.signalRService.showSupportNotificationList !== false)
      this.signalRService.GetTop20SupportNotification();
  }

  ToggleTransactionNotification() {
    this.signalRService.showTransactionNotificationList = !this.signalRService.showTransactionNotificationList;
    if (this.signalRService.showTransactionNotificationList !== false)
      this.signalRService.GetTop20TransactionNotification();
  }

  ToggleBookingNotification() {
    this.signalRService.showBookingNotificationList = !this.signalRService.showBookingNotificationList;
    if (this.signalRService.showBookingNotificationList !== false)
      this.signalRService.GetTop20BookingNotification();
  }

  ToggleReconciliationNotification() {
    this.signalRService.showReconciliationNotificationList = !this.signalRService.showReconciliationNotificationList;
    if (this.signalRService.showReconciliationNotificationList !== false)
      this.signalRService.GetTop20ReconciliationNotification();
  }

  ToggleTicketingNotification() {
    this.signalRService.showTicketingNotificationList = !this.signalRService.showTicketingNotificationList;
    if (this.signalRService.showTicketingNotificationList !== false)
      this.signalRService.GetTop20TicketNotification();
  }

  ToggleSuspiciousActivityNotification() {
    this.signalRService.showSuspiciousActivityNotificationList = !this.signalRService.showSuspiciousActivityNotificationList;
    if (this.signalRService.showSuspiciousActivityNotificationList !== false)
      this.signalRService.GetTop20SuspiciousActivityNotification();
  }

  search() {
    this.searchText = this.searchText.trim();
    if (this.searchText !== '') {
      this.router.navigate(['/reports/search-result/' + this.searchText]);
    } else {
      this.notifyService.showInfo('Y eee. Something has successfully failed', 'Wise Man\'s Observation');
    }
  }

  GetApiUserBalance(flag: 0 | 1) {
    const target = document.getElementById('api-user-balance') as HTMLElement;
    if (target !== undefined && target !== null) {
      if (flag === 1) {
        target.innerText = 'Please Wait ..';
      }
      this.commonService.getData(environment.getApiUserBalance).subscribe((res: any) => {
        this.signalRService.lowApiBalance = Number(res) < 2000000;
        target.innerText = '৳ ' + String(formatNumber(res, this.locale, '1.2-2'));
        setTimeout(() => {
          target.innerText = 'Api User Balance';
        }, 30000);
      }, () => {
        target.innerText = 'Api User Balance';
      });
    }
  }

  OpenSettings() {
    const modalRef = this.modalService.open(SettingsComponent, {
      size: 'xl',
      backdrop: 'static',
      scrollable: true
    });
    modalRef.componentInstance.title = 'Settings';
    modalRef.result.then(() => {
    });
  }
}
