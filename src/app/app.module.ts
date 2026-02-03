import { BrowserModule } from '@angular/platform-browser';
import { BrowserAnimationsModule } from '@angular/platform-browser/animations';
import { NgModule } from '@angular/core';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { AppRoutingModule } from './app-routing.module';
import { AppComponent } from './app.component';
import { SharedModule } from './shared/shared.module';
import { HttpClientModule, HTTP_INTERCEPTORS } from '@angular/common/http';
import { ToastrModule } from 'ngx-toastr';
import { NgxSpinnerModule } from 'ngx-spinner';
import { SpinnerInterceptor } from './shared/service/spinner-interceptor';
import { TokenInterceptor } from './shared/service/token-interceptor';
import { NgbDateParserFormatter, NgbModule } from '@ng-bootstrap/ng-bootstrap';
import { NgbDateCustomParserFormatter } from './shared/service/NgbDateCustomParserFormatter';
import { StatusChangeComponent } from './components/modals/status-change/status-change.component';
import { MailInvoiceComponent } from './components/modals/mail-invoice/mail-invoice.component';
import { MailVoucherComponent } from './components/modals/mail-voucher/mail-voucher.component';
import { TicketRefundComponent } from './components/modals/ticket-refund/ticket-refund.component';
import { NgSelectModule } from '@ng-select/ng-select';
import { ProcessTicketComponent } from './components/modals/process-ticket/process-ticket.component';
import { StatusReasonComponent } from './components/modals/ststus-reason/status-reason.component';
import { ChangeAgentPassComponent } from './components/modals/change-agent-pass/change-agent-pass.component';
import { FirsttripTicketComponent } from './components/modals/b2b-tickets/firsttrip/firsttrip-ticket.component';
import { ChangeEmployeePassComponent } from './components/modals/chanage-employee-pass/change-employee-pass.component';
import { TopupDeleteComponent } from './components/modals/topup-delete/topup-delete.component';
import { PartialRefundComponent } from './components/modals/partial-refund/partial-refund.component';
import { SplitPnrComponent } from './components/modals/split-pnr/split-pnr.component';
import { ChangeAccountNameComponent } from './components/modals/change-account-name/change-account-name.component';
import { ActionListStaticNames } from './shared/service/ActionListStaticNames';
import { ProcessTicketDirectComponent } from './components/modals/process-ticket-direct/process-ticket-direct.component';
import { ClientSettings } from "../settings/clientSettings";
import { ChatNewComponent } from './components/modals/chat-new/chat-new.component';
import { SettingsComponent } from './components/modals/settings/settings.component';
import { RoleWiseNotificationPermissionEntryComponent } from './components/modals/role-wise-notification-permission-entry/role-wise-notification-permission-entry.component';
import { DatePipe } from "@angular/common";
import { SecuritySettingsComponent } from './components/modals/security-settings/security-settings/security-settings.component';
import { DragDropModule } from '@angular/cdk/drag-drop';
import { ItemRearrangeComponent } from './components/b2b-customization/item/itemRearrange/itemRearrange.component';
import { InactivityModalComponent } from './components/modals/inactivity-modal/inactivity-modal.component';
import { ChangeEmployeeOTPDeliveryMethodComponent } from './components/modals/change-employee-otp-delivery-method/changeEmployeeOTPDeliveryMethod.component';
import { EditMenuActionsComponent } from './components/modals/edit-menu-actions/edit-menu-actions.component';
import { ChangeAgentEmailComponent } from './components/modals/change-agent-email/change-agent-email.component';
import { ChangeAgentEmailLogHistoryComponent } from './components/modals/change-agent-email-log-history/change-agent-email-log-history.component';
import { ChangeNameLogHistoryComponent } from './components/modals/change-name-log-history/change-name-log-history.component';
@NgModule({
  declarations: [
    AppComponent,
    StatusChangeComponent,
    MailInvoiceComponent,
    MailVoucherComponent,
    TicketRefundComponent,
    ProcessTicketComponent,
    StatusReasonComponent,
    ChangeAgentPassComponent,
    FirsttripTicketComponent,
    ChangeEmployeePassComponent,
    TopupDeleteComponent,
    ChangeAccountNameComponent,
    ProcessTicketDirectComponent,
    PartialRefundComponent,
    SplitPnrComponent,
    ChatNewComponent,
    SettingsComponent,
    RoleWiseNotificationPermissionEntryComponent,
    SecuritySettingsComponent,
    ItemRearrangeComponent,
    InactivityModalComponent,
    ChangeEmployeeOTPDeliveryMethodComponent,
    EditMenuActionsComponent,
    ChangeAgentEmailComponent,
    ChangeAgentEmailLogHistoryComponent,
    ChangeNameLogHistoryComponent,
    ChangeAgentEmailLogHistoryComponent, 
    ChangeNameLogHistoryComponent,
  ],
  imports: [
    BrowserAnimationsModule,
    BrowserModule.withServerTransition({ appId: 'serverApp' }),
    AppRoutingModule,
    SharedModule,
    HttpClientModule,
    FormsModule,
    NgbModule,
    ToastrModule.forRoot({
      timeOut: 2000,
      positionClass: 'toast-top-left',
      preventDuplicates: true,
      countDuplicates: true,
      maxOpened: 2,
      closeButton: false,
      easeTime: 500,
      enableHtml: false,
      progressBar: true,
      onActivateTick: true,
    }),
    NgxSpinnerModule,
    ReactiveFormsModule,
    NgSelectModule,
    DragDropModule
  ],
  providers: [
    { provide: HTTP_INTERCEPTORS, useClass: SpinnerInterceptor, multi: true },
    { provide: HTTP_INTERCEPTORS, useClass: TokenInterceptor, multi: true },
    { provide: NgbDateParserFormatter, useClass: NgbDateCustomParserFormatter },
    { provide: ActionListStaticNames },
    { provide: ClientSettings },
    { provide: DatePipe },
  ],
  bootstrap: [AppComponent]
})
export class AppModule {
}
