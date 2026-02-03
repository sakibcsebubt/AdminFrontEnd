import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { CountryListComponent } from './country-list/country-list.component';
import { CityListComponent } from './city-list/city-list.component';
import { AuthGuard } from 'src/app/auth.guard';

const routes: Routes = [
  {
    path: 'country-list',
    component: CountryListComponent,
    canActivate:[AuthGuard],
  },
  {
    path: 'city-list',
    component: CityListComponent,
    canActivate:[AuthGuard],
    data: {
      title: "City List",
      breadcrumb: "City List"
    }
  },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class CountryRoutingModule { }
