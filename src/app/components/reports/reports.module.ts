import {NgModule} from '@angular/core';
import {CommonModule} from '@angular/common';
import {ReportsRoutingModule} from './reports-routing.module';
import {ChartsModule} from 'ng2-charts';
import {AirticketingComponent} from './airticketing/airticketing.component';
import {NgSelectModule} from '@ng-select/ng-select';
import {FormsModule, ReactiveFormsModule} from '@angular/forms';
import {AirbookingComponent} from './airbooking/airbooking.component';
import {VoucherComponent} from './voucher/voucher.component';
import {InvoiceComponent} from './invoice/invoice.component';
import {AgentinfoComponent} from './agentinfo/agentinfo.component';
import {PnrdetailsComponent} from './pnrdetails/pnrdetails.component';
import {TicketdetailsComponent} from './ticketdetails/ticketdetails.component';
import {AccountLedgerComponent} from './accountladger/account-ledger.component';
import {TicketOrderedComponent} from './ticket-ordered/ticket-ordered.component';
import {SalesComponent} from './sales/sales.component';
import {TicketRefundrequestedComponent} from './ticket-refundrequested/ticket-refundrequested.component';
import {NgbModule} from '@ng-bootstrap/ng-bootstrap';
import {TicketRefundinprocessComponent} from './ticket-refundinprocess/ticket-refundinprocess.component';
import {NgxPaginationModule} from 'ngx-pagination';
import {TicketRefundadjustedComponent} from './ticket-refundadjusted/ticket-refundadjusted.component';
import {SalesB2bComponent} from './sales-b2b/sales-b2b.component';
import {SalesAllComponent} from './sales-all/sales-all.component';
import {ChannelAgentsComponent} from './channel-agents/channel-agents.component';
import {AgentsalsBreakdownComponent} from './agentsals-breakdown/agentsals-breakdown.component';
import {AutocompleteLibModule} from 'angular-ng-autocomplete';
import {TicketRefundchargeComponent} from './ticket-refundcharge/ticket-refundcharge.component';
import {AirticketingB2cComponent} from './airticketing-b2c/airticketing-b2c.component';
import {AdminActivitiesComponent} from './admin-activities/admin-activities.component';
import {AdminUsersHistoryComponent} from './admin-users-history/admin-users-history.component';
import {AirlinewiseSalesComponent} from './airlinewise-sales/airlinewise-sales.component';
import {SupplierwiseSalesComponent} from './supplierwise-sales/supplierwise-sales.component';
import {BankwiseTopupComponent} from './bankwise-topup/bankwise-topup.component';
import {AdminLedgerComponent} from './admin-ledger/admin-ledger.component';
import {AgentListComponent} from './agent-list/agent-list.component';
import {AdminledgerDetailsComponent} from './adminledger-details/adminledger-details.component';
import {AirlinewiseSalesDetailsComponent} from './airlinewise-sales-details/airlinewise-sales-details.component';
import {BankwiseTopupDetailsComponent} from './bankwise-topup-details/bankwise-topup-details.component';
import {SupplierwiseSalesDetailsComponent} from './supplierwise-sales-details/supplierwise-sales-details.component';
import {UnticketedPnrComponent} from './unticketed-pnr/unticketed-pnr.component';
import {ZonewiseTicketComponent} from './zonewise-ticket/zonewise-ticket.component';
import {ZonewiseTicketDetailsComponent} from './zonewise-ticket-details/zonewise-ticket-details.component';
import {FlightTypeWiseTicketComponent} from './flight-type-wise-ticket/flight-type-wise-ticket.component';
import {InactiveagentInfoComponent} from './inactiveagent-info/inactiveagent-info.component';
import {ManualissueTicketComponent} from './manualissue-ticket/manualissue-ticket.component';
import {FlownpnrDetailsComponent} from './flownpnr-details/flownpnr-details.component';
import {AirticketingApiComponent} from './airticketing-api/airticketing-api.component';
import {AirbookingApiComponent} from './airbooking-api/airbooking-api.component';
import {TicketdetailsCancelComponent} from './ticketdetails-cancel/ticketdetails-cancel.component';
import {
  FlightTypeWiseTicketDetailsComponent
} from './flight-type-wise-ticket-details/flight-type-wise-ticket-details.component';
import {TicketOrderedApiComponent} from './ticket-ordered-api/ticketOrderedApi.component';
import {AgentBalancehistoryrptComponent} from './agent-balancehistoryrpt/agent-balancehistoryrpt.component';
import {
  DestinationwiseSalesSummaryComponent
} from './destinationwise-sales-summary/destinationwise-sales-summary.component';
import {
  DestinationwiseSalesDetailsComponent
} from './destinationwise-sales-details/destinationwise-sales-details.component';
import {SearchResultComponent} from './search-result/search-result.component';
import {AdminStatusLogHistoryComponent} from './adminstatuslog-history/admin-status-log-history.component';
import {AdminBookinglogHistoryComponent} from './admin-bookinglog-history/admin-bookinglog-history.component';
import {MarkupLogHistoryComponent} from './markuplog-history/markup-log-history.component';
import {DynamicMarkupLogHistoryComponent} from './dynamicmarkup-loghistory/dynamic-markup-log-history.component';
import {AgentInfoLogHistoryComponent} from './agent-info-log-history/agent-info-log-history.component';
import {RefundlogstatusHistoryComponent} from './refundlogstatus-history/refundlogstatus-history.component';
import {AccountledgerUnpaidComponent} from './accountledger-unpaid/accountledger-unpaid.component';
import {RoutewiseSalesSummaryComponent} from './routewise-sales-summary/routewise-sales-summary.component';
import {RoutewiseSalesDetailsComponent} from './routewise-sales-details/routewise-sales-details.component';
import {RefundListComponent} from './refund-list/refund-list.component';
import {AccountladgerConsolidateComponent} from './accountladger-consolidate/accountladger-consolidate.component';
import {SalesDetailsComponent} from './sales-details/sales-details.component';
import {B2bSearchCounthistoryComponent} from './b2b-search-counthistory/b2b-search-counthistory.component';
import {SalesB2bv2Component} from './sales-b2bv2/sales-b2bv2.component';
import {BankwiseTopupV2Component} from './bankwise-topup-v2/bankwise-topup-v2.component';
import {BankwiseTopupDetailsV2Component} from './bankwise-topup-details-v2/bankwise-topup-details-v2.component';
import {ReissueListComponent} from './reissue-list/reissue-list.component';
import {SalesDetailsV2Component} from './sales-details-v2/sales-details-v2.component';
import {AirticketingReportComponent} from './airticketing-report/airticketing-report.component';
import {AccountladgerTlComponent} from './accountladger-tl/accountladger-tl.component';
import { TicketOrderedDirectComponent } from './ticket-ordered-direct/ticket-ordered-direct.component';
import {SegmentRefundComponent} from './segment-refund/segment-refund.component';
import { SalesReportDetailsV3Component } from './sales-report-details-v3/sales-report-details-v3.component';
import { SalesReportSummaryComponent } from './sales-report-summary/sales-report-summary.component';
import { SalesReportMultipleComponent } from './sales-report-multiple/sales-report-multiple.component';
import { IssueReissueSalesReportComponent } from './issue-reissue-sales-report/issue-reissue-sales-report.component';
import { SotoTicketComponent } from './soto-ticket/soto-ticket.component';
import { DuplicatePassengersComponent } from './duplicate-passengers/duplicate-passengers.component';
import { ApiWisePassengerInfoComponent } from './api-wise-passenger-info/api-wise-passenger-info.component';
import { FileDownloadLoaderComponent } from './file-download-loader/file-download-loader.component';
import { SelectDropDownModule } from 'ngx-select-dropdown';
import { AgencyLedgerBalanceComponent } from './agency-ledger-balance/agency-ledger-balance.component';
import { AgencyLedgerBalanceHistoryComponent } from './agency-ledger-balance-history/agency-ledger-balance-history.component';
import { UpcomingCancellationBookingActionLogComponent } from './upcoming-cancellation-booking/upcoming-cancellation-booking-action-log/upcoming-cancellation-booking-action-log.component';

