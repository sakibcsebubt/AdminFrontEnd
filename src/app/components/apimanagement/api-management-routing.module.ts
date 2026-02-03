import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { AuthGuard } from 'src/app/auth.guard';
import { AccountmanagerEntryComponent } from './accountmanager-entry/accountmanager-entry.component';
import { AccountmanagerListComponent } from './accountmanager-list/accountmanager-list.component';
import { AdminpinEntryComponent } from './adminpin-entry/adminpin-entry.component';
import { AdminpinListComponent } from './adminpin-list/adminpin-list.component';
import { AgentBalanceDepositComponent } from './agentbalance-deposit/agent-balance-deposit.component';
import { AgentinfoChargesComponent } from './agentinfo-charges/agentinfo-charges.component';
import { AgentinfoEntryComponent } from './agentinfo-entry/agentinfo-entry.component';
import { AgentinfoListComponent } from './agentinfo-list/agentinfo-list.component';
import { AgentinfoServicesComponent } from './agentinfo-services/agentinfo-services.component';
import { AirlineEntryComponent } from './airline-entry/airline-entry.component';
import { AirlineListComponent } from './airline-list/airline-list.component';
import { AirlineallowEntryComponent } from './airlineallow-entry/airlineallow-entry.component';
import { AirlineallowListComponent } from './airlineallow-list/airlineallow-list.component';
import { AirlineblockEntryComponent } from './airlineblock-entry/airlineblock-entry.component';
import { AirlineblockListComponent } from './airlineblock-list/airlineblock-list.component';
import { AirlogEntryComponent } from './airlog-entry/airlog-entry.component';
import { AirlogListComponent } from './airlog-list/airlog-list.component';
import { AirportEntryComponent } from './airport-entry/airport-entry.component';
import { AirportListComponent } from './airport-list/airport-list.component';
import { AirportblockEntryComponent } from './airportblock-entry/airportblock-entry.component';
import { AirportblockListComponent } from './airportblock-list/airportblock-list.component';
import { ApicredentialEntryComponent } from './apicredential-entry/apicredential-entry.component';
import { ApicredentialListComponent } from './apicredential-list/apicredential-list.component';
import { ApiinfoEntryComponent } from './apiinfo-entry/apiinfo-entry.component';
import { ApiinfoListComponent } from './apiinfo-list/apiinfo-list.component';
import { ApitypeEntryComponent } from './apitype-entry/apitype-entry.component';
import { ApitypeListComponent } from './apitype-list/apitype-list.component';
import { UserapiEntryComponent } from './userapi-entry/userapi-entry.component';
import { UserapiListComponent } from './userapi-list/userapi-list.component';
import { CategoryEntryComponent } from './category-entry/category-entry.component';
import { CategoryListComponent } from './category-list/category-list.component';
import { CurrencyconversionEntryComponent } from './currencyconversion-entry/currencyconversion-entry.component';
import { CurrencyconversionHistoryComponent } from './currencyconversion-history/currencyconversion-history.component';
import { CurrencyconversionListComponent } from './currencyconversion-list/currencyconversion-list.component';
import { DefaultmarkupEntryComponent } from './defaultmarkup-entry/defaultmarkup-entry.component';
import { DefaultmarkupListComponent } from './defaultmarkup-list/defaultmarkup-list.component';
import { DynamicmarkupEntryComponent } from './dynamicmarkup-entry/dynamicmarkup-entry.component';
import { DynamicmarkupListComponent } from './dynamicmarkup-list/dynamicmarkup-list.component';
import { EmailtemplateEntryComponent } from './emailtemplate-entry/emailtemplate-entry.component';
import { EmailtemplateListComponent } from './emailtemplate-list/emailtemplate-list.component';
import { NoticeEntryComponent } from './notice-entry/notice-entry.component';
import { NoticeListComponent } from './notice-list/notice-list.component';
import { NoticeViewComponent } from './notice-view/notice-view.component';
import { PaymentgatewayEntryComponent } from './paymentgateway-entry/paymentgateway-entry.component';
import { PaymentgatewayListComponent } from './paymentgateway-list/paymentgateway-list.component';
import { SupportListComponent } from './support-list/support-list.component';
import { VendorconfigComponent } from './vendorconfig/vendorconfig.component';
import { ZoneEntryComponent } from './zone-entry/zone-entry.component';
import { ZoneListComponent } from './zone-list/zone-list.component';
import { BankaccountEntryComponent } from './bankaccount-entry/bankaccount-entry.component';
import { BankaccountListComponent } from './bankaccount-list/bankaccount-list.component';
import { MarqueeListComponent } from './marquee-list/marquee-list.component';
import { MarqueeEntryComponent } from './marquee-entry/marquee-entry.component';
import { ApicommissionmatrixEntryComponent } from './apicommissionmatrix-entry/apicommissionmatrix-entry.component';
import { ApicommissionmatrixListComponent } from './apicommissionmatrix-list/apicommissionmatrix-list.component';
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
import { CashbackListComponent } from './cashback-list/cashback-list.component';
import { PushNotificationConfigComponent } from './push-notification-config/push-notification-config.component';
import { ManualBookingEntryComponent } from './manualbooking-entry/manual-booking-entry.component';
import { AgentbalanceListFTComponent } from './agentbalance-list-ft/agentbalance-list-ft.component';
import { AgentBalanceListComponent } from './agentbalance-list/agent-balance-list.component';
import { AgentPasswordResetComponent } from "./agent-password-reset/agent-password-reset.component";
import { KnowBeforeYouGoComponent } from "./knowBeforeYouGo-list/knowBeforeYouGo-list.component";
import { knowBeforeYouGoEntryComponent } from './knowBeforeYouGo-entry/knowBeforeYouGo-entry.component';
import { PaymentGatewayV2Component } from './payment-gateway-v2/payment-gateway-v2.component';
import { IrregularAgentListComponent } from './irregular-agent-list/irregular-agent-list.component';
import { AgentBalanceHoldComponent } from './agent-balance-hold/agent-balance-hold.component';
import { OnlineDepositApproveListComponent } from '../online-deposit-approve-list/online-deposit-approve-list.component';
import { MakeReceiptViewComponent } from './make-receipt-view/make-receipt-view.component';
import { AgentActionComponent } from './agent-action/agent-action.component';
import { AgentinfoHaltComponent } from './agentinfo-halt/agentinfo-halt.component';
import { TopupRequestApprovalListComponent } from './topuprequestapproval-list/topuprequestapproval-list.component';
import { AgentbalanceOnlineDepositComponent } from './agentbalance-online-deposit/agentbalance-online-deposit.component';
const routes: Routes = [
  {
    path: 'apitype-list',
    component: ApitypeListComponent,
    canActivate: [AuthGuard],
    data: {
      title: 'Api Type List',
      breadcrumb: 'Api Type List'
    }
  },
  {
    path: 'apitype-entry/:Mode',
    component: ApitypeEntryComponent,
    canActivate: [AuthGuard],
    data: {
      title: 'Api Type Entry',
      breadcrumb: 'Api Type Entry'
    }
  },
  {
    path: 'airline-list',
    component: AirlineListComponent,
    canActivate: [AuthGuard],
    data: {
      title: 'Airline List',
      breadcrumb: 'Airline List'
    }
  },
  {
    path: 'airline-entry/:Mode',
    component: AirlineEntryComponent,
    canActivate: [AuthGuard],
    data: {
      title: 'Airline Entry',
      breadcrumb: 'Airline Entry'
    }
  },
  {
    path: 'airport-list',
    component: AirportListComponent,
    canActivate: [AuthGuard],
    data: {
      title: 'Airport List',
      breadcrumb: 'Airport List'
    }
  },
  {
    path: 'airport-entry/:Mode',
    component: AirportEntryComponent,
    canActivate: [AuthGuard],
    data: {
      title: 'Airport Entry',
      breadcrumb: 'Airport Entry'
    }
  },
  {
    path: 'apiinfo-list',
    component: ApiinfoListComponent,
    canActivate: [AuthGuard],
    data: {
      title: 'Api Info List',
      breadcrumb: 'Api Info List'
    }
  },
  {
    path: 'apiinfo-entry/:Mode',
    component: ApiinfoEntryComponent,
    canActivate: [AuthGuard],
    data: {
      title: 'Api Info Entry',
      breadcrumb: 'Api Info Entry'
    }
  },
  {
    path: 'apicredential-list',
    component: ApicredentialListComponent,
    canActivate: [AuthGuard],
    data: {
      title: 'Api User Credential List',
      breadcrumb: 'Api User Credential List'
    }
  },
  {
    path: 'apicredential-entry/:Mode',
    component: ApicredentialEntryComponent,
    canActivate: [AuthGuard],
    data: {
      title: 'Api User Credential Entry',
      breadcrumb: 'Api User Credential Entry'
    }
  },
  {
    path: 'airlineblock-list',
    component: AirlineblockListComponent,
    // canActivate: [AuthGuard],
    data: {
      title: 'Airline Block List',
      breadcrumb: 'Airline Block List'
    }
  },
  {
    path: 'airlineblock-entry/:Mode',
    component: AirlineblockEntryComponent,
    // canActivate: [AuthGuard],
    data: {
      title: 'Airline Block Entry',
      breadcrumb: 'Airline Block Entry'
    }
  },
  {
    path: 'airlineallow-list',
    component: AirlineallowListComponent,
    // canActivate: [AuthGuard],
    data: {
      title: 'Airline Allow List',
      breadcrumb: 'Airline Allow List'
    }
  },
  {
    path: 'airlineallow-entry',
    component: AirlineallowEntryComponent,
    // canActivate: [AuthGuard],
    data: {
      title: 'Airline Allow Entry',
      breadcrumb: 'Airline Allow Entry'
    }
  },
  {
    path: 'vendorconfig',
    component: VendorconfigComponent,
    // canActivate: [AuthGuard],
    data: {
      title: 'Vendor Configuration',
      breadcrumb: 'Vendor Configuration'
    }
  },
  {
    path: 'userapi-list',
    component: UserapiListComponent,
    canActivate: [AuthGuard],
    data: {
      title: 'User Api List',
      breadcrumb: 'User Api List'
    }
  },
  {
    path: 'userapi-entry/:apiid/:Mode',
    component: UserapiEntryComponent,
    canActivate: [AuthGuard],
    data: {
      title: 'User Api Entry',
      breadcrumb: 'User Api Entry'
    }
  },
  {
    path: 'userapi-fromagent-entry/:status/:agentid',
    component: UserapiFromagentEntryComponent,
    canActivate: [AuthGuard],
    data: {
      title: 'User Api Entry',
      breadcrumb: 'User Api Entry'
    }
  },
  {
    path: 'agentinfo-list/:status',
    component: AgentinfoListComponent,
    canActivate: [AuthGuard],
    data: {
      title: 'Agent Info List',
      breadcrumb: 'Agent Info List'
    }
  },
  {
    path: 'agentinfo-entry/:status',
    component: AgentinfoEntryComponent,
    canActivate: [AuthGuard],
    data: {
      title: 'Agent Info Entry',
      breadcrumb: 'Agent Info Entry'
    }
  },
  {
    path: 'agentinfo-history/:status/:id',
    component: AgentinfoHistoryComponent,
    canActivate: [AuthGuard],
    data: {
      title: 'Agent Info Entry',
      breadcrumb: 'Agent Info Entry'
    }
  },
  {
    path: 'agentinfo-charges/:status',
    component: AgentinfoChargesComponent,
    canActivate: [AuthGuard],
    data: {
      title: 'Agent Charges',
      breadcrumb: 'Agent Charges'
    }
  },
  {
    path: 'agentinfo-services/:status',
    component: AgentinfoServicesComponent,
    canActivate: [AuthGuard],
    data: {
      title: 'Agent Services',
      breadcrumb: 'Agent Services'
    }
  },
  {
    path: 'airlog-list',
    component: AirlogListComponent,
    canActivate: [AuthGuard],
    data: {
      title: 'Air Log List',
      breadcrumb: 'Air Log List'
    }
  },
  {
    path: 'airlog-entry',
    component: AirlogEntryComponent,
    canActivate: [AuthGuard],
    data: {
      title: 'Air Log Entry',
      breadcrumb: 'Air Log Entry'
    }
  },
  {
    path: 'category-list',
    component: CategoryListComponent,
    canActivate: [AuthGuard],
    data: {
      title: 'Category List',
      breadcrumb: 'Category List'
    }
  },
  {
    path: 'category-entry/:Mode',
    component: CategoryEntryComponent,
    canActivate: [AuthGuard],
    data: {
      title: 'Category Entry',
      breadcrumb: 'Category Entry'
    }
  },
  {
    path: 'zone-list',
    component: ZoneListComponent,
    canActivate: [AuthGuard],
    data: {
      title: 'Zone List',
      breadcrumb: 'Zone List'
    }
  },
  {
    path: 'zone-entry/:Mode',
    component: ZoneEntryComponent,
    canActivate: [AuthGuard],
    data: {
      title: 'Zone Entry',
      breadcrumb: 'Zone Entry'
    }
  },
  {
    path: 'accountmanager-list',
    component: AccountmanagerListComponent,
    canActivate: [AuthGuard],
    data: {
      title: 'Account Manager List',
      breadcrumb: 'Account Manager List'
    }
  },
  {
    path: 'accountmanager-entry/:Mode',
    component: AccountmanagerEntryComponent,
    canActivate: [AuthGuard],
    data: {
      title: 'Account Manager Entry',
      breadcrumb: 'Account Manager Entry'
    }
  },
  {
    path: 'paymentgateway-list',
    component: PaymentgatewayListComponent,
    canActivate: [AuthGuard],
    data: {
      title: 'Payment Gateway List',
      breadcrumb: 'Payment Gateway List'
    }
  },
  {
    path: 'payment-gateway-v2',
    component: PaymentGatewayV2Component,
    canActivate: [AuthGuard],
    data: {
      title: 'Payment Gateway V2',
      breadcrumb: 'Payment Gateway V2'
    }
  },
  {
    path: 'paymentgateway-entry/:Mode',
    component: PaymentgatewayEntryComponent,
    canActivate: [AuthGuard],
    data: {
      title: 'Payment Gateway Entry',
      breadcrumb: 'Payment Gateway Entry'
    }
  },
  {
    path: 'airportblock-list',
    component: AirportblockListComponent,
    canActivate: [AuthGuard],
    data: {
      title: 'Airport Block List',
      breadcrumb: 'Airport Block List'
    }
  },
  {
    path: 'airportblock-entry/:Mode',
    component: AirportblockEntryComponent,
    canActivate: [AuthGuard],
    data: {
      title: 'Airport Block Entry',
      breadcrumb: 'Airport Block Entry'
    }
  },
  {
    path: 'notice-list',
    component: NoticeListComponent,
    canActivate: [AuthGuard],
    data: {
      title: 'Notice List',
      breadcrumb: 'Notice List'
    }
  },
  {
    path: 'notice-entry/:Mode',
    component: NoticeEntryComponent,
    canActivate: [AuthGuard],
    data: {
      title: 'Notice Entry',
      breadcrumb: 'Notice Entry'
    }
  },
  {
    path: 'notice-view',
    component: NoticeViewComponent,
    canActivate: [AuthGuard],
    data: {
      title: 'Notice View',
      breadcrumb: 'Notice View'
    }
  },
  {
    path: 'emailtemplate-list',
    component: EmailtemplateListComponent,
    canActivate: [AuthGuard],
    data: {
      title: 'Email Template List',
      breadcrumb: 'Email Template List'
    }
  },
  {
    path: 'emailtemplate-entry/:Mode',
    component: EmailtemplateEntryComponent,
    canActivate: [AuthGuard],
    data: {
      title: 'Email Template Entry',
      breadcrumb: 'Email Template Entry'
    }
  },
  {
    path: 'currencyconversion-list',
    component: CurrencyconversionListComponent,
    canActivate: [AuthGuard],
    data: {
      title: 'Currency Conversion List',
      breadcrumb: 'Currency Conversion List'
    }
  },
  {
    path: 'currencyconversion-entry/:Mode',
    component: CurrencyconversionEntryComponent,
    canActivate: [AuthGuard],
    data: {
      title: 'Currency Conversion Entry',
      breadcrumb: 'Currency Conversion Entry'
    }
  },
  {
    path: 'currencyconversion-history',
    component: CurrencyconversionHistoryComponent,
    canActivate: [AuthGuard],
    data: {
      title: 'Currency Conversion History',
      breadcrumb: 'Currency Conversion History'
    }
  },
  {
    path: 'adminpin-list',
    component: AdminpinListComponent,
    canActivate: [AuthGuard],
    data: {
      title: 'Admin Pin List',
      breadcrumb: 'Admin Pin List'
    }
  },
  {
    path: 'adminpin-entry/:Mode',
    component: AdminpinEntryComponent,
    canActivate: [AuthGuard],
    data: {
      title: 'Admin Pin Entry',
      breadcrumb: 'Admin Pin Entry'
    }
  },
  {
    path: 'agentbalance-list/:type',
    component: AgentBalanceListComponent,
    canActivate: [AuthGuard],
    data: {
      title: 'Topup/Receipt',
      breadcrumb: 'Topup/Receipt'
    }
  },
  {
    path: 'topup-online-deposit',
    component: AgentbalanceOnlineDepositComponent,
    canActivate: [AuthGuard],
    data: {
      title: 'Topup/Online Deposit',
      breadcrumb: 'Topup/Online Deposit'
    }
  },
  {
    path: 'online-deposit-list',
    component: OnlineDepositApproveListComponent,
    canActivate: [AuthGuard],
    data: {
      title: 'Topup/Receipt',
      breadcrumb: 'Topup/Receipt'
    }
  },
  {
    path: 'view-receipt-list',
    component: MakeReceiptViewComponent,
    //canActivate: [AuthGuard],
    data: {
      title: 'Topup/Receipt',
      breadcrumb: 'Topup/Receipt'
    }
  },
  {
    path: 'agent-balance-hold',
    component: AgentBalanceHoldComponent,
    canActivate: [AuthGuard],
    data: {
      title: 'Agent Balance - On Hold',
      breadcrumb: 'Agent Balance - On Hold'
    }
  },
  {
    path: 'agent-action',
    component: AgentActionComponent,
    canActivate: [AuthGuard],
    data: {
      title: 'Agent Status',
      breadcrumb: 'Agent Status'
    }
  },
  {
    path: 'agent-halt',
    component: AgentinfoHaltComponent,
    canActivate: [AuthGuard],
    data: {
      title: 'Halt Agent',
      breadcrumb: 'Halt Agent'
    }
  },
  {
    path: 'agentbalance-list-ft/:type',
    component: AgentbalanceListFTComponent,
    canActivate: [AuthGuard],
    data: {
      title: 'Topup/Receipt',
      breadcrumb: 'Topup/Receipt'
    }
  },
  {
    path: 'agent-imbalance-list/:type',
    component: AgentImbalanceListComponent,
    canActivate: [AuthGuard],
    data: {
      title: 'AgentImbalance',
      breadcrumb: 'AgentImbalance'
    }
  },
  {
    path: 'agent-imbalance-transaction-entry',
    component: AgentImbalanceTransactionEntryComponent,
    canActivate: [AuthGuard],
    data: {
      title: 'AgentImbalanceTransactionEntry',
      breadcrumb: 'AgentImbalanceTransactionEntry'
    }
  },
  {
    path: 'agentbalance-deposit/:agentStatus/:agentId',
    component: AgentBalanceDepositComponent,
    canActivate: [AuthGuard],
    data: {
      title: 'Agent Balance Deposit',
      breadcrumb: 'Agent Balance Deposit'
    }
  },
  {
    path: 'defaultmarkup-list',
    component: DefaultmarkupListComponent,
    canActivate: [AuthGuard],
    data: {
      title: 'Default Markup List',
      breadcrumb: 'Default Markup List'
    }
  },
  {
    path: 'defaultmarkup-entry/:role/:agentStatus/:Mode/:agentId',
    component: DefaultmarkupEntryComponent,
    canActivate: [AuthGuard],
    data: {
      title: 'Default Markup Entry',
      breadcrumb: 'Default Markup Entry'
    }
  },
  {
    path: 'dynamicmarkup-list',
    component: DynamicmarkupListComponent,
    canActivate: [AuthGuard],
    data: {
      title: 'Dynamic Markup List',
      breadcrumb: 'Dynamic Markup List'
    }
  },
  {
    path: 'dynamicmarkup-entry/:Mode',
    component: DynamicmarkupEntryComponent,
    canActivate: [AuthGuard],
    data: {
      title: 'Dynamic Markup Entry',
      breadcrumb: 'Dynamic Markup Entry'
    }
  },
  {
    path: 'support-list',
    component: SupportListComponent,
    canActivate: [AuthGuard],
    data: {
      title: 'Support List',
      breadcrumb: 'Support List'
    }
  },
  {
    path: 'bankaccount-entry/:Mode',
    component: BankaccountEntryComponent,
    canActivate: [AuthGuard],
    data: {
      title: 'Bank Account Entry',
      breadcrumb: 'Bank Account Entry'
    }
  },
  {
    path: 'bankaccount-list',
    component: BankaccountListComponent,
    canActivate: [AuthGuard],
    data: {
      title: 'Bank Account List',
      breadcrumb: 'Bank Account List'
    }
  },
  {
    path: 'marquee-entry/:Mode',
    component: MarqueeEntryComponent,
    canActivate: [AuthGuard],
    data: {
      title: 'Marquee Entry',
      breadcrumb: 'Marquee Entry'
    }
  },
  {
    path: 'marquee-list',
    component: MarqueeListComponent,
    canActivate: [AuthGuard],
    data: {
      title: 'Marquee List',
      breadcrumb: 'Marquee List'
    }
  },
  {
    path: 'apicomissionmatrix-list',
    component: ApicommissionmatrixListComponent,
    canActivate: [AuthGuard],
    data: {
      title: 'Api Comission Matrix List',
      breadcrumb: 'Api Comission Matrix List'
    }
  },
  {
    path: 'apicomissionmatrix-entry',
    component: ApicommissionmatrixEntryComponent,
    canActivate: [AuthGuard],
    data: {
      title: 'Api Comission Matrix',
      breadcrumb: 'Api Comission Matrix'
    }
  },
  {
    path: 'apicomissionmatrix-update/:id',
    component: ApicommissionmatrixEntryComponent,
    canActivate: [AuthGuard],
    data: {
      title: 'Api Comission Matrix',
      breadcrumb: 'Api Comission Matrix'
    }
  },
  {
    path: 'manualbooking-entry/:id',
    component: ManualBookingEntryComponent,
    canActivate: [AuthGuard],
    data: {
      title: 'Manual Booking 2nd Step',
      breadcrumb: 'Manual booking 2nd Step'
    }
  },
  {
    path: 'manualbooking-list',
    component: ManualbookingListComponent,
    canActivate: [AuthGuard],
    data: {
      title: 'Manual Booking List',
      breadcrumb: 'Manual booking List'
    }
  },
  {
    path: 'manualbooking-step1',
    component: ManualbookingStep1Component,
    canActivate: [AuthGuard],
    data: {
      title: 'Manual Booking Step 1',
      breadcrumb: 'Manual booking Step 1'
    }
  },
  {
    path: 'manualbooking-import',
    component: ManualbookingImportComponent,
    canActivate: [AuthGuard],
    data: {
      title: 'Manual Booking by Import',
      breadcrumb: 'Manual booking by Import'
    }
  },
  {
    path: 'agentinfo-details/:data',
    component: AgentinfoDetailsComponent,
    canActivate: [AuthGuard],
    data: {
      title: 'Agent info details',
      breadcrumb: 'Agent info details'
    }
  },
  {
    path: 'flight-searchlog',
    component: FlightsearchlogListComponent,
    canActivate: [AuthGuard],
    data: {
      title: 'Flight search details',
      breadcrumb: 'Flight search details'
    }
  },
  {
    path: 'smstemplate-list',
    component: SmstemplateListComponent,
    canActivate: [AuthGuard],
    data: {
      title: 'SMS Template List',
      breadcrumb: 'SMS Template List'
    }
  },
  {
    path: 'smstemplate-entry/:Mode',
    component: SmstemplateEntryComponent,
    canActivate: [AuthGuard],
    data: {
      title: 'SMS Template Entry',
      breadcrumb: 'SMS Template Entry'
    }
  },
  {
    path: 'apiuser-entry/:data',
    component: ApiuserEntryComponent,
    canActivate: [AuthGuard],
    data: {
      title: 'Api user Entry',
      breadcrumb: 'Api user Entry'
    }
  },
  {
    path: 'apiuser-list/:status',
    component: ApiuserListComponent,
    canActivate: [AuthGuard],
    data: {
      title: 'Api user list',
      breadcrumb: 'Api user list'
    }
  },
  {
    path: 'popupmassage-list/:categoryId',
    component: PopupmassageListComponent,
    canActivate: [AuthGuard],
    data: {
      title: 'All User Pop Up Massages',
      breadcrumb: 'All User Pop Up Massages',
    }
  },
  {
    path: 'popupemassage-entry/:status',
    component: PopupMassageEntryComponent,
    canActivate: [AuthGuard],
    data: {
      title: 'Pop Up Massages Entry',
      breadcrumb: 'Pop Up Massages Entry',
    }
  },
  {
    path: 'topuplog-history',
    component: TopupstatuslogHistoryComponent,
    canActivate: [AuthGuard],
    data: {
      title: 'Topup log history',
      breadcrumb: 'Topup log history'
    }
  },
  {
    path: 'cashback-list',
    component: CashbackListComponent,
    canActivate: [AuthGuard],
    data: {
      title: 'CashBack',
      breadcrumb: 'CashBack'
    }
  },
  {
    path: 'push-notification-config',
    component: PushNotificationConfigComponent,
    canActivate: [AuthGuard],
    data: {
      title: 'push-notification-config',
      breadcrumb: 'push-notification-config'
    }
  },
  {
    path: 'agent-password-reset',
    component: AgentPasswordResetComponent,
    canActivate: [AuthGuard],
    data: {
      title: 'agent-password-reset',
      breadcrumb: 'agent-password-reset'
    }
  },
  {
    path: 'irregular-agent-list',
    component: IrregularAgentListComponent,
    canActivate: [AuthGuard],
    data: {
      title: 'inactive-agent-list',
      breadcrumb: 'inactive-agent-list'
    }
  },
  {
    path: 'knowbeforeyougo',
    component: KnowBeforeYouGoComponent,
    canActivate: [AuthGuard],
    data: {
      title: 'Know Before You Go',
      breadcrumb: 'Know Before You Go List'
    }
  },
  {
    path: 'knowbeforeyougo-entry/:Mode',
    component: knowBeforeYouGoEntryComponent,
    //canActivate: [AuthGuard],
    data: {
      title: 'Know Before You Go Entry',
      breadcrumb: 'Know Before You Go Entry'
    }
  },
  {
    path: 'topuprequestapproval-list/:type',
    component: TopupRequestApprovalListComponent,
    canActivate: [AuthGuard],
    data: {
      title: 'Topup/Receipt',
      breadcrumb: 'Topup/Receipt'
    }
  },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class ApiManagementRoutingModule {

  getId(url) {
    return 503;
  }
}
