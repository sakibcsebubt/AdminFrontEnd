import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';

import { FeatherIconsComponent } from './components/feather-icons/feather-icons.component';
import { FooterComponent } from './components/footer/footer.component';
import { HeaderComponent } from './components/header/header.component';
import { SidebarComponent } from './components/sidebar/sidebar.component';

import { ToggleFullscreenDirective } from "./directives/fullscreen.directive";
import { ContentLayoutComponent } from './layout/content-layout/content-layout.component';
import { NavService } from './service/nav.service';
import { WINDOW_PROVIDERS } from './service/windows.service';
import { NgbModule, NgbTypeahead, NgbTypeaheadModule } from '@ng-bootstrap/ng-bootstrap';
import { ConfirmationDialogComponent } from './confirmation-dialog/confirmation-dialog.component';
import { OverlayModule } from '@angular/cdk/overlay'
import { ReleaseNoteModalComponent } from './components/release-note-modal/release-note-modal.component';
import { NgSelectModule } from '@ng-select/ng-select';
import { UpdateTicketInfoComponent } from './update-ticket-info/update-ticket-info.component';
import { NgxPaginationModule } from 'ngx-pagination';
import { TicketUpdateHistoryComponent } from './update-ticket-info/ticket-update-history/ticket-update-history.component';

@NgModule({
  declarations: [
    ToggleFullscreenDirective,
    FeatherIconsComponent,
    FooterComponent,
    HeaderComponent,
    SidebarComponent,
    ContentLayoutComponent,
    ConfirmationDialogComponent,
    ReleaseNoteModalComponent,
    UpdateTicketInfoComponent,
    TicketUpdateHistoryComponent
  ],
  imports: [
    CommonModule,
    RouterModule,
    NgbModule,
    FormsModule,
    OverlayModule,
    FormsModule,
    NgSelectModule,
    NgbTypeaheadModule,
    ReactiveFormsModule,
    NgxPaginationModule
  ],
  providers: [NavService, WINDOW_PROVIDERS],
  exports: [FeatherIconsComponent, ToggleFullscreenDirective]
})
export class SharedModule { }
