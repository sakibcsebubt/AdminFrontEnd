import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';

import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { NgbModule } from '@ng-bootstrap/ng-bootstrap';
import { NgSelectModule } from '@ng-select/ng-select';
import { NgxPaginationModule } from 'ngx-pagination';
import { FlightExchangeReissueRoutingModule } from './flight-exchange-reissue.routing.module';
import { ReissueBookingEntryComponent } from './reissue-booking-entry/reissue-booking-entry.component';
import { ReissueHistoryComponent } from './reissue-history/reissue-history.component';
import { ReissueQuotationDeleteComponent } from './reissue-quotation-delete/reissue-quotation-delete.component';
import { ReissueQuotationEntryComponent } from './reissue-quotation-entry/reissue-quotation-entry.component';
import { ReissueQuotationListComponent } from './reissue-quotation-list/reissue-quotation-list.component';
import { ReissueQuotationViewComponent } from './reissue-quotation-view/reissue-quotation-view.component';
import { FlightExchangeReissueReportComponent } from './reissue-report-list/reissue-report-list.component';
import { ReissueRequestDeleteComponent } from './reissue-request-delete/reissue-request-delete.component';
import { ReissueRequestListComponent } from './reissue-request-list/reissue-request-list.component';
import { ReissueOldTicketViewComponent } from './reissue-old-ticket-view/reissue-old-ticket-view.component';
@NgModule({
    declarations: [
        ReissueRequestListComponent,
        ReissueQuotationListComponent,
        ReissueQuotationEntryComponent,
        ReissueQuotationViewComponent,
        ReissueQuotationDeleteComponent,
        ReissueBookingEntryComponent,
        ReissueRequestDeleteComponent,
        ReissueHistoryComponent,
        FlightExchangeReissueReportComponent,
        ReissueOldTicketViewComponent,
    ],
    imports: [
        CommonModule,
        NgSelectModule,
        FormsModule,
        FlightExchangeReissueRoutingModule,
        ReactiveFormsModule,
        NgbModule,
        NgxPaginationModule
    ]
})
export class FlightExchangeReissueModule {
}


