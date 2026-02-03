import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Ng2SmartTableModule } from 'ng2-smart-table';

import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { NgbModule } from '@ng-bootstrap/ng-bootstrap';

import { NgSelectModule } from '@ng-select/ng-select';
import { NgxPaginationModule } from 'ngx-pagination';
import { InvoiceViewComponent } from './invoice-view/invoice.component';
import { InvoiceRoutingModule } from './invoice.routing.module';

@NgModule({
    declarations: [
        InvoiceViewComponent,
    ],
    imports: [
        CommonModule,
        NgbModule,
        Ng2SmartTableModule,
        ReactiveFormsModule,
        NgSelectModule,
        NgxPaginationModule,
        FormsModule,
        InvoiceRoutingModule
    ]
})
export class InvoiceModule {
}
