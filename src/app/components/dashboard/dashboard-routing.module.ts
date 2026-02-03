import {NgModule} from '@angular/core';
import {Routes, RouterModule} from '@angular/router';
import {AuthGuard} from 'src/app/auth.guard';
import {ChartDetailsComponent} from './chart-details/chart-details.component';
import {ChartSeemoreComponent} from './chart-seemore/chart-seemore.component';
import {DashboardDetailsComponent} from './dashboard-details/dashboard-details.component';
import {DashboardComponent} from './dashboard.component';
import {
  AirlineWiseSalesReportComponent
} from "./chart-details/airlinewise-sales-report/airlinewise-sales-report.component";
import {DatewiseBookingComponent} from "./chart-details/datewise-booking/datewise-booking.component";
import {DateWiseTicketingComponent} from "./chart-details/datewise-ticketing/datewise-ticketing.component";
import {UserbasedSearchdetailsComponent} from './userbased-searchdetails/userbased-searchdetails.component';
import { TempHomeComponent } from './temp-home/temp-home.component';


const routes: Routes = [
  {
    path: '',
    component: TempHomeComponent,
    canActivate: [AuthGuard],
    data: {
      title: 'Loading...',
      breadcrumb: 'Loading...'
    }
  },
  {
    path: 'default',
    component: DashboardComponent,
    canActivate: [AuthGuard],
    data: {
      title: 'Dashboard',
      breadcrumb: 'Dashboard'
    }
  },
  {
    path: 'chart-details/:chartType/:code',
    component: ChartDetailsComponent,
    canActivate: [AuthGuard],
    data: {
      title: 'Chart Details',
      breadcrumb: 'Chart Details'
    }
  },
  {
    path: 'chart-seemore/:chartType',
    component: ChartSeemoreComponent,
    canActivate: [AuthGuard],
    data: {
      title: 'See more',
      breadcrumb: 'See more'
    }
  },
  {
    path: 'dashboard-details/:data',
    component: DashboardDetailsComponent,
    canActivate: [AuthGuard],
    data: {
      title: 'Details',
      breadcrumb: 'details'
    }
  },
  {
    path: 'airline-wise-sales-report/:data',
    component: AirlineWiseSalesReportComponent,
    canActivate: [AuthGuard],
    data: {
      title: 'Airline Wise Sales Report',
      breadcrumb: 'Airline Wise Sales Report'
    }
  },
  {
    path: 'date-wise-booking-report',
    component: DatewiseBookingComponent,
    canActivate: [AuthGuard],
    data: {
      title: 'Date Wise Booking Report',
      breadcrumb: 'Date Wise Booking Report'
    }
  },
  {
    path: 'date-wise-ticketing-report',
    component: DateWiseTicketingComponent,
    canActivate: [AuthGuard],
    data: {
      title: 'Date Wise Ticketing Report',
      breadcrumb: 'Date Wise Ticketing Report'
    }
  },
  {
    path: 'userbased-searchdetails',
    component: UserbasedSearchdetailsComponent,
    canActivate: [AuthGuard],
    data: {
      title: 'User Base Search Details',
      breadcrumb: 'User Base Search Details'
    }
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class DashboardRoutingModule {
}
