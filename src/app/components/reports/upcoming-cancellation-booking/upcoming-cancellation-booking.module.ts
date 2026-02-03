import {NgModule} from '@angular/core';
import {CommonModule} from '@angular/common';
import {UpcomingCancellationBookingRoutingModule} from './upcoming-cancellation-booking-routing.module';
import {ChartsModule} from 'ng2-charts';
import {NgSelectModule} from '@ng-select/ng-select';
import {FormsModule, ReactiveFormsModule} from '@angular/forms';
import {NgbModule} from '@ng-bootstrap/ng-bootstrap';
import {NgxPaginationModule} from 'ngx-pagination';
import {AutocompleteLibModule} from 'angular-ng-autocomplete';
import { SelectDropDownModule } from 'ngx-select-dropdown';
import{UpcomingCancellationBookingComponent} from './upcoming-cancellation-booking-list/upcoming-cancellation-booking.component'
import { UpcomingCancellationBookingActionLogComponent } from './upcoming-cancellation-booking-action-log/upcoming-cancellation-booking-action-log.component';

@NgModule({
  declarations: [
    UpcomingCancellationBookingComponent,
    UpcomingCancellationBookingActionLogComponent
  ],

  imports: [
    CommonModule,
    ChartsModule,
    UpcomingCancellationBookingRoutingModule,
    NgSelectModule,
    FormsModule,
    ReactiveFormsModule,
    NgbModule,
    NgxPaginationModule,
    AutocompleteLibModule,
    SelectDropDownModule
  ]
})
export class UpcomingCancellationBookingModule {
}
