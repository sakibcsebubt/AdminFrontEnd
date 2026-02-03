import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { VoidRequestListComponent } from './void-request/void-request-list.component';
import { AuthGuard } from 'src/app/auth.guard';
import { VoidQuotationListComponent } from './void-quatation/quotation-list/quotation-list.component';


const routes: Routes = [
 
  {
    path: 'void-request/list',
    component: VoidRequestListComponent,
    canActivate: [AuthGuard],
  },
  {
    path: 'void-quotation/list/:status',
    component: VoidQuotationListComponent,
    canActivate: [AuthGuard],
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class FlightExchangeVoidRoutingModule {
}
