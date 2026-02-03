import {NgModule} from '@angular/core';
import {CommonModule, DatePipe, DecimalPipe} from '@angular/common';
import {NoteListRoutingModule} from './note-list-routing.module';
import { NoteListComponent } from './note-lists/note-list.component';
import { NoteEntryComponent } from '../note-entry/note-entry.component'
import { ReactiveFormsModule } from '@angular/forms';
import { NgxPaginationModule } from 'ngx-pagination';
import { AutocompleteLibModule } from 'angular-ng-autocomplete';
import { AngularEditorModule } from '@kolkov/angular-editor';
import { HttpClientModule } from '@angular/common/http';
import { NgSelectModule } from '@ng-select/ng-select';
import { Ng2SmartTableModule } from 'ng2-smart-table';
import { NgbModule } from '@ng-bootstrap/ng-bootstrap';
 
@NgModule({

  declarations: [
    NoteListComponent,
    NoteEntryComponent
  ],
  imports: [
    CommonModule,
    NgbModule,
    Ng2SmartTableModule,
    ReactiveFormsModule,
    NoteListRoutingModule,
    NgSelectModule,
    HttpClientModule,
    AngularEditorModule,
    AutocompleteLibModule,
    NgxPaginationModule,
    ReactiveFormsModule,
  ],
  providers: [DatePipe, DecimalPipe],
})
export class NoteListModule {
}
