import {NgModule} from '@angular/core';
import {CommonModule} from '@angular/common';

import {FormsModule, ReactiveFormsModule} from '@angular/forms';
import {NgbModule} from '@ng-bootstrap/ng-bootstrap';
import {NgxPaginationModule} from "ngx-pagination";
import {PartialPaymentRoutingModule} from "./partial-payment.routing.module";
import {PartialPaymentAirlineComponent} from "./partial-payment-airline/partial-payment-airline.component";
import {NgSelectModule} from "@ng-select/ng-select";
import {
  PartialPaymentAirlineHistoryComponent
} from "./partial-payment-airline/partial-payment-airline-history/partial-payment-airline-history.component";
import {PartialPaymentApplicationComponent} from "./partial-payment-application/partial-payment-application.component";
import {
  PartialPaymentApplicationApprovalComponent
} from "./partial-payment-application/partial-payment-application-approval/partial-payment-application-approval.component";
import {
  PartialPaymentApplicationHistoryComponent
} from "./partial-payment-application/partial-payment-application-history/partial-payment-application-history.component";
import {PartialPaymentDashboardComponent} from "./partial-payment-dashboard/partial-payment-dashboard.component";
import {SharedModule} from "../../shared/shared.module";
import {DuePaymentComponent} from "./due-payment/due-payment.component";
import { PartialPaymentDuedaysListComponent } from './partial-payment-duedays-list/partial-payment-duedays-list.component';
import {ExtendDuePaymentDateComponent} from "./due-payment/extend-due-payment-date/extend-due-payment-date.component";
import { DateSettlementHistoryComponent } from './date-settlement-history/date-settlement-history.component';
import {
  PartialPaymentNotificationConfigComponent
} from "./partial-payment-notification-config/partial-payment-notification-config.component";
import {
  PartialPaymentNotificationConfigEntryComponent
} from "./partial-payment-notification-config/partial-payment-notification-config-entry/partial-payment-notification-config-entry.component";
import {AdjustedPaymentComponent} from "./adjusted-payment/adjusted-payment.component";
import { DuePaymentSummeryComponent } from './due-payment-summery/due-payment-summery.component';
import { PartialPaymentDueDaysHistoryComponent } from './partial-payment-duedays-list/partial-payment-duedays-history/partial-payment-duedays-history.component';
import { AdjustedPaymentHistoryComponent } from './adjusted-payment/adjusted-payment-history/adjusted-payment-history.component';
import { PartialPaymentDenialLogComponent } from './partial-payment-denial-log/partial-payment-denial-log.component';
import { AllPartialPaymentReportComponent } from './all-partial-payment-report/all-partial-payment-report.component';

@NgModule({
  declarations: [
    PartialPaymentAirlineComponent,
    PartialPaymentAirlineHistoryComponent,
    PartialPaymentApplicationComponent,
    PartialPaymentApplicationApprovalComponent,
    PartialPaymentApplicationHistoryComponent,
    PartialPaymentDashboardComponent,
    DuePaymentComponent,
    PartialPaymentDuedaysListComponent,
    ExtendDuePaymentDateComponent, 
    PartialPaymentNotificationConfigComponent,
    PartialPaymentNotificationConfigEntryComponent,
    AdjustedPaymentComponent, 
    DateSettlementHistoryComponent,
    DuePaymentSummeryComponent,
    PartialPaymentDueDaysHistoryComponent,
    AdjustedPaymentHistoryComponent,
    PartialPaymentDenialLogComponent,
    AllPartialPaymentReportComponent
  ],
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    NgbModule,
    NgxPaginationModule,
    PartialPaymentRoutingModule,
    NgSelectModule,
    SharedModule,
  ]
})
export class PartialPaymentModule {
}
