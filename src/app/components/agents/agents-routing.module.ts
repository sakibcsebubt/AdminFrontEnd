import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { AuthGuard } from 'src/app/auth.guard';
import { AgentinfoDetailsComponent } from './agentinfo-details/agentinfo-details.component';

const routes: Routes = [
  {
    path: 'agentinfo-details/:data',
    component: AgentinfoDetailsComponent,
    canActivate:[AuthGuard],
    data: {
      title: "Agent Info details",
      breadcrumb: "Agent info details"
    }
  },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class AgentsRoutingModule { }
