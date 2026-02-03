import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { FindUserComponent } from './find-user-get-by-email/find-user-get-by-email.component';
import { AuthGuard } from 'src/app/auth.guard';

const routes: Routes = [
  {
    path: 'find-user',
    component: FindUserComponent,
    canActivate:[AuthGuard],
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class FindUserRoutingModule { }
