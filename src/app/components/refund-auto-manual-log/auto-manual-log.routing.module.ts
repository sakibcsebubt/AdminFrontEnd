import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { AuthGuard } from '../../auth.guard';
import { AutoManualLogListComponent } from '../refund-auto-manual-log/auto-manual-log/auto-manual-log-list.component';


const routes: Routes = [
  {
    path: 'log-data/list',
    component: AutoManualLogListComponent,
    canActivate: [AuthGuard],
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class AutoManualLogRoutingModule {
}
