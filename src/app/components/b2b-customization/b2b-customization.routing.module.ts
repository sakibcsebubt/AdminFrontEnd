import {NgModule} from '@angular/core';
import {RouterModule, Routes} from '@angular/router';
import {AuthGuard} from '../../auth.guard';
import { B2BCustomizationTopicModule } from './topic/topic.component';
import { B2BCustomizationItemModule } from './item/item.component';
import { B2BCustomizationCategoryComponent } from './category/category-b2b-customization.component';

const routes: Routes = [
  {
    path: 'topic',
    component: B2BCustomizationTopicModule,
    canActivate: [AuthGuard],
  },
  {
    path: 'item/:id',
    component: B2BCustomizationItemModule,
    canActivate: [AuthGuard],
  },
  {
    path: 'category',
    component: B2BCustomizationCategoryComponent,
    canActivate: [AuthGuard],
  },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class B2BCustomizationRoutingModule {
}
