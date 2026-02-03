import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { AuthGuard } from 'src/app/auth.guard';
import {B2bUsersActivitySummeryComponent} from './b2b-activity/b2b-users-activity-summery.component';

const routes: Routes = [
  {
    path: 'b2b-users-activity-summery',
    component: B2bUsersActivitySummeryComponent,
    canActivate: [AuthGuard],
    data: {
      title: 'B2B user activity summery',
      breadcrumb: 'B2B user activity summery'
    }
  },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class ActivityMonitoringRoutingModule { }
