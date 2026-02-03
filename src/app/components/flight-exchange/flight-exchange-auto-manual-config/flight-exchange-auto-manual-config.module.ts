import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { NgbModule } from '@ng-bootstrap/ng-bootstrap';
import { NgSelectModule } from '@ng-select/ng-select';
import { NgxPaginationModule } from 'ngx-pagination';
import { ClipboardModule } from "@angular/cdk/clipboard";
import {FlightExchangeAutoMunualConfigRoutingModule} from './flight-exchange-auto-manual-config.routing.module';
import {FlightExchangeAutoManualEntryComponent} from './flight-exchange-auto-manual-config-entry/flight-exchange-auto-manual-config-entry.component';
import {FlightExchangeAutoManualConfigListHistoryComponent} from './flight-exchange-auto-manual-config-list/flight-exchange-config-list-history/flight-exchange-auto-manual-config-list-history.component';
import {FlightExchangeAutoManualConfigListComponent} from './flight-exchange-auto-manual-config-list/flight-exchange-auto-manual-config-list.component'


@NgModule({
    declarations: [
        FlightExchangeAutoManualEntryComponent,
        FlightExchangeAutoManualConfigListHistoryComponent,
        FlightExchangeAutoManualConfigListComponent  
    ],
    imports: [
        CommonModule,
        NgSelectModule,
        FormsModule,
        FlightExchangeAutoMunualConfigRoutingModule,
        ReactiveFormsModule,
        NgbModule,
        NgxPaginationModule,
        ClipboardModule
    ]
})
export class FlightExchangeAutoManulConfigModule {
}
