import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';
import {UpcomingCancellationBookingComponent} from './upcoming-cancellation-booking-list/upcoming-cancellation-booking.component';
import { UpcomingCancellationBookingActionLogComponent } from './upcoming-cancellation-booking-action-log/upcoming-cancellation-booking-action-log.component';
const routes: Routes = [
  {
    path: 'booking',
    component: UpcomingCancellationBookingComponent,
    //canActivate: [AuthGuard],
    data: {
      title: 'Upcoming Cancellation Booking',
      breadcrumb: 'Upcoming Cancellation Booking'
    }
    
  },
  {
    path: 'booking-log',
    component: UpcomingCancellationBookingActionLogComponent,
    //canActivate: [AuthGuard],
    data: {
      title: 'Upcoming Cancellation Booking Action Log',
      breadcrumb: 'Upcoming Cancellation Booking Action Log'
    }
    
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class UpcomingCancellationBookingRoutingModule {
}

