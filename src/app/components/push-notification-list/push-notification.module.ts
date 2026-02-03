import { NgModule } from '@angular/core';
import {PushNotificationListComponent} from './push-notification-list.component';
import {CommonModule} from '@angular/common';
import {PushNotificationRoutingModule} from './push-notification.routing.module';
import {NgbModule} from "@ng-bootstrap/ng-bootstrap";
import {ReactiveFormsModule} from "@angular/forms";
import {NgSelectModule} from "@ng-select/ng-select";
import {NgxPaginationModule} from "ngx-pagination";

@NgModule({
  declarations: [PushNotificationListComponent],
    imports: [
        CommonModule,
        PushNotificationRoutingModule,
        NgbModule,
        ReactiveFormsModule,
        NgSelectModule,
        NgxPaginationModule
    ]
})

export class PushNotificationModule { }
