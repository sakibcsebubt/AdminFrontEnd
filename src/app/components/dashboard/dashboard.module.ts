import {NgModule} from '@angular/core';
import {CommonModule} from '@angular/common';
import {DashboardRoutingModule} from './dashboard-routing.module';
import {DashboardComponent} from './dashboard.component';
import {ChartistModule} from 'ng-chartist';
import {SharedModule} from '../../shared/shared.module';
import {ChartDetailsComponent} from './chart-details/chart-details.component';
import {NgxPaginationModule} from 'ngx-pagination';
import {ChartSeemoreComponent} from './chart-seemore/chart-seemore.component';
import {DashboardDetailsComponent} from './dashboard-details/dashboard-details.component';
import {NgbModule} from '@ng-bootstrap/ng-bootstrap';
import {NgSelectModule} from '@ng-select/ng-select';
import {FormsModule, ReactiveFormsModule} from '@angular/forms';
import {
  AirlineWiseSalesReportComponent
} from './chart-details/airlinewise-sales-report/airlinewise-sales-report.component';
import {DatewiseBookingComponent} from './chart-details/datewise-booking/datewise-booking.component';
import {DateWiseTicketingComponent} from './chart-details/datewise-ticketing/datewise-ticketing.component';
import { UserbasedSearchdetailsComponent } from './userbased-searchdetails/userbased-searchdetails.component';
import { TempHomeComponent } from './temp-home/temp-home.component';


@NgModule({
  declarations: [DashboardComponent,
    ChartDetailsComponent,
    ChartSeemoreComponent,
    DashboardDetailsComponent,
    AirlineWiseSalesReportComponent,
    DatewiseBookingComponent,
    DateWiseTicketingComponent,
    UserbasedSearchdetailsComponent,
    TempHomeComponent,
  ],
  imports: [
    CommonModule,
    DashboardRoutingModule,
    SharedModule,
    ChartistModule,
    NgxPaginationModule,
    NgbModule,
    FormsModule,
    ReactiveFormsModule,
    NgSelectModule
  ]
})
export class DashboardModule {
}
