import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { GroupFareRoutingModule } from './group-fare.routing.module';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { NgxPaginationModule } from 'ngx-pagination';
import { NgSelectModule } from '@ng-select/ng-select';
import { Ng2SmartTableModule } from 'ng2-smart-table';
import { NgbModalModule, NgbModule } from '@ng-bootstrap/ng-bootstrap';
import { GroupFareFlightListComponent } from './group-fare-flight-list/group-fare-flight-list.component';
import { GroupFareFlightFormComponent } from './group-fare-flight-form/group-fare-flight-form.component';
import { PassengerListComponent } from './passenger-list/passenger-list.component';
import { PassengerFormComponent } from './passenger-form/passenger-form.component';
import { FeatherIconsComponent } from 'src/app/shared/components/feather-icons/feather-icons.component';
import { SharedModule } from 'src/app/shared/shared.module';
import { PassengerLogHistoryComponent } from './passenger-log-history/passenger-log-history.component';
import { FlightLogHistoryComponent } from './flight-log-history/flight-log-history.component';
import { SampleExcelListComponent } from './sample-excel-list/sample-excel-list.component';
import { SampleExcelFormComponent } from './sample-excel-form/sample-excel-form.component';
import { BookingListComponent } from './booking-list/booking-list.component';
import { BookingFormComponent } from './booking-form/booking-form.component';
import { PassengerFormMultiComponent } from './passenger-form-multi/passenger-form-multi.component';



@NgModule({
  declarations: [
    GroupFareFlightListComponent,
    GroupFareFlightFormComponent,
    PassengerListComponent,
    PassengerFormComponent,
    PassengerLogHistoryComponent,
    FlightLogHistoryComponent,
    SampleExcelListComponent,
    SampleExcelFormComponent,
    BookingListComponent,
    BookingFormComponent,
    PassengerFormMultiComponent
  ],
  imports: [
    CommonModule,
    SharedModule,
    NgbModule,
    Ng2SmartTableModule,
    ReactiveFormsModule,
    NgSelectModule,
    NgxPaginationModule,
    FormsModule,
    GroupFareRoutingModule,
    NgbModalModule,
  ],
})
export class GroupFareModule { }

