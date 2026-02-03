import { NgModule } from '@angular/core';
import { CommonModule, DatePipe, DecimalPipe } from '@angular/common';
import { ApiManagementRoutingModule } from './api-management-routing.module';
import { ApitypeListComponent } from './apitype-list/apitype-list.component';
import { ApitypeEntryComponent } from './apitype-entry/apitype-entry.component';
import { NgbModule } from '@ng-bootstrap/ng-bootstrap';
import { Ng2SmartTableModule } from 'ng2-smart-table';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { AirlineListComponent } from './airline-list/airline-list.component';
import { AirlineEntryComponent } from './airline-entry/airline-entry.component';
import { AirportListComponent } from './airport-list/airport-list.component';
import { AirportEntryComponent } from './airport-entry/airport-entry.component';
import { ApiinfoListComponent } from './apiinfo-list/apiinfo-list.component';
import { ApiinfoEntryComponent } from './apiinfo-entry/apiinfo-entry.component';
import { NgSelectModule } from '@ng-select/ng-select';
import { ApicredentialListComponent } from './apicredential-list/apicredential-list.component';
import { ApicredentialEntryComponent } from './apicredential-entry/apicredential-entry.component';
import { AirlineblockListComponent } from './airlineblock-list/airlineblock-list.component';
import { AirlineblockEntryComponent } from './airlineblock-entry/airlineblock-entry.component';
import { UserapiListComponent } from './userapi-list/userapi-list.component';
import { UserapiEntryComponent } from './userapi-entry/userapi-entry.component';
import { AirlogListComponent } from './airlog-list/airlog-list.component';
import { AirlogEntryComponent } from './airlog-entry/airlog-entry.component';
import { CategoryEntryComponent } from './category-entry/category-entry.component';
import { CategoryListComponent } from './category-list/category-list.component';
import { ZoneListComponent } from './zone-list/zone-list.component';
import { ZoneEntryComponent } from './zone-entry/zone-entry.component';
import { AgentinfoListComponent } from './agentinfo-list/agentinfo-list.component';
import { AgentinfoEntryComponent } from './agentinfo-entry/agentinfo-entry.component';
import { AccountmanagerListComponent } from './accountmanager-list/accountmanager-list.component';
import { AccountmanagerEntryComponent } from './accountmanager-entry/accountmanager-entry.component';
import { PaymentgatewayListComponent } from './paymentgateway-list/paymentgateway-list.component';
import { PaymentgatewayEntryComponent } from './paymentgateway-entry/paymentgateway-entry.component';
import { AgentinfoChargesComponent } from './agentinfo-charges/agentinfo-charges.component';
import { AgentinfoServicesComponent } from './agentinfo-services/agentinfo-services.component';
import { AirlineallowListComponent } from './airlineallow-list/airlineallow-list.component';
import { AirlineallowEntryComponent } from './airlineallow-entry/airlineallow-entry.component';
import { VendorconfigComponent } from './vendorconfig/vendorconfig.component';
import { AirportblockListComponent } from './airportblock-list/airportblock-list.component';
import { AirportblockEntryComponent } from './airportblock-entry/airportblock-entry.component';
import { NoticeListComponent } from './notice-list/notice-list.component';
import { NoticeEntryComponent } from './notice-entry/notice-entry.component';
import { HttpClientModule } from '@angular/common/http';
import { AngularEditorModule } from '@kolkov/angular-editor';
import { NoticeViewComponent } from './notice-view/notice-view.component';
import { EmailtemplateListComponent } from './emailtemplate-list/emailtemplate-list.component';
import { EmailtemplateEntryComponent } from './emailtemplate-entry/emailtemplate-entry.component';
import { CurrencyconversionListComponent } from './currencyconversion-list/currencyconversion-list.component';
import { CurrencyconversionEntryComponent } from './currencyconversion-entry/currencyconversion-entry.component';
import { CurrencyconversionHistoryComponent } from './currencyconversion-history/currencyconversion-history.component';
import { AdminpinListComponent } from './adminpin-list/adminpin-list.component';
import { AdminpinEntryComponent } from './adminpin-entry/adminpin-entry.component';
import { AutocompleteLibModule } from 'angular-ng-autocomplete';
import { AgentBalanceListComponent } from './agentbalance-list/agent-balance-list.component';
import { AgentBalanceDepositComponent } from './agentbalance-deposit/agent-balance-deposit.component';
import { DefaultmarkupListComponent } from './defaultmarkup-list/defaultmarkup-list.component';
import { DefaultmarkupEntryComponent } from './defaultmarkup-entry/defaultmarkup-entry.component';
import { DynamicmarkupListComponent } from './dynamicmarkup-list/dynamicmarkup-list.component';
import { DynamicmarkupEntryComponent } from './dynamicmarkup-entry/dynamicmarkup-entry.component';
import { SupportListComponent } from './support-list/support-list.component';
import { SupportReplayComponent } from './support-replay/support-replay.component';
import { BankaccountListComponent } from './bankaccount-list/bankaccount-list.component';
import { BankaccountEntryComponent } from './bankaccount-entry/bankaccount-entry.component';
import { MarqueeListComponent } from './marquee-list/marquee-list.component';
import { MarqueeEntryComponent } from './marquee-entry/marquee-entry.component';
import { NgxPaginationModule } from 'ngx-pagination';
import { ApicommissionmatrixEntryComponent } from './apicommissionmatrix-entry/apicommissionmatrix-entry.component';
import { ApicommissionmatrixListComponent } from './apicommissionmatrix-list/apicommissionmatrix-list.component';
import { ManualBookingEntryComponent } from './manualbooking-entry/manual-booking-entry.component';
import { ManualbookingListComponent } from './manualbooking-list/manualbooking-list.component';
import { ManualbookingStep1Component } from './manualbooking-step1/manualbooking-step1.component';
import { ManualbookingImportComponent } from './manualbooking-import/manualbooking-import.component';
import { UserapiFromagentEntryComponent } from './userapi-fromagent-entry/userapi-fromagent-entry.component';
import { AgentinfoHistoryComponent } from './agentinfo-history/agentinfo-history.component';
import { AgentinfoDetailsComponent } from './agentinfo-details/agentinfo-details.component';
import { FlightsearchlogListComponent } from './flightsearchlog-list/flightsearchlog-list.component';
import { SmstemplateListComponent } from './smstemplate-list/smstemplate-list.component';
import { SmstemplateEntryComponent } from './smstemplate-entry/smstemplate-entry.component';
import { ApiuserEntryComponent } from './apiuser-entry/apiuser-entry.component';
import { ApiuserListComponent } from './apiuser-list/apiuser-list.component';
import { PopupmassageListComponent } from './popupmassage-list/popupmassage-list.component';
import { PopupMassageEntryComponent } from './popupmassage-entry/popupmassage-entry.component';
import { TopupstatuslogHistoryComponent } from './topupstatuslog-history/topupstatuslog-history.component';
import { AgentImbalanceListComponent } from './agent-imbalance-list/agent-imbalance-list.component';
import { AgentImbalanceTransactionEntryComponent } from './agent-imbalance-transaction-entry/agent-imbalance-transaction-entry.component';
import { AgentbalanceListFTComponent } from './agentbalance-list-ft/agentbalance-list-ft.component';
import { CashbackListComponent } from './cashback-list/cashback-list.component';
import { PushNotificationConfigComponent } from './push-notification-config/push-notification-config.component';
import { AgentPasswordResetComponent } from './agent-password-reset/agent-password-reset.component';
import { History2faComponent } from "./agentinfo-list/history-2fa/history-2fa.component";
import { HaltStatusLogsComponent } from './agentinfo-list/haltstatus-logs/haltstatus-logs.component';
import { SubAgentPermissionLogComponent } from './agentinfo-history/subagentpermission-log/subagentpermission-log/subagentpermission-log.component';
import { AgentUploadedFileView } from './agentinfo-list/agent-uploaded-file-view/agent-uploaded-file-view.component';
import { AirlineAllowListHistoryComponet } from './airlineallow-list/airlineallow-list-history/airlineallow-list-history.component';
import { ActionListHistoryComponent } from '../menus/action-list/action-list-history/action-list-history.component';
import { DepartmentsHistoryComponent } from '../users/departments/department-history/departments-history.component';
import { DesignationHistoryComponent } from '../users/designation/designation-history/designation-history.component';
import { GroupHistoryComponent } from '../users/groups/groups-history/groups-history.component';
import { ApiTypeListHistoryComponent } from '../apimanagement/apitype-list/apitype-list-history/apitype-list-history.component';
import { AccountManagerListHistoryComponent } from '../apimanagement/accountmanager-list/accountmanager-list-history/accountmanager-list-history.component';
import { CategoryListHistoryComponent } from '../apimanagement/category-list/category-list-history/category-list-history.component';
import { ZoneListHistoryComponent } from './zone-list/zone-list-history/zone-list-history.component';
import { AirlineBlockListHistoryComponet } from './airlineblock-list/airlineblock-list-history/airlineblock-list-history.component';
import { KnowBeforeYouGoComponent } from './knowBeforeYouGo-list/knowBeforeYouGo-list.component';
import { knowBeforeYouGoEntryComponent } from './knowBeforeYouGo-entry/knowBeforeYouGo-entry.component';
import { KnowBeforeYouGoListHistoryComponent } from './knowBeforeYouGo-list/knowBeforeYouGo-list-history/knowBeforeYouGo-list-history.component';

