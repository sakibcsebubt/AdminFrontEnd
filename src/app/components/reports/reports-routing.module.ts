import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';
import { AuthGuard } from 'src/app/auth.guard';
import { AccountLedgerComponent } from './accountladger/account-ledger.component';
import { AdminActivitiesComponent } from './admin-activities/admin-activities.component';
import { AdminLedgerComponent } from './admin-ledger/admin-ledger.component';
import { AdminUsersHistoryComponent } from './admin-users-history/admin-users-history.component';
import { AdminledgerDetailsComponent } from './adminledger-details/adminledger-details.component';
import { AgentListComponent } from './agent-list/agent-list.component';
import { AgentinfoComponent } from './agentinfo/agentinfo.component';
import { AgentsalsBreakdownComponent } from './agentsals-breakdown/agentsals-breakdown.component';
import { AirbookingComponent } from './airbooking/airbooking.component';
import { AirlinewiseSalesComponent } from './airlinewise-sales/airlinewise-sales.component';
import { AirticketingB2cComponent } from './airticketing-b2c/airticketing-b2c.component';
import { AirticketingComponent } from './airticketing/airticketing.component';
import { BankwiseTopupDetailsComponent } from './bankwise-topup-details/bankwise-topup-details.component';
import { BankwiseTopupComponent } from './bankwise-topup/bankwise-topup.component';
import { ChannelAgentsComponent } from './channel-agents/channel-agents.component';
import { InactiveagentInfoComponent } from './inactiveagent-info/inactiveagent-info.component';
import { InvoiceComponent } from './invoice/invoice.component';
import { PnrdetailsComponent } from './pnrdetails/pnrdetails.component';
import { SalesAllComponent } from './sales-all/sales-all.component';
import { SalesB2bComponent } from './sales-b2b/sales-b2b.component';
import { SalesComponent } from './sales/sales.component';
import { SupplierwiseSalesDetailsComponent } from './supplierwise-sales-details/supplierwise-sales-details.component';
import { SupplierwiseSalesComponent } from './supplierwise-sales/supplierwise-sales.component';
import { TicketOrderedComponent } from './ticket-ordered/ticket-ordered.component';
import { TicketOrderedDirectComponent } from './ticket-ordered-direct/ticket-ordered-direct.component';
import { TicketRefundadjustedComponent } from './ticket-refundadjusted/ticket-refundadjusted.component';
import { TicketRefundchargeComponent } from './ticket-refundcharge/ticket-refundcharge.component';
import { TicketRefundinprocessComponent } from './ticket-refundinprocess/ticket-refundinprocess.component';
import { TicketRefundrequestedComponent } from './ticket-refundrequested/ticket-refundrequested.component';
import { TicketdetailsComponent } from './ticketdetails/ticketdetails.component';
import { VoucherComponent } from './voucher/voucher.component';
import { AirlinewiseSalesDetailsComponent } from './airlinewise-sales-details/airlinewise-sales-details.component';
import { ManualissueTicketComponent } from './manualissue-ticket/manualissue-ticket.component';
import { FlownpnrDetailsComponent } from './flownpnr-details/flownpnr-details.component';
import { AirticketingApiComponent } from './airticketing-api/airticketing-api.component';
import { AirbookingApiComponent } from './airbooking-api/airbooking-api.component';
import { UnticketedPnrComponent } from './unticketed-pnr/unticketed-pnr.component';
import { ZonewiseTicketComponent } from './zonewise-ticket/zonewise-ticket.component';
import { ZonewiseTicketDetailsComponent } from './zonewise-ticket-details/zonewise-ticket-details.component';
import { FlightTypeWiseTicketComponent } from './flight-type-wise-ticket/flight-type-wise-ticket.component';
import {
  DestinationwiseSalesSummaryComponent
} from './destinationwise-sales-summary/destinationwise-sales-summary.component';
import {
  DestinationwiseSalesDetailsComponent
} from './destinationwise-sales-details/destinationwise-sales-details.component';
import { AgentBalancehistoryrptComponent } from './agent-balancehistoryrpt/agent-balancehistoryrpt.component';
import { TicketOrderedApiComponent } from './ticket-ordered-api/ticketOrderedApi.component';
import {
  FlightTypeWiseTicketDetailsComponent
} from './flight-type-wise-ticket-details/flight-type-wise-ticket-details.component';
import { TicketdetailsCancelComponent } from './ticketdetails-cancel/ticketdetails-cancel.component';

