import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { AccountsRoutingModule } from './accounts-routing.module';
import { InvoiceListComponent } from './invoice-list/invoice-list.component';
import { InvoiceEntryComponent } from './invoice-entry/invoice-entry.component';
import { NgxPaginationModule } from 'ngx-pagination';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { NgSelectModule } from '@ng-select/ng-select';
import { ViewReceptComponent } from './view-recept/view-recept.component';
import { ViewInvoiceManualComponent } from './view-invoice-manual/view-invoice-manual.component';
import {NgbCollapseModule} from "@ng-bootstrap/ng-bootstrap";

@NgModule({
  declarations: [
    InvoiceListComponent,
    InvoiceEntryComponent,
    ViewReceptComponent,
    ViewInvoiceManualComponent
  ],
    imports: [
        CommonModule,
        AccountsRoutingModule,
        NgxPaginationModule,
        FormsModule,
        ReactiveFormsModule,
        NgSelectModule,
        NgbCollapseModule
    ]
})
export class AccountsModule { }
