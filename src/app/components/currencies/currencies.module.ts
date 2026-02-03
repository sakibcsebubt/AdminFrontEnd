import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { CurrenciesRoutingModule } from './currencies-routing.module';
import { CurrencyListComponent } from './currency-list/currency-list.component';
import { CurrencyEntryComponent } from './currency-entry/currency-entry.component';
import { NgbModule } from '@ng-bootstrap/ng-bootstrap';
import { NgSelectModule } from '@ng-select/ng-select';
import { NgxPaginationModule } from 'ngx-pagination';
import { ReactiveFormsModule } from '@angular/forms';
import { CurrencyListHistoryComponent } from './currency-list/currency-list-hsitory/currency-list-history.component';

@NgModule({
  declarations: [
    CurrencyListComponent,
    CurrencyEntryComponent,
    CurrencyListHistoryComponent
  ],
  imports: [
    CommonModule,
    CurrenciesRoutingModule,
    CommonModule,
    NgbModule,
    NgSelectModule,
    NgxPaginationModule,
    ReactiveFormsModule
  ]
})
export class CurrenciesModule { }
