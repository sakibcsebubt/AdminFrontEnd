import {NgModule} from '@angular/core';
import {Routes, RouterModule} from '@angular/router';
import {ListMenuComponent} from './list-menu/list-menu.component';
// import {CreateMenuComponent} from './create-menu/create-menu.component';
import {RoleWiseMenuListComponent} from './role-wise-menu-list/role-wise-menu-list.component';
import {RoleWiseMenuEntryComponent} from './role-wise-menu-entry/role-wise-menu-entry.component';
import {ActionListComponent} from './action-list/action-list.component';
import {RoleWiseMenuComponent} from './role-wise-menu/role-wise-menu.component';
import { MenuActionsComponent } from './menu-actions/menu-actions.component';
import { AuthGuard } from 'src/app/auth.guard';

const routes: Routes = [
  {
    path: 'list-menu',
    component: ListMenuComponent,
    //canActivate: [AuthGuard],
    data: {
      title: "Menu Lists",
      breadcrumb: "Menu Lists"
    }
  },
  {
    path: 'role-wise-menu-list',
    component: RoleWiseMenuListComponent,
    canActivate: [AuthGuard],
    data: {
      title: "Role Wise Menu Lists",
      breadcrumb: "Role Wise Menu Lists"
    }
  },
  {
    path: 'role-wise-menu-entry/:type',
    component: RoleWiseMenuEntryComponent,
    canActivate: [AuthGuard],
    data: {
      title: "Role Wise Menu",
      breadcrumb: "Role Wise Menu"
    }
  },
  // {
  //   path: 'create-menu',
  //   component: CreateMenuComponent,
  //   canActivate: [AuthGuard],
  //   data: {
  //     title: "Create Menu",
  //     breadcrumb: "Create Menu"
  //   }
  // },
  {
    path: 'action-list',
    component: ActionListComponent,
    canActivate: [AuthGuard],
    data: {
      title: "Action list",
      breadcrumb: "Action list"
    }
  },
  {
    path: 'menu-permission',
    component: RoleWiseMenuComponent,
    //canActivate: [AuthGuard],
    data: {
      title: "Menu Permission",
      breadcrumb: "Menu permission"
    }
  },
  {
    path: 'menu-actions',
    component: MenuActionsComponent,
    // canActivate: [AuthGuard],
    data: {
      title: "Menu Actions",
      breadcrumb: "Menu Actions"
    }
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class MenusRoutingModule {
}
