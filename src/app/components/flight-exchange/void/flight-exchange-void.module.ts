import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { NgbModule } from '@ng-bootstrap/ng-bootstrap';
import { NgSelectModule } from '@ng-select/ng-select';
import { NgxPaginationModule } from 'ngx-pagination';
import { FlightExchangeVoidRoutingModule } from './flight-exchange-void.routing.module';
import { VoidRequestListComponent } from './void-request/void-request-list.component';
import { VoidRequestBasicDataComponent } from './void-request-basic/void-request-basic.component';
import { VoidQuotationEntryComponent } from './void-quatation/quotation-entry/quotation-entry.component';
import { VoidQuotationListComponent } from './void-quatation/quotation-list/quotation-list.component';
import { VoidRequestListHistoryComponent } from './void-request/void-request-list-history/void-request-list-history.component';
import { VoidRequestDeleteComponent } from './void-request/void-request-delete/void-request-delete.component';
import { VoidQuotationViewComponent } from './void-quatation/void-quotation-view/void-quotation-view.component';
import { VoidQuotationDeleteComponent } from './void-quatation/quotation-delete/quotation-delete.component';


@NgModule({
    declarations: [
        VoidRequestListComponent,
        VoidRequestBasicDataComponent,
        VoidQuotationEntryComponent,
        VoidQuotationListComponent,
        VoidQuotationViewComponent,
        VoidQuotationDeleteComponent,
        VoidRequestDeleteComponent,
        VoidRequestListHistoryComponent
    ],
    imports: [
        CommonModule,
        NgSelectModule,
        FormsModule,
        FlightExchangeVoidRoutingModule,
        ReactiveFormsModule,
        NgbModule,
        NgxPaginationModule
    ]
})
export class FlightExchangeModule {
}