import { PaymentGatewayV2Component } from './payment-gateway-v2/payment-gateway-v2.component';
import { ShiftAgentsToAnotherManagerComponent } from './accountmanager-list/shift-agents/shift-agents.component';
import { IrregularAgentListComponent } from './irregular-agent-list/irregular-agent-list.component';
import { AgentStaffInfoListComponent } from './agentinfo-list/agentstaffinfo-list/agentstaffinfo-list.component';
import { HistoryOTPMethodChangeComponent } from './agentinfo-list/history-otp-method-change/history-otp-method-change.component';
import { HistoryLocationRequiredLogComponent } from './agentinfo-list/history-location_required/history-location_required.component';
import { ApicommisionmatrixLogComponent } from './apicommisionmatrix-log/apicommisionmatrix-log.component';
import { UserApiListLogComponent } from './userapi-list/userapi-list-log-modal/userapi-list-log.component';
import { AgentBalanceHoldComponent } from './agent-balance-hold/agent-balance-hold.component';
import { ChangeAgentPassLogHistoryComponent } from '../modals/change-agent-pass-log-history/change-agent-pass-log-history.component';
import { HistoryTicketIssueOtpChangeComponent } from './agentinfo-list/history-ticket-issue-otp-change/history-otp-method-change.component';
import { OnlineDepositApproveListComponent } from '../online-deposit-approve-list/online-deposit-approve-list.component';
import { MakeReceiptViewComponent } from './make-receipt-view/make-receipt-view.component';
import { AgentActionComponent } from './agent-action/agent-action.component';
import { AgentinfoHaltComponent } from './agentinfo-halt/agentinfo-halt.component';
import { TopupRequestApprovalListComponent } from './topuprequestapproval-list/topuprequestapproval-list.component';
import { AgentbalanceOnlineDepositComponent } from './agentbalance-online-deposit/agentbalance-online-deposit.component';

