import {NgModule} from '@angular/core';
import {RouterModule, Routes} from '@angular/router';
import {AuthGuard} from 'src/app/auth.guard';
import {CurrencyEntryComponent} from './currency-entry/currency-entry.component';
import {CurrencyListComponent} from './currency-list/currency-list.component';

const routes: Routes = [
  {
    path: 'currency-list',
    component: CurrencyListComponent,
    canActivate: [AuthGuard],
    data: {
      title: "Currency List",
      breadcrumb: "Currency List"
    }
  },
  {
    path: 'currency-entry/:Mode',
    component: CurrencyEntryComponent,
    canActivate: [AuthGuard],
    data: {
      title: "Currency Entry",
      breadcrumb: "Currency Entry"
    }
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class CurrenciesRoutingModule {
}
