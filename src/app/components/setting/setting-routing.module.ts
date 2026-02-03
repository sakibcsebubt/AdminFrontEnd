import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';
import { AuthGuard } from 'src/app/auth.guard';
import { CashbackEntryComponent } from './cashback-entry/cashback-entry.component';
import { CashbackHistoryComponent } from './cashback-history/cashback-history.component';
import { CashbackListComponent } from './cashback-list/cashback-list.component';
import { CodeShareBlockComponent } from './code-share-block/code-share-block.component';
import { NoAccessComponent } from './no-access/no-access.component';
import { B2bPnrImportAirlineComponent } from './b2b-pnr-import-airline/b2b-pnr-import-airline.component';
import { B2BTicketImportSetting } from './b2b-ticket-import-setting/b2b-ticket-import-setting.component';
import { AirlinePartialPaymentConfig } from './airline-refundable-config/airline-refundable-config.component';

const routes: Routes = [
  {
    path: 'cashback-list',
    component: CashbackListComponent,
    canActivate: [AuthGuard],
  },
  {
    path: 'no-access',
    component: NoAccessComponent,
    canActivate: [AuthGuard],
  },
  {
    path: 'cashback-entry/:Mode',
    component: CashbackEntryComponent,
    canActivate: [AuthGuard],
  },
  {
    path: 'cashback-history/:id',
    component: CashbackHistoryComponent,
    canActivate: [AuthGuard],
  },
  {
    path: 'codeshareblock',
    component: CodeShareBlockComponent,
    canActivate: [AuthGuard],
  },
  {
    path: 'b2b-pnr-import-airline',
    component: B2bPnrImportAirlineComponent,
    canActivate: [AuthGuard],
  },
  {
    path: 'b2b-ticket-import-setting',
    component: B2BTicketImportSetting,
    canActivate: [AuthGuard],
  },
  {
    path: 'airline-refundable-config',
    component: AirlinePartialPaymentConfig,
    canActivate: [AuthGuard],
  },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class SettingRoutingModule {}
