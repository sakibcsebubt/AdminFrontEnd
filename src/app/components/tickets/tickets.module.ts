import { LockedTicketListComponent } from './locked-tickets/locked-tickets.component';
import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { TicketsRoutingModule } from './tickets-routing.module';
import { TicketDetailsEditableComponent } from './ticketDetailsEditable/ticketDetailsEditable.component';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { NgbModule } from '@ng-bootstrap/ng-bootstrap';
import { TicketreissuedListComponent } from './ticketreissued-list/ticketreissued-list.component';
import { NgSelectModule } from '@ng-select/ng-select';
import { NgxPaginationModule } from 'ngx-pagination';
import { TicketreissuedApiListComponent } from './ticketreissued-api-list/ticketreissued-api-list.component';
import { UniqueIdHistoryComponent } from "./unique-id-history/unique-id-history.component";
import { ClipboardModule } from "@angular/cdk/clipboard";
import { TicketVoidRequestListComponent } from './ticket-void-requests/ticket-void-requests.component';
import { TicketReissueRequestListComponent } from './ticket-reissue-requests/ticket-reissue-requests.component';
import { UnlockTicketModalComponent } from './locked-tickets/unlock-ticket-modal/unlock-ticket-modal.component';
import { UnlockTicketLockModal } from './locked-tickets/unlock-ticket-lock-modal/unlock-ticket-lock-modal.component';

@NgModule({
  declarations: [
    TicketDetailsEditableComponent,
    TicketreissuedListComponent,
    TicketreissuedApiListComponent,
    UniqueIdHistoryComponent,
    TicketVoidRequestListComponent,
    TicketReissueRequestListComponent,
    LockedTicketListComponent,
    UnlockTicketModalComponent,
    UnlockTicketLockModal
  ],
  imports: [
    CommonModule,
    TicketsRoutingModule,
    NgSelectModule,
    FormsModule,
    ReactiveFormsModule,
    NgbModule,
    NgxPaginationModule,
    ClipboardModule
  ]
})
export class TicketsModule {
}
