import { Injectable } from '@angular/core';
import * as signalR from '@microsoft/signalr';
import { environment } from '../../../environments/environment';
import { NotificationService } from './notification.service';
import { Howl } from 'howler';
import { CommonService } from './common.service';
import { NotificationStaticNames } from '../NotificationStaticNames';
import { Router } from '@angular/router';
import { ClientSettings } from '../../../settings/clientSettings';
import { Subject } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class SignalrService {
  public pushNotificationData?: any[];
  public unreadNotifications?: any[];
  public unreadNotificationsForPopup?: any[];
  public NotificationCount = '0';
  public OriginalNotificationCount = 0;
  private pushNotificationHubConnection: any;
  private b2bActivityHubConnection: any;
  public numberOfCurrentlyActiveB2bAgent = 0;
  public currentlyActiveB2bAgents: any[] = [];
  public showPushNotificationList = false;
  lowApiBalance = false;
  client: ClientSettings = new ClientSettings();
  clientInfo: any;
  last20SupportNotification: any[] = [];
  supportNotificationCount = '0';
  OriginalSupportNotificationCount = 0;
  showSupportNotificationList = false;
  activeNotificationList = '';

  last20TransactionNotification: any[] = [];
  TransactionNotificationCount = '0';
  OriginalTransactionNotificationCount = 0;
  showTransactionNotificationList = false;

  last20BookingNotification: any[] = [];
  BookingNotificationCount = '0';
  OriginalBookingNotificationCount = 0;
  showBookingNotificationList = false;
  // reconciliation
  last20ReconciliationNotification: any[] = [];
  ReconciliationNotificationCount = '0';
  OriginalReconciliationNotificationCount = 0;
  showReconciliationNotificationList = false;

  last20TicketingNotification: any[] = [];
  TicketingNotificationCount = '0';
  OriginalTicketingNotificationCount = 0;
  showTicketingNotificationList = false;

  last20SuspiciousActivityNotification: any[] = [];
  SuspiciousActivityNotificationCount = '0';
  OriginalSuspiciousActivityNotificationCount = 0;
  showSuspiciousActivityNotificationList = false;

  currentSupportId = new Subject<string>();
  notificationReadCycle = new Subject<boolean>();

  notificationSoundSetting: any;

  constructor(public notificationService: NotificationService,
    public commonService: CommonService,
    private router: Router,
  ) {
    this.clientInfo = this.client.getClientInfo();
    this.currentSupportId.next('0');
    this.notificationReadCycle.next(false);
  }

  public startPushNotificationConnection = async () => {
    const token = JSON.parse(localStorage.getItem('authModel'));
    this.pushNotificationHubConnection = new signalR.HubConnectionBuilder()
      .withUrl(environment.notificationnegotiation, { accessTokenFactory: () => token.token })
      .withAutomaticReconnect()
      .configureLogging(signalR.LogLevel.Information)
      .build();
    await this.pushNotificationHubConnection.start()
      .then(() => console.log('push notification connection started'))
      // .then(() => this.GetConnectionId())
      .catch((err: any) => console.log('Error while starting connection: ' + err));
  }

  // get chart data server to client load event
  public NotificationListener: any = () => {
    this.pushNotificationHubConnection.on('notification', (data: any) => {
      if (data.message && data.message.trim() !== '' && data.type === NotificationStaticNames.SuspiciousActivity) {
        this.notificationService.showSuspiciousActivityNotification(data.message, data.title);
        this.NotificationCount = (this.OriginalNotificationCount + 1) > 99 ? '99+'
          : (Number(this.OriginalNotificationCount) + 1).toString();
      }

      if (data.message && data.message.trim() !== '' && data.type !== NotificationStaticNames.SuspiciousActivity) {
        this.notificationService.showNotification(data.message, data.title);
        this.NotificationCount = (this.OriginalNotificationCount + 1) > 99 ? '99+'
          : (Number(this.OriginalNotificationCount) + 1).toString();
      }

      this.playSound(data.type);
      setTimeout(() => {
        this.incrementCount({
          noticeType: data.type,
          reference: data.reference
        });
      }, 2000);

      if (data.type === NotificationStaticNames.ApiBalanceLow) {
        this.lowApiBalance = true;
      }
    });
  }

  public GetTop20LatestNotification = () => {
    this.commonService.getData(environment.top20LatestNotification).subscribe(res => {
      if (res.data) {
        this.pushNotificationData = res.data;
        this.unreadNotificationsForPopup = res.data.unreadNotifications;
        this.NotificationCount = res.data.unreadCount > 99 ? '99+' : res.data.unreadCount;
        this.OriginalNotificationCount = Number(res.data.unreadCount);
      }
    });
  }

  public GetTop20SupportNotification = () => {
    this.commonService.getData(environment.last20Notification + '/' + NotificationStaticNames.NotificationCategorySupport)
      .subscribe(res => {
        if (res.data) {
          this.last20SupportNotification = res.data.unreadNotifications;
          this.supportNotificationCount = res.data.unreadCount > 99 ? '99+' : res.data.unreadCount;
          this.OriginalSupportNotificationCount = Number(res.data.unreadCount);
        }
      });
  }

  public GetTop20TransactionNotification = () => {
    this.commonService.getData(environment.last20Notification + '/' + NotificationStaticNames.NotificationCategoryTransaction)
      .subscribe(res => {
        if (res.data) {
          this.last20TransactionNotification = res.data.unreadNotifications;
          this.TransactionNotificationCount = res.data.unreadCount > 99 ? '99+' : res.data.unreadCount;
          this.OriginalTransactionNotificationCount = Number(res.data.unreadCount);
        }
      });
  }

  public GetTop20BookingNotification = () => {
    this.commonService.getData(environment.last20Notification + '/' + NotificationStaticNames.NotificationCategoryBooking)
      .subscribe(res => {
        if (res.data) {
          //debugger
          this.last20BookingNotification = res.data.unreadNotifications;
          this.BookingNotificationCount = res.data.unreadCount > 99 ? '99+' : res.data.unreadCount;
          this.OriginalBookingNotificationCount = Number(res.data.unreadCount);
        }
      });
  }

  public GetTop20ReconciliationNotification = () => {
    this.commonService.getData(environment.last20Notification + '/' + NotificationStaticNames.NotificationCategoryReconciliation)
      .subscribe(res => {
        if (res.data) {
          this.last20ReconciliationNotification = res.data.unreadNotifications;
          this.ReconciliationNotificationCount = res.data.unreadCount > 99 ? '99+' : res.data.unreadCount;
          this.OriginalReconciliationNotificationCount = Number(res.data.unreadCount);
        }
      });
  }

  public GetTop20SuspiciousActivityNotification() {
    this.commonService.getData(environment.last20Notification + '/' + NotificationStaticNames.NotificationCategorySuspiciousActivity)
      .subscribe(response => {
        if (response.data) {
          this.last20SuspiciousActivityNotification = response.data.unreadNotifications;
          this.SuspiciousActivityNotificationCount = response.data.unreadCount > 99 ? '99+' : response.data.unreadCount;
          this.OriginalSuspiciousActivityNotificationCount = Number(response.data.unreadCount);
        }
      })
  }

  public GetTop20TicketNotification = () => {
    this.commonService.getData(environment.last20Notification + '/' + NotificationStaticNames.NotificationCategoryTicketing)
      .subscribe(res => {
        if (res.data) {
          this.last20TicketingNotification = res.data.unreadNotifications;
          this.TicketingNotificationCount = res.data.unreadCount > 99 ? '99+' : res.data.unreadCount;
          this.OriginalTicketingNotificationCount = Number(res.data.unreadCount);
        }
      });
  }

  RedirectToPage(data) {
    console.log("PRINT = ", data)

    this.HideNotifications();
    if (data.isResolved) {
      this.notificationService.showInfo('This Request Has Already Been Resolved', 'No Action Required');
    } else {
      switch (data.noticeType) {
        case (NotificationStaticNames.TopupRequested):
          this.router.navigate(['/apis/agentbalance-list/0']).then(() => {
          });
          break;
        case (NotificationStaticNames.TopupApprooved):
          this.router.navigate(['/apis/agentbalance-list/1']).then(() => {
          });
          break;
        case (NotificationStaticNames.TopupRejected):
          this.router.navigate(['/apis/agentbalance-list/3']).then(() => {
          });
          break;
        case (NotificationStaticNames.BookingConfirmed):
        case (NotificationStaticNames.BookingFailed):
        case (NotificationStaticNames.BookingCancelled):
        case (NotificationStaticNames.BookingExpired):
        case (NotificationStaticNames.TicketConfirmed):
        case (NotificationStaticNames.ManualTicketCreated):
        case (NotificationStaticNames.TicketReIssued):
        case (NotificationStaticNames.TicketImported):
          this.router.navigate(['/reports/ticketdetails/' + data.reference + '/Confirmed']).then(() => {
          });
          break;
        case (NotificationStaticNames.ManualBookingCreated):
          this.router.navigate(['/apis/manualbooking-list']).then(() => {
          });
          break;
        case (NotificationStaticNames.TicketCancelled):
          this.router.navigate(['/reports/ticketdetails-cancel/' + data.reference]).then(() => {
          });
          break;
        case (NotificationStaticNames.TicketVoid):
          this.router.navigate(['/reports/ticketdetails/' + data.reference + '/Void']).then(() => {
          });
          break;
        case (NotificationStaticNames.TicketFailed):
          this.router.navigate(['/reports/ticketdetails/' + data.reference + '/Ordered']).then(() => {
          });
          break;
        case (NotificationStaticNames.SupportRaised):
          this.router.navigate(['/apis/support-list']).then(() => {
          });
          break;
        case (NotificationStaticNames.ReconciliationMismatch):
          this.router.navigate(['/reconciliation/view-mismatch/' + data.reference]).then(() => {
          });
          break;
        case (NotificationStaticNames.ReconciliationSupplierMismatch):
          this.router.navigate(['/reconciliation/view-supplier-mismatch/' + data.reference]).then(() => {
          });
          break;
        default:
          this.notificationService.showInfo('We could not find any necessary action to perform', 'Action not specified');
          break;
      }
    }
    if (!data.isRead) {
      this.commonService.putData(environment.makeNotificationRead + '/' + data.id, null)
        .subscribe(() => {
          this.GetTop20LatestNotification();
          this.incrementCount(data, true);
          this.notificationReadCycle.next(!this.notificationReadCycle);
        });
    }
  }

  GetClass(type): string {
    switch (type) {
      case (NotificationStaticNames.TopupRequested):
      case (NotificationStaticNames.TopupApprooved):
      case (NotificationStaticNames.TopupRejected):
      case (NotificationStaticNames.ApiBalanceLow):
        return 'fa fa-money';
      case (NotificationStaticNames.BookingConfirmed):
      case (NotificationStaticNames.BookingFailed):
      case (NotificationStaticNames.BookingCancelled):
      case (NotificationStaticNames.BookingExpired):
      case (NotificationStaticNames.ManualBookingCreated):
      case (NotificationStaticNames.ManualBookingFailed):
      case (NotificationStaticNames.CashBackNotAdded):
        return 'fa fa-bookmark-o ';
      case (NotificationStaticNames.ManualTicketCreated):
      case (NotificationStaticNames.TicketConfirmed):
      case (NotificationStaticNames.TicketVoid):
      case (NotificationStaticNames.ManualTicketFailed):
      case (NotificationStaticNames.TicketFailed):
      case (NotificationStaticNames.TicketReIssued):
      case (NotificationStaticNames.TicketImported):
      case (NotificationStaticNames.TicketCancelled):
        return 'fa fa-ticket';
      case (NotificationStaticNames.SupportRaised):
      case (NotificationStaticNames.SupportReplied):
        return 'fa fa-medkit';
      case (NotificationStaticNames.SuspiciousActivity):
        return 'fa fa-exclamation-triangle';
      default:
        return 'fa fa-user-secret';
    }
  }

  GetTextColor(type): string {
    switch (type) {
      case (NotificationStaticNames.TopupRequested):
      case (NotificationStaticNames.ManualBookingCreated):
      case (NotificationStaticNames.ManualTicketCreated):
      case (NotificationStaticNames.SupportRaised):
        return 'text-info';
      case (NotificationStaticNames.TopupApprooved):
      case (NotificationStaticNames.BookingConfirmed):
      case (NotificationStaticNames.TicketReIssued):
      case (NotificationStaticNames.TicketImported):
      case (NotificationStaticNames.SupportReplied):
      case (NotificationStaticNames.TicketConfirmed):
        return 'text-success';
      case (NotificationStaticNames.TopupRejected):
      case (NotificationStaticNames.BookingCancelled):
      case (NotificationStaticNames.BookingFailed):
      case (NotificationStaticNames.TicketFailed):
      case (NotificationStaticNames.TicketCancelled):
      case (NotificationStaticNames.ApiBalanceLow):
      case (NotificationStaticNames.CashBackNotAdded):
        return 'text-danger';
      case (NotificationStaticNames.SuspiciousActivity):
        return 'text-danger';
      default:
        return 'text-primary';
    }
  }

  public startB2bActivityMonitoringConnection = () => {
    const token = JSON.parse(localStorage.getItem('authModel'));
    this.b2bActivityHubConnection = new signalR.HubConnectionBuilder()
      .withUrl(environment.b2bActivityNegotiation, { accessTokenFactory: () => token.token })
      .withAutomaticReconnect()
      .configureLogging(signalR.LogLevel.Information)
      .build();
    this.b2bActivityHubConnection.start()
      .then(() => {
        console.log('b2b activity monitor connection started');
        this.commonService.getData(environment.pokeServerForB2bActivity).subscribe();
      })
      // .then(() => this.GetConnectionId())
      .catch((err: any) => console.log('Error while starting b2b activity monitoring connection: ' + err));
  }

  public B2BActivityListener: any = () => {
    this.b2bActivityHubConnection.on('b2bactivity', (data: any) => {
      this.numberOfCurrentlyActiveB2bAgent = data.data.totalConnected;
      this.currentlyActiveB2bAgents = data.data.agentList;
    });
  }

  playSound(type) {
    if ((this.notificationSoundSetting?.playSound ?? true) === true) {
      switch (type) {
        case (NotificationStaticNames.TopupRequested):
        case (NotificationStaticNames.TicketVoid):
        case (NotificationStaticNames.TicketReIssued):
        case (NotificationStaticNames.TicketImported):
        case (NotificationStaticNames.SupportRaised):
        case (NotificationStaticNames.ManualBookingCreated):
        case (NotificationStaticNames.BookingExpired):
          this.play('../../../assets/sound/' + (this.notificationSoundSetting?.generalSoundCode ?? this.clientInfo.generalNotificationSound).toString() + '.mp3');
          break;
        case (NotificationStaticNames.TopupApprooved):
        case (NotificationStaticNames.BookingConfirmed):
        case (NotificationStaticNames.SupportReplied):
        case (NotificationStaticNames.ManualTicketCreated):
        case (NotificationStaticNames.TicketConfirmed):
          this.play('../../../assets/sound/' + (this.notificationSoundSetting?.successSoundCode ?? this.clientInfo.successNotificationSound).toString() + '.mp3');
          break;
        case (NotificationStaticNames.TopupRejected):
        case (NotificationStaticNames.BookingFailed):
        case (NotificationStaticNames.BookingCancelled):
        case (NotificationStaticNames.ManualBookingFailed):
        case (NotificationStaticNames.ManualTicketFailed):
        case (NotificationStaticNames.TicketFailed):
        case (NotificationStaticNames.TicketCancelled):
        case (NotificationStaticNames.ApiBalanceLow):
          this.play('../../../assets/sound/' + (this.notificationSoundSetting?.failSoundCode ?? this.clientInfo.failedNotificationSound).toString() + '.mp3');
          break;
        default:
          this.play('../../../assets/sound/' + (this.notificationSoundSetting?.generalSoundCode ?? this.clientInfo.generalNotificationSound).toString() + '.mp3');
          break;
      }
    }
  }

  play(src: string) {
    const sound = new Howl({
      src: [src]
    });
    sound.play();
  }

  incrementCount(data, decrement = false) {
    const type = data.noticeType;

    this.NotificationCount = (this.OriginalNotificationCount - (decrement === true ? 1 : -1)) > 99 ? '99+'
      : (Number(this.OriginalNotificationCount) - (decrement === true ? 1 : -1)).toString();
    this.OriginalNotificationCount += 1;

    switch (type) {
      case (NotificationStaticNames.SupportRaised):
      case (NotificationStaticNames.SupportReplied):
        this.currentSupportId.next(data.reference);
        this.supportNotificationCount = (this.OriginalSupportNotificationCount - (decrement === true ? 1 : -1)) > 99 ? '99+'
          : (Number(this.OriginalSupportNotificationCount) - (decrement === true ? 1 : -1)).toString();
        this.OriginalSupportNotificationCount += 1;
        break;
      case (NotificationStaticNames.TopupRequested):
      case (NotificationStaticNames.TopupApprooved):
      case (NotificationStaticNames.TopupRejected):
      case (NotificationStaticNames.ApiBalanceLow):
      case (NotificationStaticNames.CashBackAdded):
      case (NotificationStaticNames.CashBackNotAdded):
      case (NotificationStaticNames.Refund):
      case (NotificationStaticNames.Invoice):
      case (NotificationStaticNames.ReissueCharge):
      case (NotificationStaticNames.ReversePayment):
        this.TransactionNotificationCount = (this.OriginalTransactionNotificationCount - (decrement === true ? 1 : -1)) > 99 ? '99+'
          : (Number(this.OriginalTransactionNotificationCount) - (decrement === true ? 1 : -1)).toString();
        this.OriginalTransactionNotificationCount += 1;
        break;
      case (NotificationStaticNames.BookingConfirmed):
      case (NotificationStaticNames.BookingFailed):
      case (NotificationStaticNames.BookingCancelled):
      case (NotificationStaticNames.BookingExpired):
      case (NotificationStaticNames.ManualBookingCreated):
      case (NotificationStaticNames.ManualBookingFailed):
        this.BookingNotificationCount = (this.OriginalBookingNotificationCount - (decrement === true ? 1 : -1)) > 99 ? '99+'
          : (Number(this.OriginalBookingNotificationCount) - (decrement === true ? 1 : -1)).toString();
        this.OriginalBookingNotificationCount += 1;
        break;
      case (NotificationStaticNames.TicketConfirmed):
      case (NotificationStaticNames.TicketFailed):
      case (NotificationStaticNames.TicketCancelled):
      case (NotificationStaticNames.TicketVoid):
      case (NotificationStaticNames.ManualTicketCreated):
      case (NotificationStaticNames.ManualTicketFailed):
      case (NotificationStaticNames.TicketImported):
      case (NotificationStaticNames.TicketReIssued):

        this.TicketingNotificationCount = (this.OriginalTicketingNotificationCount - (decrement === true ? 1 : -1)) > 99 ? '99+'
          : (Number(this.OriginalTicketingNotificationCount) - (decrement === true ? 1 : -1)).toString();
        this.OriginalTicketingNotificationCount += 1;
        break;

      case (NotificationStaticNames.SuspiciousActivity):
        this.SuspiciousActivityNotificationCount = (this.OriginalSuspiciousActivityNotificationCount - (decrement === true ? 1 : -1)) > 99 ? '99+'
          : (Number(this.OriginalSuspiciousActivityNotificationCount) - (decrement === true ? 1 : -1)).toString();
        console.log('SuspiciousActivity', this.SuspiciousActivityNotificationCount);
        console.log('Original SuspiciousActivity', this.OriginalSuspiciousActivityNotificationCount);
        this.OriginalSuspiciousActivityNotificationCount += 1;
        break;
      case (NotificationStaticNames.ReconciliationMismatch):
        this.ReconciliationNotificationCount = (this.OriginalReconciliationNotificationCount - (decrement === true ? 1 : -1)) > 99 ? '99+'
          : (Number(this.OriginalReconciliationNotificationCount) - (decrement === true ? 1 : -1)).toString();
        this.OriginalReconciliationNotificationCount += 1;
        break;
    }
  }

  HideNotifications() {
    this.showReconciliationNotificationList = false;
    this.showPushNotificationList = false;
    this.showSupportNotificationList = false;
    this.showTransactionNotificationList = false;
    this.showBookingNotificationList = false;
    this.showTicketingNotificationList = false;
    this.showSuspiciousActivityNotificationList = false;
  }

  getNotificationSoundSetting() {
    this.commonService.getData(environment.insertOrUpdateNotificationSettings)
      .subscribe((res: any) => {
        if (res.isSuccess === true) {
          this.notificationSoundSetting = res.data;
        }
      })
  }
}
