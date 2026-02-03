import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { AuthGuard } from 'src/app/auth.guard';
import { ActivityLogComponent } from './activity-log/activity-log.component';

const routes: Routes = [
  {
    path: 'activity-log',
    component: ActivityLogComponent,
    canActivate: [AuthGuard],
    data: {
      title: 'Activity log',
      breadcrumb: 'Activity log'
    }
  },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class ActivityRoutingModule { }

