import { NgModule  } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule } from '@angular/forms';
import { NgbModule } from '@ng-bootstrap/ng-bootstrap';
import { NgxPaginationModule } from 'ngx-pagination';
import { VoidAutoManualLogListComponent } from '../void-auto-manual-log/auto-manual-log/void-auto-manual-log-list.component';
import { VoidAutoManualLogRoutingModule } from '../void-auto-manual-log/void-auto-manual-log.routing.module';
import { NgSelectModule } from '@ng-select/ng-select';

@NgModule({
    declarations: [
        VoidAutoManualLogListComponent
    ],
    imports: [
        CommonModule,
        ReactiveFormsModule,
        NgbModule,
        NgxPaginationModule,
        VoidAutoManualLogRoutingModule,
        NgSelectModule
    ]
})
export class VoidAutoManualLogModule {
}
