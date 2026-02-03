import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { B2csendQueryComponent } from './b2csend-query/b2csend-query.component';
import { QueryListComponent } from './query-list/query-list.component';

const routes: Routes = [
  { path: 'package-query', component: QueryListComponent, data: { title: "Query", breadcrumb: "Query"} },
  { path: 'send-query', component: B2csendQueryComponent, data: { title: "Send Query", breadcrumb: "Send Query"} }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class PackagesRoutingModule { }
