import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { NgbModule } from '@ng-bootstrap/ng-bootstrap';
import { NgxDatatableModule } from '@swimlane/ngx-datatable';

import { MenusRoutingModule } from './menus-routing.module';
import { ListMenuComponent } from './list-menu/list-menu.component';
import { RoleWiseMenuListComponent } from './role-wise-menu-list/role-wise-menu-list.component';
import { NgSelectModule } from '@ng-select/ng-select';
import { NgxPaginationModule } from 'ngx-pagination';
import { ReactiveFormsModule } from '@angular/forms';
import { RoleWiseMenuEntryComponent } from './role-wise-menu-entry/role-wise-menu-entry.component';
import { ActionListComponent } from './action-list/action-list.component';
import { RoleWiseMenuComponent } from './role-wise-menu/role-wise-menu.component';
import { MenuActionsComponent } from './menu-actions/menu-actions.component';

@NgModule({
  declarations: [
    ListMenuComponent,
    RoleWiseMenuListComponent,
    RoleWiseMenuEntryComponent,
    ActionListComponent,
    RoleWiseMenuComponent,
    MenuActionsComponent],
  imports: [
    CommonModule,
    MenusRoutingModule,
    NgxDatatableModule,
    NgSelectModule,
    NgxPaginationModule,
    ReactiveFormsModule,
    NgbModule
  ]
})
export class MenusModule { }
