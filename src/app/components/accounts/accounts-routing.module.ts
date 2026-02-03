import {NgModule} from '@angular/core';
import {RouterModule, Routes} from '@angular/router';
import {AuthGuard} from 'src/app/auth.guard';
import {InvoiceEntryComponent} from './invoice-entry/invoice-entry.component';
import {InvoiceListComponent} from './invoice-list/invoice-list.component';
import {ViewInvoiceManualComponent} from './view-invoice-manual/view-invoice-manual.component';
import {ViewReceptComponent} from './view-recept/view-recept.component';

const routes: Routes = [
  {
    path: 'invoice-list/:type',
    component: InvoiceListComponent,
    canActivate: [AuthGuard],
    data: {
      title: "Invoice List",
      breadcrumb: "Invoice List"
    }
  },
  {
    path: 'invoice-entry',
    component: InvoiceEntryComponent,
    canActivate: [AuthGuard],
    data: {
      title: "Invoice Entry ",
      breadcrumb: "Invoice Entry"
    }
  },
  {
    path: 'invoice-update/:id',
    component: InvoiceEntryComponent,
    canActivate: [AuthGuard],
    data: {
      title: "Invoice Update ",
      breadcrumb: "Invoice Update"
    }
  },
  {
    path: 'view-recept/:id',
    component: ViewReceptComponent,
    canActivate: [AuthGuard],
    data: {
      title: "View Receipt ",
      breadcrumb: "view receipt"
    }
  },
  {
    path: 'view-invoice-manual/:id',
    component: ViewInvoiceManualComponent,
    canActivate: [AuthGuard],
    data: {
      title: "View Invoice ",
      breadcrumb: "view Invoice"
    }
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class AccountsRoutingModule {
}
