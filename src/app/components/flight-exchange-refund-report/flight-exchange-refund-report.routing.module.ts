import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { AuthGuard } from '../../auth.guard';
import { FlightExchangeRefundReportComponent } from './report/flight-exchange-refund-report.component';


const routes: Routes = [
  {
    path: 'refund-report',
    component: FlightExchangeRefundReportComponent,
    canActivate: [AuthGuard],
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class FlightExchangeRefundReportRoutingModule {
}
