import {NgModule} from '@angular/core';
import {CommonModule} from '@angular/common';

import {FormsModule, ReactiveFormsModule} from '@angular/forms';
import {NgbModule} from '@ng-bootstrap/ng-bootstrap';
import { NgSelectModule } from '@ng-select/ng-select';
import { NgxPaginationModule } from 'ngx-pagination';
import {ClipboardModule} from "@angular/cdk/clipboard";
import { BookingRoutingModule } from './fail-report.routing.module';
import { BookingFailListComponent } from './booking/booking-fail-list.component';
import { TicketFailListComponent } from './ticket/ticket-fail-list.component';
import { RePriceFailListComponent } from './re-price/reprice-fail-list.component';

@NgModule({
  declarations: [
    BookingFailListComponent,
    TicketFailListComponent,
    RePriceFailListComponent,
  ],
    imports: [
        CommonModule,
        BookingRoutingModule,
        NgSelectModule,
        FormsModule,
        ReactiveFormsModule,
        NgbModule,
        NgxPaginationModule,
        ClipboardModule
    ]
})
export class FailReportModule {
}
