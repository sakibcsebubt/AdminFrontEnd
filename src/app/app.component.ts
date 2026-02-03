import { Component, HostListener } from '@angular/core';
import { CommonService } from './shared/service/common.service';
import { VERSION } from '@angular/core';
import { ClientSettings } from 'src/settings/clientSettings';
import { SignalrService } from "./shared/service/signalR.Service";

@Component({
  selector: 'app-root',
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.scss']
})
export class AppComponent {
  client: ClientSettings = new ClientSettings();
  clientInfo: any;
  title = 'multikart-backend';
  loading: boolean;
  favIcon: HTMLLinkElement = document.querySelector('#appIcon');
  appTitle: HTMLLinkElement = document.querySelector('#appTitle');

  @HostListener('click', ['$event']) onClick(e) {
    const target = document.getElementById('notification');
    const supportTarget = document.getElementById('support-notification');
    const transactionTarget = document.getElementById('transaction-notification');
    const bookingTarget = document.getElementById('booking-notification');
    const ticketingTarget = document.getElementById('ticketing-notification');
    const suspiciousActivityTarget = document.getElementById('suspicious-activity-notification');
    const reconciliationNotification = document.getElementById('reconciliation-notification');
    if (target) {
      if (!target.contains(e.target)) {
        this.signalRService.showPushNotificationList = false;
      }
    }
    if (supportTarget) {
      if (!supportTarget.contains(e.target)) {
        this.signalRService.showSupportNotificationList = false;
      }
    }
    if (transactionTarget) {
      if (!transactionTarget.contains(e.target)) {
        this.signalRService.showTransactionNotificationList = false;
      }
    }
    if (bookingTarget) {
      if (!bookingTarget.contains(e.target)) {
        this.signalRService.showBookingNotificationList = false;
      }
    }
    if (ticketingTarget) {
      if (!ticketingTarget.contains(e.target)) {
        this.signalRService.showTicketingNotificationList = false;
      }
    }
    if (suspiciousActivityTarget) {
      if (!suspiciousActivityTarget.contains(e.target)) {
        this.signalRService.showSuspiciousActivityNotificationList = false;
      }
    }
    if (reconciliationNotification) {
      if (!reconciliationNotification.contains(e.target)) {
        this.signalRService.showReconciliationNotificationList = false;
      }
    }
  }

  constructor(
    private loaderService: CommonService,
    private signalRService: SignalrService,
  ) {
    this.clientInfo = this.client.getClientInfo();
    this.favIcon.href = this.clientInfo.faviconName;
    this.appTitle.innerHTML = this.clientInfo.title;
    this.loaderService.isLoading.subscribe((v) => {
      this.loading = v;
      //console.log(this.loading, 'llllllllllllllllllllll');
    });
  }
}