import { SearchResultComponent } from './search-result/search-result.component';
import { AdminStatusLogHistoryComponent } from './adminstatuslog-history/admin-status-log-history.component';
import { AdminBookinglogHistoryComponent } from './admin-bookinglog-history/admin-bookinglog-history.component';
import { MarkupLogHistoryComponent } from './markuplog-history/markup-log-history.component';
import { DynamicMarkupLogHistoryComponent } from './dynamicmarkup-loghistory/dynamic-markup-log-history.component';
import { AgentInfoLogHistoryComponent } from './agent-info-log-history/agent-info-log-history.component';
import { RefundlogstatusHistoryComponent } from './refundlogstatus-history/refundlogstatus-history.component';
import { AccountledgerUnpaidComponent } from './accountledger-unpaid/accountledger-unpaid.component';
import { RoutewiseSalesSummaryComponent } from './routewise-sales-summary/routewise-sales-summary.component';
import { RoutewiseSalesDetailsComponent } from './routewise-sales-details/routewise-sales-details.component';
import { RefundListComponent } from './refund-list/refund-list.component';
import { AccountladgerConsolidateComponent } from './accountladger-consolidate/accountladger-consolidate.component';
import { SalesDetailsComponent } from './sales-details/sales-details.component';
import { B2bSearchCounthistoryComponent } from './b2b-search-counthistory/b2b-search-counthistory.component';
import { SalesB2bv2Component } from './sales-b2bv2/sales-b2bv2.component';
import { BankwiseTopupV2Component } from './bankwise-topup-v2/bankwise-topup-v2.component';
import { BankwiseTopupDetailsV2Component } from './bankwise-topup-details-v2/bankwise-topup-details-v2.component';
import { SalesDetailsV2Component } from './sales-details-v2/sales-details-v2.component';
import { ReissueListComponent } from './reissue-list/reissue-list.component';
import { AirticketingReportComponent } from './airticketing-report/airticketing-report.component';
import { AccountladgerTlComponent } from './accountladger-tl/accountladger-tl.component';
import { SegmentRefundComponent } from "./segment-refund/segment-refund.component";
import { SalesReportDetailsV3Component } from './sales-report-details-v3/sales-report-details-v3.component';
import { SalesReportSummaryComponent } from './sales-report-summary/sales-report-summary.component';
import { SalesReportMultipleComponent } from './sales-report-multiple/sales-report-multiple.component';
import { IssueReissueSalesReportComponent } from './issue-reissue-sales-report/issue-reissue-sales-report.component';
import { SotoTicketComponent } from './soto-ticket/soto-ticket.component';
import { DuplicatePassengersComponent } from './duplicate-passengers/duplicate-passengers.component';
import { ApiWisePassengerInfoComponent } from './api-wise-passenger-info/api-wise-passenger-info.component';
import { AgencyLedgerBalanceComponent } from './agency-ledger-balance/agency-ledger-balance.component';
import { AgencyLedgerBalanceHistoryComponent } from './agency-ledger-balance-history/agency-ledger-balance-history.component';

