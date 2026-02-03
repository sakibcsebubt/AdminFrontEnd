import {NgModule} from '@angular/core';
import {CommonModule} from '@angular/common';
import { ReactiveFormsModule } from '@angular/forms';
import { NgSelectModule } from '@ng-select/ng-select';
import { FindUserComponent } from './find-user-get-by-email/find-user-get-by-email.component';
import { FindUserRoutingModule } from './find-user.routing.module';
import { NgbModule } from '@ng-bootstrap/ng-bootstrap';

@NgModule({
  declarations: [
    FindUserComponent
  ],
    imports: [
        CommonModule,
        FindUserRoutingModule,
        NgSelectModule,
        ReactiveFormsModule,
        NgbModule
    ]
})
export class FindUserModule {
}