@NgModule({
  declarations: [AdminLedgerComponent,
    AgentListComponent,
    AdminledgerDetailsComponent,
    AirlinewiseSalesDetailsComponent,
    AirticketingComponent,
    AirbookingComponent,
    VoucherComponent,
    InvoiceComponent,
    AgentinfoComponent,
    PnrdetailsComponent,
    TicketdetailsComponent,
    AccountLedgerComponent,
    TicketOrderedComponent,
    SalesComponent,
    TicketRefundrequestedComponent,
    TicketRefundinprocessComponent,
    TicketRefundadjustedComponent,
    SalesB2bComponent,
    SalesAllComponent,
    ChannelAgentsComponent,
    AgentsalsBreakdownComponent,
    TicketRefundchargeComponent,
    AirticketingB2cComponent,
    AdminActivitiesComponent,
    AdminUsersHistoryComponent,
    AirlinewiseSalesComponent,
    SupplierwiseSalesComponent,
    BankwiseTopupComponent,
    BankwiseTopupDetailsComponent,
    SupplierwiseSalesDetailsComponent,
    InactiveagentInfoComponent,
    ManualissueTicketComponent,
    FlownpnrDetailsComponent,
    AirticketingApiComponent,
    AirbookingApiComponent,
    TicketdetailsCancelComponent,
    UnticketedPnrComponent,
    ZonewiseTicketComponent,
    ZonewiseTicketDetailsComponent,
    FlightTypeWiseTicketComponent,
    FlightTypeWiseTicketDetailsComponent,
    TicketOrderedApiComponent,
    AgentBalancehistoryrptComponent,
    DestinationwiseSalesSummaryComponent,
    DestinationwiseSalesDetailsComponent,
    SearchResultComponent,
    AdminStatusLogHistoryComponent,
    AdminBookinglogHistoryComponent,
    MarkupLogHistoryComponent,
    DynamicMarkupLogHistoryComponent,
    AgentInfoLogHistoryComponent,
    RefundlogstatusHistoryComponent,
    AccountledgerUnpaidComponent,
    RoutewiseSalesSummaryComponent,
    RoutewiseSalesDetailsComponent,
    RefundListComponent,
    SalesDetailsComponent,
    SalesComponent,
    AccountladgerConsolidateComponent,
    B2bSearchCounthistoryComponent,
    SalesB2bv2Component,
    BankwiseTopupV2Component,
    BankwiseTopupDetailsV2Component,
    ReissueListComponent,
    SalesDetailsV2Component,
    AirticketingReportComponent,
    AccountladgerTlComponent,
    TicketOrderedDirectComponent,
    SegmentRefundComponent,
    SalesReportDetailsV3Component,
    SalesReportSummaryComponent,
    SalesReportMultipleComponent,
    IssueReissueSalesReportComponent,
    SotoTicketComponent,
    DuplicatePassengersComponent,
    ApiWisePassengerInfoComponent,
    FileDownloadLoaderComponent,
    AgencyLedgerBalanceComponent,
    AgencyLedgerBalanceHistoryComponent
  ],


  imports: [
    CommonModule,
    ChartsModule,
    ReportsRoutingModule,
    NgSelectModule,
    FormsModule,
    ReactiveFormsModule,
    NgbModule,
    NgxPaginationModule,
    AutocompleteLibModule,
    SelectDropDownModule
  ]
})
export class ReportsModule {
}
