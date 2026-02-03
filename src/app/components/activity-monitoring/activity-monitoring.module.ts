import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import {B2bUsersActivitySummeryComponent} from './b2b-activity/b2b-users-activity-summery.component';
import {ActivityMonitoringRoutingModule} from './activity-monitoring.routing.module';
import {NgbModule} from "@ng-bootstrap/ng-bootstrap";
import {FormsModule} from "@angular/forms";
import {NgxPaginationModule} from "ngx-pagination";
import {NgSelectModule} from "@ng-select/ng-select";

@NgModule({
  declarations: [
    B2bUsersActivitySummeryComponent
  ],
  imports: [
    CommonModule,
    ActivityMonitoringRoutingModule,
    NgbModule,
    FormsModule,
    NgxPaginationModule,
    NgSelectModule
  ]
})
export class ActivityMonitoringModule { }
