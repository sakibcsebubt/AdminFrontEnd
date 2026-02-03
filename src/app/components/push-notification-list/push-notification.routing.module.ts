import {NgModule} from '@angular/core';
import {Routes, RouterModule} from '@angular/router';
import {AuthGuard} from 'src/app/auth.guard';
import {PushNotificationListComponent} from './push-notification-list.component';

const routes: Routes = [
  {
    path: 'push-notification-list',
    component: PushNotificationListComponent,
    canActivate: [AuthGuard],
    data: {
      title: 'Push Notification List',
      breadcrumb: 'Push Notification List',
    }
  },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class PushNotificationRoutingModule {
}
