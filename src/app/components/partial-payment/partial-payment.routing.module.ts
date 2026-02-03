import {NgModule} from '@angular/core';
import {RouterModule, Routes} from '@angular/router';
import {AuthGuard} from '../../auth.guard';
import {PartialPaymentAirlineComponent} from "./partial-payment-airline/partial-payment-airline.component";
import {PartialPaymentApplicationComponent} from "./partial-payment-application/partial-payment-application.component";
import {PartialPaymentDashboardComponent} from "./partial-payment-dashboard/partial-payment-dashboard.component";
import {DuePaymentComponent} from "./due-payment/due-payment.component";
import {
  PartialPaymentNotificationConfigComponent
} from "./partial-payment-notification-config/partial-payment-notification-config.component";
import { PartialPaymentDuedaysListComponent } from './partial-payment-duedays-list/partial-payment-duedays-list.component';
import {AdjustedPaymentComponent} from "./adjusted-payment/adjusted-payment.component";
import { DuePaymentSummeryComponent } from './due-payment-summery/due-payment-summery.component';
import { PartialPaymentDenialLogComponent } from './partial-payment-denial-log/partial-payment-denial-log.component';
import { AllPartialPaymentReportComponent } from './all-partial-payment-report/all-partial-payment-report.component';

const routes: Routes = [
  {
    path: 'airline',
    component: PartialPaymentAirlineComponent,
    canActivate: [AuthGuard],
  },
  {
    path: 'application/:status',
    component: PartialPaymentApplicationComponent,
    canActivate: [AuthGuard],
  },
  {
    path: 'dashboard',
    component: PartialPaymentDashboardComponent,
    canActivate: [AuthGuard],
  },
  {
    path: 'due-payment/:status/:agentId/:upcomingDayCount',
    component: DuePaymentComponent,
    canActivate: [AuthGuard],
  },
  {
    path: 'all-partial-payment-report/:status/:agentId/:upcomingDayCount',
    component: AllPartialPaymentReportComponent,
    // canActivate: [AuthGuard],
  },
  {
    path: 'due-payment-summery/:status/:agentId/:upcomingDayCount',
    component: DuePaymentSummeryComponent,
    canActivate: [AuthGuard],
  },
  {
    path: 'notification-configuration',
    component: PartialPaymentNotificationConfigComponent,
    canActivate: [AuthGuard],
  },
  {
    path: 'partial-payment-duedaysList',
    component: PartialPaymentDuedaysListComponent,
    canActivate: [AuthGuard],
  },
  {
    path: 'adjusted-payment',
    component: AdjustedPaymentComponent,
    canActivate: [AuthGuard],
  },
  {
    path: 'denial-logs',
    component: PartialPaymentDenialLogComponent,
    // canActivate: [AuthGuard],
  },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class PartialPaymentRoutingModule {
}
