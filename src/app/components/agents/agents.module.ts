import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { AgentsRoutingModule } from './agents-routing.module';
import { AgentinfoDetailsComponent } from './agentinfo-details/agentinfo-details.component';

@NgModule({
  declarations: [
    AgentinfoDetailsComponent
  ],
  imports: [
    CommonModule,
    AgentsRoutingModule
  ]
})
export class AgentsModule { }
