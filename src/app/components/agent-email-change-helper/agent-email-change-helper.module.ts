import { NgModule } from '@angular/core';
import { CommonModule, DatePipe, DecimalPipe } from '@angular/common';

import { AgentEmailChangeHelperRoutingModule } from './agent-email-change-helper-routing.module';
import { AgentEmailChangeHelperComponent } from './agent-email-change-helper/agent-email-change-helper.component';
import { NgxPaginationModule } from 'ngx-pagination';
import { Ng2SmartTableModule } from 'ng2-smart-table';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { HttpClientModule } from '@angular/common/http';
import { NgSelectModule } from '@ng-select/ng-select';
import { AngularEditorModule } from '@kolkov/angular-editor';
import { AutocompleteLibModule } from 'angular-ng-autocomplete';
import { NgbActiveModal, NgbModule } from '@ng-bootstrap/ng-bootstrap';


@NgModule({
  declarations: [
    AgentEmailChangeHelperComponent
  ],
  imports: [
    CommonModule,
    NgbModule,
    Ng2SmartTableModule,
    ReactiveFormsModule,
    AgentEmailChangeHelperRoutingModule,
    NgSelectModule,
    HttpClientModule,
    AngularEditorModule,
    AutocompleteLibModule,
    FormsModule,
    NgxPaginationModule,
  ],
  providers: [DatePipe, DecimalPipe,NgbActiveModal],

})
export class AgentEmailChangeHelperModule { }
