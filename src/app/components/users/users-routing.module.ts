import {NgModule} from '@angular/core';
import {Routes, RouterModule} from '@angular/router';
import {UserListComponent} from './user-list/user-list.component';
import {UserEntryComponent} from './user-entry/user-entry.component';
import {AuthGuard} from 'src/app/auth.guard';
import {RoleListComponent} from './role-list/role-list.component';
import {RoleEntryComponent} from './role-entry/role-entry.component';
import {DepartmentsComponent} from './departments/departments.component';
import {GroupsComponent} from './groups/groups.component';
import {ChangePasswordComponent} from './change-password/change-password.component';
import {DesignationComponent} from './designation/designation.component';

const routes: Routes = [
  {
    path: 'user-list/:type',
    component: UserListComponent,
    // canActivate: [AuthGuard],
    data: {
      title: "User List",
      breadcrumb: "User List"
    }
  },
  {
    path: 'user-entry/:type/:Mode',
    component: UserEntryComponent,
    canActivate: [AuthGuard],
    data: {
      title: "User Entry ",
      breadcrumb: "User Entry"
    }
  },
  {
    path: 'role-list',
    component: RoleListComponent,
    canActivate: [AuthGuard],
    data: {
      title: "Group List",
      breadcrumb: "Group List"
    }
  },
  {
    path: 'role-entry/:Mode',
    component: RoleEntryComponent,
    canActivate: [AuthGuard],
    data: {
      title: "Group Entry ",
      breadcrumb: "Group Entry"
    }
  },
  {
    path: 'department-list',
    component: DepartmentsComponent,
    canActivate: [AuthGuard],
    data: {
      title: "Department List",
      breadcrumb: "Department List"
    }
  },
  {
    path: 'designation-list',
    component: DesignationComponent,
    canActivate: [AuthGuard],
    data: {
      title: "Designation List",
      breadcrumb: "Designation List"
    }
  },
  {
    path: 'change-password',
    component: ChangePasswordComponent,
    canActivate: [AuthGuard],
    data: {
      title: "Change Password",
      breadcrumb: "Change Password"
    }
  },
  {
    path: 'groups-list',
    component: GroupsComponent,
    canActivate: [AuthGuard],
    data: {
      title: "GroupsinRole List",
      breadcrumb: "GroupsinRole List"
    }
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class UsersRoutingModule {
}
