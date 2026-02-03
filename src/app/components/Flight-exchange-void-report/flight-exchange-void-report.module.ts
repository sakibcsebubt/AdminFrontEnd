import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { NgbModule } from '@ng-bootstrap/ng-bootstrap';
import { NgSelectModule } from '@ng-select/ng-select';
import { NgxPaginationModule } from 'ngx-pagination';
import { ClipboardModule } from "@angular/cdk/clipboard";
import { FlightExchangeVoidReportComponent } from './void-report/flight-exchange-void-report.component';
import { FlightExchangeVoidReportRoutingModule } from './flight-exchange-void-report.routing.module';

@NgModule({
    declarations: [
        FlightExchangeVoidReportComponent
    ],
    imports: [
        CommonModule,
        NgSelectModule,
        FormsModule,
        ReactiveFormsModule,
        NgbModule,
        NgxPaginationModule,
        ClipboardModule,
        FlightExchangeVoidReportRoutingModule
    ]
})
export class FlightExchangeVoidReportModule {
}
