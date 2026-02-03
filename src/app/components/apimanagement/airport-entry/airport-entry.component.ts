import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { Airport } from 'src/app/shared/models/Airport';
import { CommonService } from 'src/app/shared/service/common.service';
import { NotificationService } from 'src/app/shared/service/notification.service';
import { environment } from 'src/environments/environment';

@Component({
  selector: 'app-airport-entry',
  templateUrl: './airport-entry.component.html',
  styleUrls: ['./airport-entry.component.scss']
})
export class AirportEntryComponent implements OnInit {

  public airportForm: FormGroup;
  public isEdit: boolean = false;
  airport: Airport = new Airport();
  public countryList = [];
  public cityList = [];
  constructor(private formBuilder: FormBuilder, private router: Router, private route: ActivatedRoute, private commonSevice: CommonService, private notifyService: NotificationService) {
    this.createAccountForm();
  }
  createAccountForm() {
    this.airportForm = this.formBuilder.group({
      id: [0],
      name: ['', Validators.required],
      code: ['', Validators.required],
      latDeg: ['', Validators.required],
      gpsCode: ['', Validators.required],
      longDeg: ['', Validators.required],
      iataCode: ['', Validators.required],
      timeZone: ['', Validators.required],
      continent: ['', Validators.required],
      elevation: ['', Validators.required],
      localCode: ['', Validators.required],
      country: [null],
      city: [null],
    })
  }

  ngOnInit() {
    this.getCountryList();
    this.loadCities();
    //this.userId=this.route.snapshot.paramMap.get('id')??"";
    if (localStorage.getItem("rowData") != "") {
      this.airport = JSON.parse(localStorage.getItem("rowData"));
      console.log(this.airport)
      this.isEdit = true;
      console.log(this.airport);
    }

    this.airportForm.patchValue({
      id: this.airport.id ?? 0,
      name: this.airport.name ?? "",
      code: this.airport.code ?? "",
      latDeg: this.airport.latDeg ?? "",
      gpsCode: this.airport.gpsCode ?? "",
      longDeg: this.airport.longDeg ?? "",
      iataCode: this.airport.iataCode ?? "",
      timeZone: this.airport.timeZone ?? "",
      continent: this.airport.continent ?? "",
      elevation: this.airport.elevation ?? "",
      localCode: this.airport.localCode ?? "",
      country: this.airport.country ?? "",
      city: this.airport.city ?? "",
    });

  }

  onSubmit() {

    let airportObj = {
      "id": this.airportForm.controls.id.value,
      "name": this.airportForm.controls.name.value,
      "code": this.airportForm.controls.code.value,
      "latDeg": this.airportForm.controls.latDeg.value,
      "gpsCode": this.airportForm.controls.gpsCode.value,
      "longDeg": this.airportForm.controls.longDeg.value,
      "iataCode": this.airportForm.controls.iataCode.value,
      "timeZone": this.airportForm.controls.timeZone.value,
      "continent": this.airportForm.controls.continent.value,
      "elevation": this.airportForm.controls.elevation.value,
      "localCode": this.airportForm.controls.localCode.value,
      "country": this.airportForm.controls.country.value,
      "city": this.airportForm.controls.city.value,
    };
    if (this.airportForm.controls.id.value === 0) {
      this.commonSevice.postData(environment.airportList, airportObj).subscribe(
        (res: any) => {
          if(res>0){
            this.notifyService.showSuccess("Airport successfully created..", "Thanks!");
            this.airportForm.reset();
          }else{
            this.notifyService.showWarning("Airport not created..", "Fail!");
          }
         
        },
        (error) => {
          this.notifyService.showWarning(typeof (error.error) == 'string' ? error.error : "Airport not created..", "Fail!");
          console.log(error)
        }
      );
    }
    else {
      this.commonSevice.putData(environment.airportList, airportObj).subscribe(
        (res: any) => {
          if(res>0){
          this.notifyService.showSuccess("Airport successfully updated..", "Thanks!");
          this.router.navigate(['/apis/airport-list']);
          this.airportForm.reset();
          }
          else{
            this.notifyService.showWarning("Airport not updated..", "Fail!");
          }
        },
        (error) => {
          this.notifyService.showWarning(typeof (error.error) == 'string' ? error.error : "Airport not updated..", "Fail!");
          console.log(error)
        }
      );
    }
  }

  backToList() {
    this.router.navigate(['/apis/airport-list']);
  }

  getCountryList() {
    this.commonSevice.getData(environment.countryDrpodownList).subscribe(
      (res: any) => {
        this.countryList = res;
        console.log(this.countryList);
      });
  }

  loadDropdowns() {
    this.loadCities();
  }

  loadCities() {
    const country = this.airportForm.controls.country.value ?? 0;
    this.commonSevice.getData(environment.cityListByCountryDrpodownList + '/' + country).subscribe(
      (res: any) => {
        this.cityList = res;
        console.log(this.cityList);
      });
  }
}