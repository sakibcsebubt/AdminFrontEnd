import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { B2BFileUploadHistoryComponent } from './b2b-file-upload-history.component';

const routes: Routes = [
  {
    path: 'list/:agentId/:fileType',
    component: B2BFileUploadHistoryComponent,
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class B2BFileUploadHistoryRoutingModule { }
