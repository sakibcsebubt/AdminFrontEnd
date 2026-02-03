import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { NgbModule } from '@ng-bootstrap/ng-bootstrap';
import { NgxPaginationModule } from 'ngx-pagination';
import { NgSelectModule } from '@ng-select/ng-select';
import { B2BFileUploadHistoryRoutingModule } from './b2b-file-upload-history.routing.component';
import { B2BFileUploadHistoryComponent } from './b2b-file-upload-history.component';

@NgModule({
  declarations: [
    B2BFileUploadHistoryComponent
  ],
  imports: [
    CommonModule,
    ReactiveFormsModule,
    NgbModule,
    NgxPaginationModule,
    NgSelectModule,
    FormsModule,
    B2BFileUploadHistoryRoutingModule
  ]
})
export class B2BFileUploadHistoryModule { }
