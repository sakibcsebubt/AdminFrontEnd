import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { NgbModule } from '@ng-bootstrap/ng-bootstrap';
import { NgSelectModule } from '@ng-select/ng-select';
import { NgxPaginationModule } from 'ngx-pagination';
import { FlightExchangeRulesComponent } from './flight-exchange-config/flight-exchange-config-list/flight-exchange-config-list.component';
import { FlightExchangeRoutingModule } from './flight-exchange.routing.module';
import { FlightExchangeRulesEntryComponent } from './flight-exchange-config/flight-exchange-config-entry/flight-exchange-config-entry.component';
import { FlightExchangeConfigListHistoryComponent } from './flight-exchange-config/flight-exchange-config-list/flight-exchange-config-list-history/flight-exchange-config-list-history.component';
import { RefundRequestListComponent } from './refund/refund-request/refund-request-list.component';
import { RefundQuotationEntryComponent } from './refund/refund-quatation/quotation-entry/quotation-entry.component';
import { RefundQuotationListComponent } from './refund/refund-quatation/quotation-list/quotation-list.component';
import { RefundRequestBasicDataComponent } from './refund/refund-request-basic/refund-request-basic.component';
import { RefundQuotationViewComponent } from './refund/refund-quatation/refund-quotation-view/refund-quotation-view.component';
import { RefundQuotationDeleteComponent } from './refund/refund-quatation/quotation-delete/quotation-delete.component';
import {RefundRequestDeleteComponent} from './refund/refund-request/refund-request-delete/refund-request-delete.component'
import {RefundRequestListHistoryComponent} from './refund/refund-request/refund-request-list-history/refund-request-list-history.component';

@NgModule({
    declarations: [
        FlightExchangeRulesComponent,
        FlightExchangeRulesEntryComponent,
        FlightExchangeConfigListHistoryComponent,
        RefundRequestListComponent,
        RefundQuotationEntryComponent,
        RefundQuotationListComponent,
        RefundRequestBasicDataComponent,
        RefundQuotationViewComponent,
        RefundQuotationDeleteComponent,
        RefundRequestDeleteComponent,
        RefundRequestListHistoryComponent,
    ],
    imports: [
        CommonModule,
        NgSelectModule,
        FormsModule,
        FlightExchangeRoutingModule,
        ReactiveFormsModule,
        NgbModule,
        NgxPaginationModule
    ]
})
export class FlightExchangeModule {
}
