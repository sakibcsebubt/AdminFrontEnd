import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { NgbModule } from '@ng-bootstrap/ng-bootstrap';
import { NgSelectModule } from '@ng-select/ng-select';
import { NgxPaginationModule } from 'ngx-pagination';
import { ClipboardModule } from "@angular/cdk/clipboard";
import { FlightExchangeRefundReportComponent } from './report/flight-exchange-refund-report.component';
import { FlightExchangeRefundReportRoutingModule } from './flight-exchange-refund-report.routing.module';

@NgModule({
    declarations: [
        FlightExchangeRefundReportComponent
    ],
    imports: [
        CommonModule,
        NgSelectModule,
        FormsModule,
        ReactiveFormsModule,
        NgbModule,
        NgxPaginationModule,
        ClipboardModule,
        FlightExchangeRefundReportRoutingModule
    ]
})
export class FlightExchangeRefundReportModule {
}
