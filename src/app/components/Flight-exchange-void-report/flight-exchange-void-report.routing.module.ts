import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { AuthGuard } from '../../auth.guard';
import { FlightExchangeVoidReportComponent } from './void-report/flight-exchange-void-report.component';


const routes: Routes = [
    {
        path: 'void-report',
        component: FlightExchangeVoidReportComponent,
        canActivate: [AuthGuard],
    }
];

@NgModule({
    imports: [RouterModule.forChild(routes)],
    exports: [RouterModule]
})
export class FlightExchangeVoidReportRoutingModule {
}
