import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { SuspeciousActivityComponent } from './suspecious-activity/suspecious-activity.component';
import { AuthGuard } from 'src/app/auth.guard';
import { ForgetOtpComponent } from './forget-otp/forget-otp.component';

const routes: Routes = [
  {
    path:'forget-password',
    component:SuspeciousActivityComponent,
    //canActivate:[AuthGuard],
    data: {
      title: "Forget Password",
      breadcrumb: "Forget Password"
    }
  },
  {
    path:'forget-otp',
    component:ForgetOtpComponent,
    //canActivate:[AuthGuard],
    data: {
      title: "Forget Otp",
      breadcrumb: "Forget Otp"
    }
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class SuspiciousActivityRoutingModule { }
