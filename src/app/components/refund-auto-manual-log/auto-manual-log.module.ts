import { NgModule  } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule } from '@angular/forms';
import { NgbModule } from '@ng-bootstrap/ng-bootstrap';
import { NgxPaginationModule } from 'ngx-pagination';
import { AutoManualLogListComponent } from '../refund-auto-manual-log/auto-manual-log/auto-manual-log-list.component';
import { AutoManualLogRoutingModule } from '../refund-auto-manual-log/auto-manual-log.routing.module';
import { NgSelectModule } from '@ng-select/ng-select';

@NgModule({
    declarations: [
        AutoManualLogListComponent
    ],
    imports: [
        CommonModule,
        ReactiveFormsModule,
        NgbModule,
        NgxPaginationModule,
        AutoManualLogRoutingModule,
        NgSelectModule
    ]
})
export class AutoManualLogModule {
}
