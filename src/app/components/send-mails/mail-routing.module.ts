import {NgModule} from '@angular/core';
import {Routes, RouterModule} from '@angular/router';
import { SendMailsToAllComponent } from './send-mails-to-all/send-mails-to-all.component';
import { AuthGuard } from 'src/app/auth.guard';

const routes: Routes = [
  {
    path: 'send-mails-to-all',
    component: SendMailsToAllComponent,
    canActivate: [AuthGuard],
    data: {
      title: "Send Mail",
      breadcrumb: "Send Mail"
    }
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class SendMailsRoutingModule {
}
