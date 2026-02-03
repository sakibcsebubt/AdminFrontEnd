import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { AuthGuard } from 'src/app/auth.guard';
import { ReissueQuotationListComponent } from './reissue-quotation-list/reissue-quotation-list.component';
import { FlightExchangeReissueReportComponent } from './reissue-report-list/reissue-report-list.component';
import { ReissueRequestListComponent } from './reissue-request-list/reissue-request-list.component';

const routes: Routes = [
  {
    path: 'reissue-request/list',
    component: ReissueRequestListComponent,
    canActivate: [ AuthGuard ],
  },
  {
    path: 'reissue-quotation/list/:status',
    component: ReissueQuotationListComponent,
    canActivate: [ AuthGuard ],
  },
  {
    path: 'reissue-report',
    component: FlightExchangeReissueReportComponent,
    canActivate: [ AuthGuard ],
  }
];

@NgModule({
  imports: [ RouterModule.forChild(routes) ],
  exports: [ RouterModule ],
})
export class FlightExchangeReissueRoutingModule { }
