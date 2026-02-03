import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { AuthGuard } from '../../auth.guard';
import { FlightExchangeRulesComponent } from './flight-exchange-config/flight-exchange-config-list/flight-exchange-config-list.component';
import { RefundRequestListComponent } from './refund/refund-request/refund-request-list.component';
import { RefundQuotationListComponent } from './refund/refund-quatation/quotation-list/quotation-list.component';
import { AutoManualLogListComponent } from '../refund-auto-manual-log/auto-manual-log/auto-manual-log-list.component';


const routes: Routes = [
  {
    path: 'rules',
    component: FlightExchangeRulesComponent,
    canActivate: [AuthGuard],
  },
  {
    path: 'refund-request/list',
    component: RefundRequestListComponent,
    canActivate: [AuthGuard],
  },
  {
    path: 'refund-quotation/list/:status',
    component: RefundQuotationListComponent,
    canActivate: [AuthGuard],
  },
  {
    path: 'log-data/list',
    component: AutoManualLogListComponent,
    canActivate: [AuthGuard],
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class FlightExchangeRoutingModule {
}