@NgModule({

  declarations: [
    ApitypeListComponent,
    ApitypeEntryComponent,
    AirlineListComponent,
    AirlineEntryComponent,
    AirportListComponent,
    AirportEntryComponent,
    ApiinfoListComponent,
    ApiinfoEntryComponent,
    ApicredentialListComponent,
    ApicredentialEntryComponent,
    AirlineblockListComponent,
    AirlineblockEntryComponent,
    UserapiListComponent,
    UserapiEntryComponent,
    AirlogListComponent,
    AirlogEntryComponent,
    CategoryEntryComponent,
    CategoryListComponent,
    ZoneListComponent,
    ZoneEntryComponent,
    AgentinfoListComponent,
    AgentinfoEntryComponent,
    AccountmanagerListComponent,
    AccountmanagerEntryComponent,
    PaymentgatewayListComponent,
    PaymentgatewayEntryComponent,
    AgentinfoChargesComponent,
    AgentinfoServicesComponent,
    AirlineallowListComponent,
    AirlineallowEntryComponent,
    VendorconfigComponent,
    AirportblockListComponent,
    AirportblockEntryComponent,
    NoticeListComponent,
    NoticeEntryComponent,
    NoticeViewComponent,
    EmailtemplateListComponent,
    EmailtemplateEntryComponent,
    CurrencyconversionListComponent,
    CurrencyconversionEntryComponent,
    CurrencyconversionHistoryComponent,
    AdminpinListComponent,
    AdminpinEntryComponent,
    AgentBalanceListComponent,
    AgentBalanceDepositComponent,
    DefaultmarkupListComponent,
    DefaultmarkupEntryComponent,
    DynamicmarkupListComponent,
    DynamicmarkupEntryComponent,
    SupportListComponent,
    SupportReplayComponent,
    BankaccountListComponent,
    BankaccountEntryComponent,
    MarqueeListComponent,
    MarqueeEntryComponent,
    ApicommissionmatrixEntryComponent,
    ApicommissionmatrixListComponent,
    ManualBookingEntryComponent,
    ManualbookingListComponent,
    ManualbookingStep1Component,
    ManualbookingImportComponent,
    UserapiFromagentEntryComponent,
    AgentinfoHistoryComponent,
    AgentinfoDetailsComponent,
    FlightsearchlogListComponent,
    SmstemplateListComponent,
    SmstemplateEntryComponent,
    ApiuserEntryComponent,
    ApiuserListComponent,
    PopupmassageListComponent,
    PopupMassageEntryComponent,
    TopupstatuslogHistoryComponent,
    AgentImbalanceListComponent,
    AgentImbalanceTransactionEntryComponent,
    AgentbalanceListFTComponent,
    CashbackListComponent,
    PushNotificationConfigComponent,
    AgentPasswordResetComponent,
    History2faComponent,
    HaltStatusLogsComponent,
    SubAgentPermissionLogComponent,
    AgentUploadedFileView,
    AirlineAllowListHistoryComponet,
    ActionListHistoryComponent,
    DepartmentsHistoryComponent,
    DesignationHistoryComponent,
    GroupHistoryComponent,
    ApiTypeListHistoryComponent,
    AccountManagerListHistoryComponent,
    CategoryListHistoryComponent,
    ZoneListHistoryComponent,
    AirlineBlockListHistoryComponet,
    PaymentGatewayV2Component,
    ShiftAgentsToAnotherManagerComponent,
    KnowBeforeYouGoComponent,
    knowBeforeYouGoEntryComponent,
    KnowBeforeYouGoListHistoryComponent,
    PaymentGatewayV2Component,
    IrregularAgentListComponent,
    AgentStaffInfoListComponent,
    HistoryOTPMethodChangeComponent,
    HistoryLocationRequiredLogComponent,
    ApicommisionmatrixLogComponent,
    UserApiListLogComponent,
    AgentBalanceHoldComponent,
    ChangeAgentPassLogHistoryComponent,
    HistoryTicketIssueOtpChangeComponent,
    OnlineDepositApproveListComponent,
    MakeReceiptViewComponent,
    AgentActionComponent,
    AgentinfoHaltComponent,
    TopupRequestApprovalListComponent,
    AgentbalanceOnlineDepositComponent
  ],
  imports: [
    CommonModule,
    NgbModule,
    Ng2SmartTableModule,
    ReactiveFormsModule,
    ApiManagementRoutingModule,
    NgSelectModule,
    HttpClientModule,
    AngularEditorModule,
    AutocompleteLibModule,
    NgxPaginationModule,
    FormsModule,
  ],
  providers: [DatePipe, DecimalPipe],
})
export class ApiManagementModule {
}
