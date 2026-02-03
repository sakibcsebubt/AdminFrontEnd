import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { AirlineCabinClassRbdListComponent } from './airline-cabin-class-rbd-list/airline-cabin-class-rbd-list.component';
import { AuthGuard } from 'src/app/auth.guard';

const routes: Routes = [
  {
    path: 'list',
    component: AirlineCabinClassRbdListComponent,
    canActivate:[AuthGuard]
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class AirlineCabinClassRbdRoutingModule { }
