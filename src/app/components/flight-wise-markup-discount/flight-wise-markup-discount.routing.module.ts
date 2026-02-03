import {NgModule} from '@angular/core';
import {RouterModule, Routes} from '@angular/router';
import { AuthGuard } from 'src/app/auth.guard';
import { FlightWiseMarkupDiscountListComponent } from './flight-wise-markup-discount-list/flight-wise-markup-discount-list.component';

const routes: Routes = [
  {
    path: 'list',
    component: FlightWiseMarkupDiscountListComponent,
    canActivate: [AuthGuard],
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class FlightWiseMarkupDiscountRoutingModule {
}
