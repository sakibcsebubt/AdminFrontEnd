import { LockedTicketListComponent } from './locked-tickets/locked-tickets.component';
import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { AuthGuard } from '../../auth.guard';
import { TicketDetailsEditableComponent } from './ticketDetailsEditable/ticketDetailsEditable.component';
import { TicketreissuedApiListComponent } from './ticketreissued-api-list/ticketreissued-api-list.component';
import { TicketreissuedListComponent } from './ticketreissued-list/ticketreissued-list.component';
import { UniqueIdHistoryComponent } from "./unique-id-history/unique-id-history.component";
import { TicketVoidRequestListComponent } from './ticket-void-requests/ticket-void-requests.component';
import { TicketReissueRequestListComponent } from './ticket-reissue-requests/ticket-reissue-requests.component';

const routes: Routes = [
  {
    path: 'ticket-details-editable/:id/:status',
    component: TicketDetailsEditableComponent,
    canActivate: [AuthGuard],
  },
  {
    path: 're-issued-list',
    component: TicketreissuedListComponent,
    canActivate: [AuthGuard],
  },
  {
    path: 'reissued-api-list',
    component: TicketreissuedApiListComponent,
    canActivate: [AuthGuard],
  },
  {
    path: 'unique-id-history/:bookingId/:uniqueId',
    component: UniqueIdHistoryComponent,
    canActivate: [AuthGuard],
  },
  {
    path: 'ticket-requests-void',
    component: TicketVoidRequestListComponent,
    canActivate: [AuthGuard],
  },
  {
    path: 'ticket-requests-reissue',
    component: TicketReissueRequestListComponent,
    canActivate: [AuthGuard],
  },
  {
    path: 'locked-tickets',
    component: LockedTicketListComponent,
    canActivate: [AuthGuard],
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class TicketsRoutingModule {
}
