import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { AuthGuard } from '../../auth.guard';
import { VoidAutoManualLogListComponent } from '../void-auto-manual-log/auto-manual-log/void-auto-manual-log-list.component';


const routes: Routes = [
  {
    path: 'log-data/list',
    component: VoidAutoManualLogListComponent,
    canActivate: [AuthGuard],
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class VoidAutoManualLogRoutingModule {
}
