import {NgModule} from '@angular/core';
import {Routes, RouterModule} from '@angular/router';
import {AuthGuard} from 'src/app/auth.guard';
import { SeconderySupplierListComponent } from './secondery-supplier-list/secondery-supplier-list.component';

const routes: Routes = [
  {
    path: 'secondery-supplier',
    component: SeconderySupplierListComponent,
    canActivate: [AuthGuard]
  },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class SupplierRoutingModule {
}
