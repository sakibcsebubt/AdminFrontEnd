import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';
import { AuthGuard } from 'src/app/auth.guard';
import { OtpConfigComponent } from './otp-config/otp-config.component';

const routes: Routes = [
  {
    path: 'otp-config',
    component: OtpConfigComponent,
    canActivate: [AuthGuard],
  },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class GlobalSettingRoutingModule {}
