import {NgModule} from '@angular/core';
import {Routes, RouterModule} from '@angular/router';
import {AuthGuard} from 'src/app/auth.guard';
import { GroupFareFlightListComponent } from './group-fare-flight-list/group-fare-flight-list.component';
import { PassengerListComponent } from './passenger-list/passenger-list.component';
import { SampleExcelListComponent } from './sample-excel-list/sample-excel-list.component';
import { BookingListComponent } from './booking-list/booking-list.component';

const routes: Routes = [
  {
    path: 'flight-list',
    component: GroupFareFlightListComponent,
    canActivate: [AuthGuard]
  },
  {
    path: 'passenger-list/:flightId',
    component: PassengerListComponent,
    // canActivate: [AuthGuard] // TODO: Re-enable
  },
  {
    path: 'sample-excel',
    component: SampleExcelListComponent,
    canActivate: [AuthGuard]
  },
  {
    path:'booking-list',
    component: BookingListComponent
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class GroupFareRoutingModule {
}

