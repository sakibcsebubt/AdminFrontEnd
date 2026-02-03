import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { AuthGuard } from '../../auth.guard';
import { BookingFailListComponent } from './booking/booking-fail-list.component';
import { TicketFailListComponent } from './ticket/ticket-fail-list.component';
import { RePriceFailListComponent } from './re-price/reprice-fail-list.component';


const routes: Routes = [
  {
    path: 'booking/list/:status',
    component: BookingFailListComponent,
    canActivate: [AuthGuard],
  },
  {
    path: 'ticket/list/:status',
    component: TicketFailListComponent,
    canActivate: [AuthGuard],
  },
  {
    path: 'reprice/list/:status',
    component: RePriceFailListComponent,
    canActivate: [AuthGuard],
  },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class BookingRoutingModule {
}
