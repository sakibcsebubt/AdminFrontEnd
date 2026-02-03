import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { AuthGuard } from 'src/app/auth.guard';
import { AgentEmailChangeHelperComponent } from './agent-email-change-helper/agent-email-change-helper.component';

const routes: Routes = [
  {
    path: '',
    component: AgentEmailChangeHelperComponent,
    //canActivate:[AuthGuard],
    data: {
      title: "Agent Email Change",
      breadcrumb: "Agent Email Change"
    }
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class AgentEmailChangeHelperRoutingModule { }
