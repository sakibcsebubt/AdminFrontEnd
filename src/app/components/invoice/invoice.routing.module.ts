import {NgModule} from '@angular/core';
import {Routes, RouterModule} from '@angular/router';
import {AuthGuard} from 'src/app/auth.guard';
import { InvoiceViewComponent } from './invoice-view/invoice.component';

const routes: Routes = [
  {
    path: 'view-invoice/:tnxNo',
    component: InvoiceViewComponent,
    canActivate: [AuthGuard]
  },
  {
    path: 'view-invoice',
    component: InvoiceViewComponent,
    canActivate: [AuthGuard]
  },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class InvoiceRoutingModule {
}
