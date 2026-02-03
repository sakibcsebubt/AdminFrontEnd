import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { NgbModule } from '@ng-bootstrap/ng-bootstrap';
import { NgxPaginationModule } from 'ngx-pagination';
import { NgSelectModule } from '@ng-select/ng-select';
import { AirlineCabinClassRbdRoutingModule } from './airline-cabin-class-rbd.routing.module';
import { AirlineCabinClassRbdListComponent } from './airline-cabin-class-rbd-list/airline-cabin-class-rbd-list.component';
import { AirlineCabinClassRbdEntryComponent } from './airline-cabin-class-rbd-entry/airline-cabin-class-rbd-entry.component';
import { AirlineCabinClassRbdHistoryComponent } from './airline-cabin-class-rbd-history/airline-cabin-class-rbd-history.component';

@NgModule({
  declarations: [
    AirlineCabinClassRbdListComponent,
    AirlineCabinClassRbdEntryComponent,
    AirlineCabinClassRbdHistoryComponent
  ],
  imports: [
    CommonModule,
    ReactiveFormsModule,
    NgbModule,
    NgxPaginationModule,
    NgSelectModule,
    FormsModule,
    AirlineCabinClassRbdRoutingModule
  ]
})
export class AirlineCabinClassRbdModule { }
