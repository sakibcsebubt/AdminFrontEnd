
import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { NgbModule } from '@ng-bootstrap/ng-bootstrap';
import { NgxPaginationModule } from "ngx-pagination";
import { NgSelectModule } from '@ng-select/ng-select';
import { SharedModule } from 'src/app/shared/shared.module';
import{EmailSupressedDestinationRoutingModule}from './email-supressed-destination.routing.module'
import { EmailSupressedDestinationComponent } from './email-supressed-destination/email-supressed-destination.component';



@NgModule({
  declarations: [
    EmailSupressedDestinationComponent
  ],
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    NgbModule,
    EmailSupressedDestinationRoutingModule,
    NgxPaginationModule,
    NgSelectModule,
    SharedModule,
  ]
})
export class EmailSupressedDestinationModule { }
