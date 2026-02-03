import {NgModule} from '@angular/core';
import {RouterModule, Routes} from '@angular/router';

import { NoteListComponent } from './note-lists/note-list.component';
import { NoteEntryComponent } from '../note-entry/note-entry.component';

const routes: Routes = [
 
  {
    path: 'note-list',
    component: NoteListComponent,
    //canActivate: [AuthGuard],
    data: {
      title: 'Note List',
      breadcrumb: 'Note List'
    }
  },
  {
    path: 'note-entry/:Mode',
    component: NoteEntryComponent,
    //canActivate: [AuthGuard],
    data: {
      title: 'Note Entry',
      breadcrumb: 'Note Entry'
    }
  },
  {
    path: 'Note-view',
    component: NoteListComponent,
    //canActivate: [AuthGuard],
    data: {
      title: 'Note View',
      breadcrumb: 'Note View'
    }
  },
  
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class NoteListRoutingModule {

  getId(url) {
    return 503;
  }
}
