import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { PackagesRoutingModule } from './packages-routing.module';
import { QueryListComponent } from './query-list/query-list.component';
import { NgxPaginationModule } from 'ngx-pagination';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { NgSelectModule } from '@ng-select/ng-select';
import { B2csendQueryComponent } from './b2csend-query/b2csend-query.component';


@NgModule({
  declarations: [
    QueryListComponent,
    B2csendQueryComponent
  ],
  imports: [
    CommonModule,
    PackagesRoutingModule,
    NgxPaginationModule,
    FormsModule,
    NgSelectModule,
    ReactiveFormsModule
  ]
})
export class PackagesModule { }
