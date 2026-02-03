import {NgModule} from '@angular/core';
import {CommonModule} from '@angular/common';
import {NgbModule} from '@ng-bootstrap/ng-bootstrap';
import {FormsModule, ReactiveFormsModule} from '@angular/forms';
import {NgxPaginationModule} from 'ngx-pagination';
import { SettingRoutingModule } from './setting-routing.module';
import { SharedModule } from '../../shared/shared.module';
import { CashbackListComponent } from './cashback-list/cashback-list.component';
import { CashbackEntryComponent } from './cashback-entry/cashback-entry.component';
import { CashbackHistoryComponent } from './cashback-history/cashback-history.component';
import { CodeShareBlockComponent } from './code-share-block/code-share-block.component';
import { NoAccessComponent } from './no-access/no-access.component';
import {B2bPnrImportAirlineComponent} from "./b2b-pnr-import-airline/b2b-pnr-import-airline.component";
import {NgSelectModule} from "@ng-select/ng-select";
import {
  B2bPnrImportAirlineComponentHistory
} from "./b2b-pnr-import-airline/b2b-pnr-import-airline-history/b2b-pnr-import-airline-history.component";
import { B2BTicketImportSetting } from './b2b-ticket-import-setting/b2b-ticket-import-setting.component';
import { B2BTicketImportSettingEntryComponent } from './b2b-ticket-import-setting/b2b-ticket-import-setting-entry/b2b-ticket-import-setting-entry.component';
import { B2BTicketInpoerSettingHistory } from './b2b-ticket-import-setting/b2b-ticket-import-setting-history/b2b-ticket-import-setting-history.component';
import { AirlinePartialPaymentConfig } from './airline-refundable-config/airline-refundable-config.component';
import { AirlineRefundableConfigHistory } from './airline-refundable-config/airline-refundable-config-history/airline-refundable-config-history.component';

@NgModule({
  declarations: [
    CashbackListComponent,
    CashbackEntryComponent,
    CashbackHistoryComponent,
    NoAccessComponent,
    CodeShareBlockComponent,
    B2bPnrImportAirlineComponent,
    B2bPnrImportAirlineComponentHistory,
    B2BTicketImportSetting,
    B2BTicketImportSettingEntryComponent,
    B2BTicketInpoerSettingHistory,
    AirlinePartialPaymentConfig,
    AirlineRefundableConfigHistory,
  ],

  imports: [
    CommonModule,
    NgbModule,
    ReactiveFormsModule,
    SettingRoutingModule,
    NgxPaginationModule,
    SharedModule,
    NgSelectModule,
    FormsModule
  ]
})
export class SettingModule {
}
