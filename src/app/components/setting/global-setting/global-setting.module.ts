import {NgModule} from '@angular/core';
import {CommonModule} from '@angular/common';
import {NgbModule} from '@ng-bootstrap/ng-bootstrap';
import {FormsModule, ReactiveFormsModule} from '@angular/forms';
import {NgxPaginationModule} from 'ngx-pagination';
import {NgSelectModule} from "@ng-select/ng-select";
import { OtpConfigComponent } from './otp-config/otp-config.component';
import { GlobalSettingRoutingModule } from './global-setting.routing.module';


@NgModule({
  declarations: [
    OtpConfigComponent
  ],

  imports: [
    CommonModule,
    NgbModule,
    ReactiveFormsModule,
    GlobalSettingRoutingModule,
    NgxPaginationModule,
    NgSelectModule,
    FormsModule
  ]
})
export class GlobalSettingModule {
}
