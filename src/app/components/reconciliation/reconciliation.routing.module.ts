import { NgModule } from "@angular/core";
import { RouterModule, Routes } from "@angular/router";
import { AuthGuard } from "src/app/auth.guard";
import { SupplierWiseReconciliationComponent } from "./supplier-wise-reconciliation/supplier-wise-reconciliation.component";
import { ReconciliationReportSummaryComponent } from "./report-summary/reconciliation-report-summary.component";
import { ReconciliationManualTicketEntryComponent } from "./manual-ticket-entry/manual-ticket-entry.component";
import { AirAstraPurchaseRefundReportComponent } from "./reconciliation-report-details/air-astra-purchase-refund-report.component";
import { ReconciliationStatusReportComponent } from "./reconciliation-status-report/reconciliation-status-report.component";
import { AgentWiseBalanceMismatchComponent } from "./agent-wise-balance-mismatch/agent-wise-balance-mismatch.component";
import { ReconciliationTopupComponent } from "./reconciliation-topup/reconciliation-topup.component";
import { TopupMismatchDetailsComponent } from "./topup-mismatch-details/topup-mismatch-details.component";
import { UploadReconciliationComponent } from "./upload-reconciliation/upload-reconciliation.component";
import { ViewMismatchComponent } from "./view-mismatch/view-mismatch.component";
import { ViewSupplierMismatchComponent } from "./view-supplier-mismatch/view-supplier-mismatch.component";
import { ReconciliationManualBookingComponent } from "./reconciliation-manual-booking/reconciliation-manual-booking.component";
import { ReconciliationManualResolveComponent } from './manual-resolve/manual-resolve.component';
import { ReconciliationManualResolveHistoryComponent } from './manual-resolve/manual-resolve-history/manual-resolve-history.component';
import { BspFindingTicketsComponent } from "./bsp-finding-tickets/bsp-finding-tickets.component"
import { AuditReconciliationReportUploadComponent } from "./audit-reconciliation-report-upload/audit-reconciliation-report-upload.component";
import { AuditComparisonWithReconComponent } from "./audit-comparison-with-recon/audit-comparison-with-recon.component";

const routes: Routes = [
    {
        path: 'agent-wise-balance-reconciliation',
        component: AgentWiseBalanceMismatchComponent,
        //canActivate: [AuthGuard],
        data: {
            title: "Agent Wise Balance Reconciliation",
            breadcrumb: "Agent Wise Balance Reconciliation"
        }
    },
    {
        path: 'supplier-wise-reconciliation',
        component: SupplierWiseReconciliationComponent,
        canActivate: [AuthGuard],
        data: {
            title: "Supplier Wise Reconciliation",
            breadcrumb: "Supplier Wise Reconciliation"
        }
    },
    {
        path: 'report-summary',
        component: ReconciliationReportSummaryComponent,
        canActivate: [AuthGuard],
        data: {
            title: "Reconciliation Report Summary",
            breadcrumb: "Reconciliation Report Summary"
        }
    },
    {
        path: 'manual-ticket-entry',
        component: ReconciliationManualTicketEntryComponent,
        canActivate: [AuthGuard],
        data: {
            title: "Reconciliation Manual Ticket Entry",
            breadcrumb: "Reconciliation Manual Ticket Entry"
        }
    },
    {
        path: 'report-details',
        component: AirAstraPurchaseRefundReportComponent,
        canActivate: [AuthGuard],
        data: {
            title: "Reconciliation Report Details",
            breadcrumb: "Reconciliation Report Details"
        }
    },
    {
        path: 'status-report',
        component: ReconciliationStatusReportComponent,
        canActivate: [AuthGuard],
        data: {
            title: "Reconciliation Status Report",
            breadcrumb: "Reconciliation Status Report"
        }
    },
    {
        path: 'topup-mismatch-details/:agentId',
        component: TopupMismatchDetailsComponent,
        //canActivate: [AuthGuard],
        data: {
            title: "Reconciliation TopUp Mismatch Details",
            breadcrumb: "Reconciliation TopUp Mismatch Details"
        }
    },
    {
        path: 'top-up',
        component: ReconciliationTopupComponent,
        canActivate: [AuthGuard],
        data: {
            title: "Reconciliation Top Up",
            breadcrumb: "Reconciliation Top Up"
        }
    },
    {
        path: 'upload-reconciliation',
        component: UploadReconciliationComponent,
        canActivate: [AuthGuard],
        data: {
            title: "Upload Reconciliation",
            breadcrumb: "Upload Reconciliation"
        }
    },
    {
        path: 'view-mismatch/:GroupId',
        component: ViewMismatchComponent,
        //canActivate: [AuthGuard],
        data: {
            title: "View Mismatch Reconciliation",
            breadcrumb: "View Mismatch Reconciliation"
        }
    },
    {
        path: 'view-supplier-mismatch/:GroupId',
        component: ViewSupplierMismatchComponent,
        //canActivate: [AuthGuard],
        data: {
            title: "View Supplier Mismatch Reconciliation",
            breadcrumb: "View Supplier Mismatch Reconciliation"
        }
    },
    {
        path: 'BSPFindingTickets',
        component: BspFindingTicketsComponent,
        //canActivate: [AuthGuard],
        data: {
            title: "BSP Finding Tickets Reconciliation",
            breadcrumb: "BSP Finding Tickets Reconciliation"
        }
    },
    {
        path: 'manual-booking',
        component: ReconciliationManualBookingComponent,
        canActivate: [AuthGuard],
        data: {
            title: "Manual Booking",
            breadcrumb: "Manual Booking"
        }
    },
    {
        path: 'manual-resolve',
        component: ReconciliationManualResolveComponent,
        //canActivate: [AuthGuard],
        data: {
            title: "Reconciliation Manual Resolve",
            breadcrumb: "Reconciliation Manual Resolve"
        }
    },
    {
        path: 'manual-resolve-history',
        component: ReconciliationManualResolveHistoryComponent,
        canActivate: [AuthGuard],
        data: {
            title: "Reconciliation Manual Resolve History",
            breadcrumb: "Reconciliation Manual Resolve History"
        }
    },
    {
        path: 'audit-comparison-with-recon',
        component: AuditComparisonWithReconComponent,
        //canActivate: [AuthGuard],
        data: {
            title: "audit-comparison-with-recon",
            breadcrumb: "audit-comparison-with-recon"
        }
    },
    {
        path: 'audit-upload-reconciliation-report',
        component: AuditReconciliationReportUploadComponent,
        //canActivate: [AuthGuard],
        data: {
            title: "audit-upload-reconciliation-report",
            breadcrumb: "audit-upload-reconciliation-report"
        }
    },
];

@NgModule({
    imports: [RouterModule.forChild(routes)],
    exports: [RouterModule]
})
export class ReconciliationRoutingModule {
}