import {NgModule} from '@angular/core';
import {RouterModule, Routes} from '@angular/router';
import { AuthGuard } from 'src/app/auth.guard';
import { EmailSupressedDestinationComponent } from './email-supressed-destination/email-supressed-destination.component';

const routes: Routes = [
  {
    path: 'list',
    component: EmailSupressedDestinationComponent,
    // canActivate: [AuthGuard],
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class EmailSupressedDestinationRoutingModule {
}
