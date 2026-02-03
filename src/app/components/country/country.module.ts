import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { CountryRoutingModule } from './country-routing.module';
import { CountryListComponent } from './country-list/country-list.component';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { CityListComponent } from './city-list/city-list.component'; 
import { NgbModule } from '@ng-bootstrap/ng-bootstrap';
import { NgxPaginationModule } from 'ngx-pagination';
import { NgSelectModule } from '@ng-select/ng-select';
import { CountryListLogHistoryComponent } from './country-list-log-history/country-list-log-history.component';
import { CityListLogHistoryComponent } from './city-list-log-history/city-list-log-history.component';

@NgModule({
  declarations: [
    CountryListComponent,
    CityListComponent,
    CountryListLogHistoryComponent,
    CityListLogHistoryComponent
  ],
  imports: [
    CommonModule,
    CountryRoutingModule,
    ReactiveFormsModule,
    NgbModule,
    NgxPaginationModule,
    NgSelectModule,
    FormsModule
  ]
})
export class CountryModule { }
