import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { AuthGuard } from '../../../auth.guard';
import {FlightExchangeAutoManualConfigListComponent} from './flight-exchange-auto-manual-config-list/flight-exchange-auto-manual-config-list.component';


const routes: Routes = [
  {
    path: 'auto-manual/list',
    component: FlightExchangeAutoManualConfigListComponent,
    canActivate: [AuthGuard],
  },

];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class FlightExchangeAutoMunualConfigRoutingModule {
}
