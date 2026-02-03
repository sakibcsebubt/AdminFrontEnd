import {NgModule} from '@angular/core';
import {CommonModule} from '@angular/common';
import {Ng2SmartTableModule} from 'ng2-smart-table';

import {FormsModule, ReactiveFormsModule} from '@angular/forms';
import {NgbModule} from '@ng-bootstrap/ng-bootstrap';

import {NgSelectModule} from '@ng-select/ng-select';
import {NgxPaginationModule} from 'ngx-pagination';
import { SeconderySupplierListComponent } from './secondery-supplier-list/secondery-supplier-list.component';
import { SupplierRoutingModule } from './supplier.routing.module';
import { SeconderySupplierEntryComponent } from './secondery-supplier-entry/secondery-supplier-entry.component';
import { SeconderySupplierEntryHistoryComponent } from './secondery-supplier-entry/History/secondery-supplier-entry-history.component';


@NgModule({
  declarations: [
    SeconderySupplierListComponent,
    SeconderySupplierEntryComponent,
    SeconderySupplierEntryHistoryComponent
  ],
  imports: [
    CommonModule,
    NgbModule,
    Ng2SmartTableModule,
    ReactiveFormsModule,
    NgSelectModule,
    NgxPaginationModule,
    SupplierRoutingModule,
    FormsModule,
  ]
})
export class SupplierModule {
}
