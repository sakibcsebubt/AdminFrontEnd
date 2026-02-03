import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { NgbModule } from '@ng-bootstrap/ng-bootstrap';
import { NgxPaginationModule } from "ngx-pagination";
import { NgSelectModule } from '@ng-select/ng-select';
import { SharedModule } from 'src/app/shared/shared.module';
import { FlightWiseMarkupDiscountRoutingModule } from './flight-wise-markup-discount.routing.module';
import { FlightWiseMarkupDiscountListComponent } from './flight-wise-markup-discount-list/flight-wise-markup-discount-list.component';
import { FlightWiseMarkupDiscountInsertComponent } from './flight-wise-markup-discount-insert/flight-wise-markup-discount-insert.component';
import { FlightWiseMarkupDiscountHistoryComponent } from './flight-wise-markup-discount-list/flight-wise-markup-discount-history/flight-wise-markup-discount-history.component';

@NgModule({
    declarations: [
        FlightWiseMarkupDiscountListComponent,
        FlightWiseMarkupDiscountInsertComponent,
        FlightWiseMarkupDiscountHistoryComponent,
    ],
    imports: [
        CommonModule,
        FormsModule,
        ReactiveFormsModule,
        NgbModule,
        FlightWiseMarkupDiscountRoutingModule,
        NgxPaginationModule,
        NgSelectModule,
        SharedModule,
    ]
})
export class FlightWiseMarkupDiscountModule {
}