const routes: Routes = [
  {
    path: 'airticketing/:status',
    component: AirticketingComponent,
    // canActivate: [AuthGuard],
    data: {
      title: 'Air Ticketing',
      breadcrumb: 'Air Ticketing'
    }
  },
  {
    path: 'airticketing-b2c/:status',
    component: AirticketingB2cComponent,
    canActivate: [AuthGuard],
    data: {
      title: 'Air Ticketing B2C',
      breadcrumb: 'Air ticketing B2C'
    }
  },
  {
    path: 'airticketing-api/:status',
    component: AirticketingApiComponent,
    canActivate: [AuthGuard],
    data: {
      title: 'Air Ticketing API',
      breadcrumb: 'Air ticketing API'
    }
  },
  {
    path: 'airbooking/:status',
    component: AirbookingComponent,
    canActivate: [AuthGuard],
    data: {
      title: 'Air Booking',
      breadcrumb: 'Air Booking'
    }
  },
  {
    path: 'invoice/:id',
    component: InvoiceComponent,
    canActivate: [AuthGuard],
    data: {
      title: 'Air Invoice',
      breadcrumb: 'Air Invoice'
    }
  },
  {
    path: 'voucher/:id',
    component: VoucherComponent,
    canActivate: [AuthGuard],
    data: {
      title: 'Air Voucher',
      breadcrumb: 'Air Voucher'
    }
  },
  {
    path: 'agentinfo/:id',
    component: AgentinfoComponent,
    canActivate: [AuthGuard],
    data: {
      title: 'Agent Info',
      breadcrumb: 'Agent Info'
    }
  },
  {
    path: 'pnrdetails/:id',
    component: PnrdetailsComponent,
    canActivate: [AuthGuard],
    data: {
      title: 'PNR Details',
      breadcrumb: 'PNR Details'
    }
  },
  {
    path: 'ticketdetails/:id/:urlStatus',
    component: TicketdetailsComponent,
    //canActivate: [AuthGuard],
    data: {
      title: 'Ticket Details',
      breadcrumb: 'Ticket Details'
    }
  },
  {
    path: 'accountladger',
    component: AccountLedgerComponent,
    canActivate: [AuthGuard],
    data: {
      title: 'Account Ledger',
      breadcrumb: 'Account Ledger'
    }
  },
  {
    path: 'ticketordered',
    component: TicketOrderedComponent,
    canActivate: [AuthGuard],
    data: {
      title: 'Ticket Ordered B2B',
      breadcrumb: 'Ticket Ordered B2B'
    }
  },
  {
    path: 'ticketordereddirect',
    component: TicketOrderedDirectComponent,
    canActivate: [AuthGuard],
    data: {
      title: 'Ticket Ordered Direct',
      breadcrumb: 'Ticket Ordered Direct'
    }
  },
  {
    path: 'ticketorderedapi',
    component: TicketOrderedApiComponent,
    canActivate: [AuthGuard],
    data: {
      title: 'Ticket Ordered API',
      breadcrumb: 'Ticket Ordered API'
    }
  },
  {
    path: 'sales-summary',
    component: SalesComponent,
    canActivate: [AuthGuard],
    data: {
      title: 'Sales Report',
      breadcrumb: 'Sales Report'
    }
  },

  {
    path: 'sales-report-sammary',
    component: SalesReportSummaryComponent,
    canActivate: [AuthGuard],
    data: {
      title: 'Sales Report Sammary',
      breadcrumb: 'Sales Report Sammary'
    }
  },

  {
    path: 'issue-reissue-report-sammary',
    component: IssueReissueSalesReportComponent,
    canActivate: [AuthGuard],
    data: {
      title: 'Issue Reissue Sales Report Sammary',
      breadcrumb: 'Issue Reissue Sales Report Sammary'
    }
  },

  {
    path: 'refundrequested',
    component: TicketRefundrequestedComponent,
    canActivate: [AuthGuard],
    data: {
      title: 'Refund Requested',
      breadcrumb: 'Refund Requested'
    }
  },
  {
    path: 'refundinprocess',
    component: TicketRefundinprocessComponent,
    canActivate: [AuthGuard],
    data: {
      title: 'Refund In Process',
      breadcrumb: 'Refund In Process'
    }
  },
  {
    path: 'refundadjusted',
    component: TicketRefundadjustedComponent,
    canActivate: [AuthGuard],
    data: {
      title: 'Refund Adjusted',
      breadcrumb: 'Refund Adjusted'
    }
  },
  {
    path: 'sales-report/:data',
    component: SalesB2bComponent,
    canActivate: [AuthGuard],
    data: {
      title: 'Sales Report B2B',
      breadcrumb: 'Sales B2B'
    }
  },
  {
    path: 'sales-reportv2/:data',
    component: SalesB2bv2Component,
    canActivate: [AuthGuard],
    data: {
      title: 'Sales Report B2B',
      breadcrumb: 'Sales B2B'
    }
  },
  {
    path: 'salesreportall',
    component: SalesAllComponent,
    canActivate: [AuthGuard],
    data: {
      title: 'Sales Report All',
      breadcrumb: 'Sales Report All'
    }
  },
  {
    path: 'channelagents/:data',
    component: ChannelAgentsComponent,
    canActivate: [AuthGuard],
    data: {
      title: 'Agents',
      breadcrumb: 'Agents'
    }
  },
  {
    path: 'salsbreakdown/:data',
    component: AgentsalsBreakdownComponent,
    canActivate: [AuthGuard],
    data: {
      title: 'Agent Seals breakdown',
      breadcrumb: 'Seals breakdown'
    }
  },
  {
    path: 'refund-charge',
    component: TicketRefundchargeComponent,
    canActivate: [AuthGuard],
    data: {
      title: 'Refund Charge',
      breadcrumb: 'Refund Charge'
    }
  },
  {
    path: 'admin-report',
    component: AdminActivitiesComponent,
    canActivate: [AuthGuard],
    data: {
      title: 'Admin Report',
      breadcrumb: 'Admin Report'
    }
  },
  {
    path: 'admin-history/:data',
    component: AdminUsersHistoryComponent,
    canActivate: [AuthGuard],
    data: {
      title: 'Admin Report History',
      breadcrumb: 'Admin Report History'
    }
  },
  {
    path: 'admin-ledger',
    component: AdminLedgerComponent,
    canActivate: [AuthGuard],
    data: {
      title: 'Admin Ledger',
      breadcrumb: 'Admin Ledger'
    }
  },
  {
    path: 'admin-ledger/details',
    component: AdminledgerDetailsComponent,
    canActivate: [AuthGuard],
    data: {
      title: 'Admin Ledger Details',
      breadcrumb: 'Admin Ledger Details'
    }
  },
  {
    path: 'agency-ledger-balance',
    component: AgencyLedgerBalanceComponent,
    canActivate: [AuthGuard],
    data: {
      title: 'Admin Ledger',
      breadcrumb: 'Admin Ledger'
    }
  },
  {
    path: 'agency-ledger-balance-history/:id',
    component: AgencyLedgerBalanceHistoryComponent,
    canActivate: [AuthGuard],
    data: {
      title: 'Admin Ledger',
      breadcrumb: 'Admin Ledger'
    }
  },
  {
    path: 'agent-list/Active',
    component: AgentListComponent,
    canActivate: [AuthGuard],
    data: {
      title: 'Agent List',
      breadcrumb: 'Agent List'
    }
  },
  {
    path: 'airline-sales',
    component: AirlinewiseSalesComponent,
    canActivate: [AuthGuard],
    data: {
      title: 'Airline sales Report',
      breadcrumb: 'Airline sales Report'
    }
  },
  {
    path: 'airline-sales/details',
    component: AirlinewiseSalesDetailsComponent,
    canActivate: [AuthGuard],
    data: {
      title: 'Airline sales Report Details',
      breadcrumb: 'Airline sales Report Details'
    }
  },
  {
    path: 'supplier-sales',
    component: SupplierwiseSalesComponent,
    canActivate: [AuthGuard],
    data: {
      title: 'Supplier sales Report',
      breadcrumb: 'Supplier sales Report'
    }
  },
  {
    path: 'bankwise-topup',
    component: BankwiseTopupComponent,
    canActivate: [AuthGuard],
    data: {
      title: 'Bank wise Topup Report',
      breadcrumb: 'Bank wise Topup Report'
    }
  },
  //BankwiseTopupV2Component
  {
    path: 'bankwise-topupv2',
    component: BankwiseTopupV2Component,
    canActivate: [AuthGuard],
    data: {
      title: 'Bank wise Topup Report',
      breadcrumb: 'Bank wise Topup Report'
    }
  },
  {
    path: 'bankwise-topup-details/:data',
    component: BankwiseTopupDetailsComponent,
    canActivate: [AuthGuard],
    data: {
      title: 'Bank wise Topup details Report',
      breadcrumb: 'Bank wise Topup details Report'
    }
  },
  //BankwiseTopupDetailsV2Component
  {
    path: 'bankwise-topup-detailsv2/:data',
    component: BankwiseTopupDetailsV2Component,
    canActivate: [AuthGuard],
    data: {
      title: 'Bank wise Topup details Report',
      breadcrumb: 'Bank wise Topup details Report'
    }
  },
  {
    path: 'supplierwise-details/:data',
    component: SupplierwiseSalesDetailsComponent,
    canActivate: [AuthGuard],
    data: {
      title: 'Supplier wise details Report',
      breadcrumb: 'Supplier wise details Report'
    }
  },
  {
    path: 'inactive-agent',
    component: InactiveagentInfoComponent,
    canActivate: [AuthGuard],
    data: {
      title: 'Inactive agent details Report',
      breadcrumb: 'Inactive agent details Report'
    }
  },
  {
    path: 'manualissue-ticket',
    component: ManualissueTicketComponent,
    canActivate: [AuthGuard],
    data: {
      title: 'Manual Issue Ticket',
      breadcrumb: 'Manual Issue Ticket Report'
    }
  },
  {
    path: 'flownpnr-ticket',
    component: FlownpnrDetailsComponent,
    canActivate: [AuthGuard],
    data: {
      title: 'Flown PNR Ticket',
      breadcrumb: 'Flown PNR Ticket'
    }
  },
  {
    path: 'airbooking-api/:status',
    component: AirbookingApiComponent,
    canActivate: [AuthGuard],
    data: {
      title: 'Air booking api',
      breadcrumb: 'Air booking api'
    }
  },
  {
    path: 'ticketdetails-cancel/:id/:urlStatus',
    component: TicketdetailsCancelComponent,
    //canActivate: [AuthGuard],
    data: {
      title: 'Ticket details cancel',
      breadcrumb: 'Ticket details cancel'
    }
  },
  {
    path: 'unticketed-pnr',
    component: UnticketedPnrComponent,
    canActivate: [AuthGuard],
    data: {
      title: 'Unticketed PNR Report',
      breadcrumb: 'Unticketed PNR Report'
    }
  },
  {
    path: 'zonewise-ticket/summery',
    component: ZonewiseTicketComponent,
    canActivate: [AuthGuard],
    data: {
      title: 'Zone Wise Ticket Summery',
      breadcrumb: 'Zone Wise Ticket Summery'
    }
  },
  {
    path: 'zonewise-ticket/details',
    component: ZonewiseTicketDetailsComponent,
    canActivate: [AuthGuard],
    data: {
      title: 'Zone Wise Ticket Details',
      breadcrumb: 'Zone Wise Ticket Details'
    }
  },
  {
    path: 'flight-type-wise-ticket/summery',
    component: FlightTypeWiseTicketComponent,
    canActivate: [AuthGuard],
    data: {
      title: 'Flight Type Wise Ticket Summery',
      breadcrumb: 'Flight Type Wise Ticket Summery'
    }
  },
  {
    path: 'flight-type-wise-ticket/details',
    component: FlightTypeWiseTicketDetailsComponent,
    canActivate: [AuthGuard],
    data: {
      title: 'Flight Type Wise Ticket Details',
      breadcrumb: 'Flight Type Wise Ticket Details'
    }
  },
  {
    path: 'destinationwise-sales-summary',
    component: DestinationwiseSalesSummaryComponent,
    canActivate: [AuthGuard],
    data: {
      title: 'Destination Wise Airlines Sales Summary',
      breadcrumb: 'Destination Wise Airlines Sales Summary'
    }
  },
  {
    path: 'destinationwise-sales-details',
    component: DestinationwiseSalesDetailsComponent,
    canActivate: [AuthGuard],
    data: {
      title: 'Destination Wise Airlines Wise Sales Summary',
      breadcrumb: 'Destination Wise Airlines Wise Sales Summary'
    }
  },
  {
    path: 'search-result/:data',
    component: SearchResultComponent,
    //canActivate: [AuthGuard],
    data: {
      title: 'Search Result',
      breadcrumb: 'Search Result'
    }
  },
  {
    path: 'balance-history',
    component: AgentBalancehistoryrptComponent,
    canActivate: [AuthGuard],
    data: {
      title: 'Agent balance history',
      breadcrumb: 'Agent Balance history'
    }
  },

  {
    path: 'status-log/:data',
    component: AdminStatusLogHistoryComponent,
    canActivate: [AuthGuard],
    data: {
      title: 'Admin ticketing status log',
      breadcrumb: 'Admin status log'
    }
  },

  {
    path: 'booking-log/:data',
    component: AdminBookinglogHistoryComponent,
    canActivate: [AuthGuard],
    data: {
      title: 'Admin ticketing status log',
      breadcrumb: 'Admin status log'
    }
  },
  {
    path: 'markup-log/:id',
    component: MarkupLogHistoryComponent,
    canActivate: [AuthGuard],
    data: {
      title: 'Markup update log history',
      breadcrumb: 'Markup update log history'
    }
  },
  {
    path: 'dynamicmarkup-log/:id',
    component: DynamicMarkupLogHistoryComponent,
    canActivate: [AuthGuard],
    data: {
      title: 'Dynamic Markup update log history',
      breadcrumb: 'Dynamic Markup update log history'
    }
  },

  {
    path: 'agentInfo-log/:id',
    component: AgentInfoLogHistoryComponent,
    canActivate: [AuthGuard],
    data: {
      title: 'Agent info log history',
      breadcrumb: 'Agent info log history'
    }
  },
  {
    path: 'refundslog-history/:id',
    component: RefundlogstatusHistoryComponent,
    canActivate: [AuthGuard],
    data: {
      title: 'Refund status log history',
      breadcrumb: 'Refund status log history'
    }
  },
  {
    path: 'accountledger-unpaid',
    component: AccountledgerUnpaidComponent,
    canActivate: [AuthGuard],
    data: {
      title: 'Account Ledger',
      breadcrumb: 'Account Ledger'
    }
  },
  {
    path: 'routewise-sales-summary',
    component: RoutewiseSalesSummaryComponent,
    canActivate: [AuthGuard],
    data: {
      title: 'RouteWise Sales Summary',
      breadcrumb: 'RouteWise Sales Summary'
    }
  },
  {
    path: 'routewise-sales-details',
    component: RoutewiseSalesDetailsComponent,
    canActivate: [AuthGuard],
    data: {
      title: 'RouteWise Sales Details',
      breadcrumb: 'RouteWise Sales Details'
    }
  },
  {
    path: 'accountladger-consolidate',
    component: AccountladgerConsolidateComponent,
    canActivate: [AuthGuard],
    data: {
      title: 'Account Ladger Consolidate',
      breadcrumb: 'Account Ladger Consolidate'
    }
  },
  {
    path: 'sales-details',
    component: SalesDetailsComponent,
    canActivate: [AuthGuard],
    data: {
      title: 'Sales Details',
      breadcrumb: 'Sales Details'
    }
  },
  {
    path: 'sales-details/:IsFromSalesReport',
    component: SalesDetailsComponent,
    canActivate: [AuthGuard],
    data: {
      title: 'Sales Details',
      breadcrumb: 'Sales Details'
    }
  },
  {
    path: 'refund-list',
    component: RefundListComponent,
    canActivate: [AuthGuard],
    data: {
      title: 'Refund List',
      breadcrumb: 'Refund List'
    }
  },
  {
    path: 'segment-refund-list',
    component: SegmentRefundComponent,
    canActivate: [AuthGuard],
    data: {
      title: 'Segment Refund List',
      breadcrumb: 'Segment Refund List'
    }
  },
  {
    path: 'b2bSearch-counthistory',
    component: B2bSearchCounthistoryComponent,
    canActivate: [AuthGuard],
    data: {
      title: 'B2B Search Count History',
      breadcrumb: 'B2B Search Count History'
    }
  },
  {
    path: 'reissue-list',
    component: ReissueListComponent,
    canActivate: [AuthGuard],
    data: {
      title: 'Reissue List',
      breadcrumb: 'Reissue List'
    }
  },
  {
    path: 'sales-details',
    component: SalesDetailsV2Component,
    canActivate: [AuthGuard],
    data: {
      title: 'Sales Report details',
      breadcrumb: 'Sales Report details'
    }
  },
  {
    path: 'airticketing-report/:status',
    component: AirticketingReportComponent,
    canActivate: [AuthGuard],
    data: {
      title: 'Air ticketing report',
      breadcrumb: 'Air ticketing report'
    }
  },
  {
    path: 'accountledger-tl',
    component: AccountladgerTlComponent,
    canActivate: [AuthGuard],
    data: {
      title: 'Account Ladger(Trip Lover)',
      breadcrumb: 'Account Ladger(Trip Lover)'
    }
  },
  {
    path: 'sales-report-details',
    component: SalesReportDetailsV3Component,
    canActivate: [AuthGuard],
    data: {
      title: 'Sales Report details',
      breadcrumb: 'Sales Report details'
    }
  },
  {
    path: 'sales-report-multiple/:data',
    component: SalesReportMultipleComponent,
    //canActivate: [AuthGuard],
    data: {
      title: 'Sales Report Multiple',
      breadcrumb: 'Sales Report Multiple'
    }
  },
  {
    path: 'soto-ticket',
    component: SotoTicketComponent,
    canActivate: [AuthGuard],
    data: {
      title: 'SOTO Ticket',
      breadcrumb: 'SOTO Ticket'
    }
  },
  {
    path: 'duplicate-passengers',
    component: DuplicatePassengersComponent,
    canActivate: [AuthGuard],
    data: {
      title: 'Duplicate Passengers Report',
      breadcrumb: 'Duplicate Passengers Report'
    }
  },
  {
    path: 'api-wise-passenger',
    component: ApiWisePassengerInfoComponent,
    canActivate: [AuthGuard],
    data: {
      title: 'API Wise Passenger Report',
      breadcrumb: 'API Wise Passenger Report'
    }
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class ReportsRoutingModule {
}

