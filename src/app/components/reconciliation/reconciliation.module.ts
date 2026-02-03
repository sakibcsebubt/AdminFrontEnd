import { CommonModule } from "@angular/common";
import { NgModule } from "@angular/core";
import { FormsModule, ReactiveFormsModule } from "@angular/forms";
import { NgSelectModule } from "@ng-select/ng-select";
import { NgxPaginationModule } from "ngx-pagination";
import { SharedModule } from "src/app/shared/shared.module";
import { SupplierWiseReconciliationComponent } from "./supplier-wise-reconciliation/supplier-wise-reconciliation.component";
import { ReconciliationRoutingModule } from "./reconciliation.routing.module";
import { ReconciliationReportSummaryComponent } from "./report-summary/reconciliation-report-summary.component";
import { ReconciliationManualTicketEntryComponent } from "./manual-ticket-entry/manual-ticket-entry.component";
import { NgbModule } from "@ng-bootstrap/ng-bootstrap";
import { AirAstraPurchaseRefundReportComponent } from './reconciliation-report-details/air-astra-purchase-refund-report.component';
import { ReconciliationStatusReportComponent } from "./reconciliation-status-report/reconciliation-status-report.component";
import { AgentWiseBalanceMismatchComponent } from "./agent-wise-balance-mismatch/agent-wise-balance-mismatch.component"
import { AgentBalanceMismatchLogComponent } from "./agent-wise-balance-mismatch/agent-balance-mismatch-log/agent-balance-mismatch-log.component"
import { ReconciliationTopupComponent } from './reconciliation-topup/reconciliation-topup.component';
import { TopupMismatchDetailsComponent } from './topup-mismatch-details/topup-mismatch-details.component';
import { UploadReconciliationComponent } from './upload-reconciliation/upload-reconciliation.component';
import { PnrWiseDetailsComponent } from "./supplier-wise-reconciliation/pnrWiseDetails/pnrWiseDetails.component";
import { ChartsModule } from 'ng2-charts';
import { ReportSummaryIconDetailsComponent } from './report-summary-icon-details/report-summary-icon-details.component';
import { ViewMismatchComponent } from './view-mismatch/view-mismatch.component';
import { ResolveFormComponent } from './resolve-form/resolve-form.component';
import { ViewSupplierMismatchComponent } from './view-supplier-mismatch/view-supplier-mismatch.component';
import { ReconciliationManualBookingComponent } from "./reconciliation-manual-booking/reconciliation-manual-booking.component";
import { AutoResolveComponent } from "./auto-resolve/auto-resolve.component";
import { ReconciliationManualResolveComponent } from './manual-resolve/manual-resolve.component';
import { ReconciliationManualResolveHistoryComponent } from './manual-resolve/manual-resolve-history/manual-resolve-history.component';
import { MarkupLogHistoryComponent } from './markup-log-history/markup-log-history.component';
import { CollectCommentComponent } from './collect-comment/collect-comment.component';
import { PortalTicketRefundAdjustmentComponent } from "./portalRefundAdjustment/portalRefundAdjustment.component";
import { BspFindingTicketsComponent } from "./bsp-finding-tickets/bsp-finding-tickets.component";
import { BspTicketResolvedComponent } from "./bsp-finding-tickets/bsp-ticket-resolved/bsp-ticket-resolved.component"
import { AuditReconciliationReportUploadComponent } from "./audit-reconciliation-report-upload/audit-reconciliation-report-upload.component";
import { AuditComparisonWithReconComponent } from "./audit-comparison-with-recon/audit-comparison-with-recon.component";

@NgModule({
  declarations: [
    SupplierWiseReconciliationComponent,
    ReconciliationReportSummaryComponent,
    ReconciliationManualTicketEntryComponent,
    AirAstraPurchaseRefundReportComponent,
    ReconciliationStatusReportComponent,
    AgentWiseBalanceMismatchComponent,
    AgentBalanceMismatchLogComponent,
    ReconciliationTopupComponent,
    TopupMismatchDetailsComponent,
    UploadReconciliationComponent,
    PnrWiseDetailsComponent,
    ReportSummaryIconDetailsComponent,
    PnrWiseDetailsComponent,
    ViewMismatchComponent,
    ViewMismatchComponent,
    ResolveFormComponent,
    ViewSupplierMismatchComponent,
    ReconciliationManualBookingComponent,
    AutoResolveComponent,
    ReconciliationManualResolveComponent,
    ReconciliationManualResolveHistoryComponent,
    MarkupLogHistoryComponent,
    CollectCommentComponent,
    PortalTicketRefundAdjustmentComponent,
    BspFindingTicketsComponent,
    BspTicketResolvedComponent,
    AuditReconciliationReportUploadComponent,
    AuditComparisonWithReconComponent
  ],
  imports: [
    CommonModule,
    SharedModule,
    NgSelectModule,
    FormsModule,
    ReactiveFormsModule,
    NgxPaginationModule,
    ReconciliationRoutingModule,
    NgbModule,
    ChartsModule,
  ]
})

export class ReconciliationModule {
}