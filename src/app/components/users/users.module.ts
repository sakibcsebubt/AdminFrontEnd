import {NgModule} from '@angular/core';
import {CommonModule} from '@angular/common';
import {Ng2SmartTableModule} from 'ng2-smart-table';
import {UsersRoutingModule} from './users-routing.module';
import {UserListComponent} from './user-list/user-list.component';
import {UserEntryComponent} from './user-entry/user-entry.component';
import {FormsModule, ReactiveFormsModule} from '@angular/forms';
import {NgbModule} from '@ng-bootstrap/ng-bootstrap';
import {RoleListComponent} from './role-list/role-list.component';
import {RoleEntryComponent} from './role-entry/role-entry.component';
import {NgSelectModule} from '@ng-select/ng-select';
import {NgxPaginationModule} from 'ngx-pagination';
import {DepartmentsComponent} from './departments/departments.component';
import {GroupsComponent} from './groups/groups.component';
import {ChangePasswordComponent} from './change-password/change-password.component';
import {DesignationComponent} from './designation/designation.component';
import {History2faComponent} from "./user-list/history-2fa/history-2fa.component";
import { UserWhiteIpSettingComponent } from './user-list/user-white-ip-setting/user-white-ip-setting.component';
import { User2FAInfoComponent } from './user-list/user-2fa-info/user-2fa-info.component';
import { User2FALockHistoryComponent } from './user-list/user-2fa-lock-history/user-2fa-lock-history.component';

@NgModule({
  declarations: [
    UserListComponent,
    UserEntryComponent,
    RoleListComponent,
    RoleEntryComponent,
    DepartmentsComponent,
    GroupsComponent,
    ChangePasswordComponent,
    DesignationComponent,
    History2faComponent,
    UserWhiteIpSettingComponent,
    User2FAInfoComponent,
    User2FALockHistoryComponent
  ],
  imports: [
    CommonModule,
    NgbModule,
    Ng2SmartTableModule,
    ReactiveFormsModule,
    UsersRoutingModule,
    NgSelectModule,
    NgxPaginationModule,
    FormsModule
  ]
})
export class UsersModule {
}
