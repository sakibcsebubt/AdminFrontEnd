import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SuspiciousActivityRoutingModule } from './suspicious-activity-routing.module';
import { SuspeciousActivityComponent } from './suspecious-activity/suspecious-activity.component';
import { NgxPaginationModule } from 'ngx-pagination';
import { NgSelectModule } from '@ng-select/ng-select';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { NgbModule } from '@ng-bootstrap/ng-bootstrap';
import { ForgetOtpComponent } from './forget-otp/forget-otp.component';

@NgModule({
  declarations: [
    SuspeciousActivityComponent,
    ForgetOtpComponent
  ],
  imports: [
    CommonModule, 
    SuspiciousActivityRoutingModule,
    NgxPaginationModule,
    NgSelectModule,
    FormsModule,
    NgbModule ,
    ReactiveFormsModule,
  ]
})
export class SuspiciousActivityModule { }
