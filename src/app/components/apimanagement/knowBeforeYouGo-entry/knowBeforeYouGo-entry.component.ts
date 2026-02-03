import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { NgbCalendar } from '@ng-bootstrap/ng-bootstrap';
import { AngularEditorConfig } from '@kolkov/angular-editor';
import { CommonService } from 'src/app/shared/service/common.service';
import { NotificationService } from 'src/app/shared/service/notification.service';
import { environment } from 'src/environments/environment';

@Component({
  selector: 'app-knowbeforeyougo-entry',
  templateUrl: './knowBeforeYouGo-entry.component.html',
  styleUrls: ['./knowBeforeYouGo-entry.component.scss']
})
export class knowBeforeYouGoEntryComponent implements OnInit {
  config: AngularEditorConfig = {
    editable: true,
    spellcheck: true,
    height: '10rem',
    minHeight: '5rem',
    placeholder: 'Enter text in this rich text editor....',
    defaultParagraphSeparator: 'p',
    defaultFontName: 'Arial',
    customClasses: [
      {
        name: 'Quote',
        class: 'quoteClass',
      },
      {
        name: 'Title Heading',
        class: 'titleHead',
        tag: 'h1',
      },
    ],
  };

  public knowbeforeyougoFrom: FormGroup;
  public isEdit: boolean = false;
  public makeCopy: boolean = false;
  knowbeforeyougo: any;
  public apiList = [];
  public airlineList = [];
  public cabinclassList = [];
  public countryList = [];
  public currencyList = [];
  public applyonList = [];
  public applyforList = [];
  public airportList = [];
  public faretypeList = [];
  public triptypeList = [];
  public markuptypeList = [];
  public commissiontypeList = [];
  public validFromDate;
  public validToDate;
  public role_List = [];
  public originAirportList = [];
  public destinationAirportList = [];
  public zoneList = [];
  agentList = [];
  seconderyApiList = [];

  constructor(private calendar: NgbCalendar,
    private formBuilder: FormBuilder,
    private router: Router,
    private commonSevice: CommonService,
    private notifyService: NotificationService
  ) {
    this.createForm();
  }

  createForm() {
    this.knowbeforeyougoFrom = this.formBuilder.group({
      id: [0],
      ruleName: [null],
      apiId: [null],
      seconderyApiId: [null],
      airlineIds: [''],
      originCountryIds: [''],
      destinationCountryIds: [''],
      validFrom: [null],
      validTo: [null],
      rbDs: [''],
      cabinClass: [null],
      body: ['', Validators.required],
      applyFor: [2],
      originAirportCodes: [''],
      destinationAirportCodes: [''],
      isActive: [true],
      isExcludeOCountry: [false],
      isExcludeDCountry: [false],
      isExcludeOAirport: [false],
      isExcludeDAirport: [false],
      roleName: [null],
      zoneIds: [''],
      agentId: [null],
    },)
  }



  ngOnInit() {
    this.markuptypeList = [
      { id: 1, name: "Percent" }, { id: 2, name: "Flat" }
    ];
    this.commissiontypeList = [
      { id: 1, name: "Percent" }, { id: 2, name: "Flat" }
    ];
    this.currencyList = [
      { id: 1, name: "Taka" }, { id: 2, name: "Doller" }, { id: 3, name: "Indian Rupee" }, { id: 4, name: "Euro" }, {
        id: 5,
        name: "Ringgit"
      }
    ];
    this.applyonList = [
      { id: 1, name: "Total Price" }, { id: 2, name: "Base Price" }
    ];
    this.applyforList = [
      { id: 1, name: "Per Booking" }, { id: 2, name: "Per Passenger" }
    ];
    this.faretypeList = [
      { id: 1, name: "Private" }, { id: 2, name: "Public" }
    ];
    this.triptypeList = [
      { id: 1, name: "One Way" }, { id: 2, name: "Round Trip" }, { id: 3, name: "Multi City" }
    ];
    this.getRoleList();

    this.getApiList();
    this.getCountryList();
    // this.getAirportList();
    this.getAirlineList();
    this.loadZones();
    this.agentListDropdown();
    this.cabinclassList = [
      { id: 0, name: "ALL" }, { id: 1, name: "Economy" }, { id: 2, name: "Primary Economy" }, { id: 3, name: "Business" }
    ];


    if (localStorage.getItem("rowData") != "") {
      this.knowbeforeyougo = JSON.parse(localStorage.getItem("rowData"));
      console.log(this.knowbeforeyougo);
      this.isEdit = true;
      this.makeCopy = this.knowbeforeyougo.makeCopy;
      if (this.makeCopy === true) {
        this.knowbeforeyougo.id = 0
      }

      this.knowbeforeyougoFrom.patchValue({
        id: this.knowbeforeyougo.id ?? 0,
        ruleName: this.knowbeforeyougo.ruleName,
        apiId: this.knowbeforeyougo.apiId,
       // airlineIds: this.knowbeforeyougo.airlineIds != "" ? this.knowbeforeyougo.airlineIds.split(',').map(Number) : "",
        originCountryIds: this.knowbeforeyougo.originCountryIds != "" ? this.knowbeforeyougo.originCountryIds.split(',').map(Number) : "",
        destinationCountryIds: this.knowbeforeyougo.destinationCountryIds != "" ? this.knowbeforeyougo.destinationCountryIds.split(',').map(Number) : "",
        validFrom: this.knowbeforeyougo.validFrom,
        validTo: this.knowbeforeyougo.validTo,
        rbDs: this.knowbeforeyougo.rbDs,
        body:this.knowbeforeyougo.body,
        createdBy:this.knowbeforeyougo.createdBy,
        createdDate:this.knowbeforeyougo.createdDate,
        cabinClass: this.knowbeforeyougo.cabinClass,
        applyFor: 2, // this.knowbeforeyougo.applyFor,
        originAirportCodes: this.knowbeforeyougo.originAirportCodes != "" ? this.knowbeforeyougo.originAirportCodes.split(',') : "",
        destinationAirportCodes: this.knowbeforeyougo.destinationAirportCodes != "" ? this.knowbeforeyougo.destinationAirportCodes.split(',') : "",
        isActive: this.knowbeforeyougo.isActive,
        isExcludeOCountry: this.knowbeforeyougo.isExcludeOCountry,
        isExcludeDCountry: this.knowbeforeyougo.isExcludeDCountry,
        isExcludeOAirport: this.knowbeforeyougo.isExcludeOAirport,
        isExcludeDAirport: this.knowbeforeyougo.isExcludeDAirport,
        roleName: 'B2B',
        zoneIds: this.knowbeforeyougo.zoneIds != "" && this.knowbeforeyougo.zoneIds != null ? this.knowbeforeyougo.zoneIds.split(',').map(Number) : "",
        agentId: this.knowbeforeyougo.agentId,
        seconderyApiId: this.knowbeforeyougo.seconderyApiId,
      });
      this.loadOriginAirports(true);
      this.getSeconderyApiList(this.knowbeforeyougo.apiId);
      this.knowbeforeyougoFrom.controls.airlineIds.setValue(this.knowbeforeyougo.airlineIds != "" ? this.knowbeforeyougo.airlineIds.split(',') : "");
      this.knowbeforeyougoFrom.controls.originAirportCodes.setValue(this.knowbeforeyougo.originAirportCodes != "" ? this.knowbeforeyougo.originAirportCodes.split(',') : "");
      this.knowbeforeyougoFrom.controls.destinationAirportCodes.setValue(this.knowbeforeyougo.destinationAirportCodes != "" ? this.knowbeforeyougo.destinationAirportCodes.split(',') : "");
    }
    this.validFromDate = this.calendar.getToday();
    this.validToDate = this.calendar.getToday();
    if (this.knowbeforeyougo?.validFrom != undefined) {
      var datePartsF = this.knowbeforeyougo.validFrom.split('-');
      this.validFromDate.year = Number(datePartsF[0]);
      this.validFromDate.month = Number(datePartsF[1]);
      this.validFromDate.day = Number(datePartsF[2].split('T')[0]);
    }
    if (this.knowbeforeyougo?.validTo != undefined) {
      var datePartsT = this.knowbeforeyougo.validTo.split('-');
      this.validToDate.year = Number(datePartsT[0]);
      this.validToDate.month = Number(datePartsT[1]);
      this.validToDate.day = Number(datePartsT[2].split('T')[0]);
    }
    this.knowbeforeyougoFrom.controls.validFrom.setValue(this.validFromDate);
    this.knowbeforeyougoFrom.controls.validTo.setValue(this.validToDate);
  }

  onSubmit() {
    if (this.knowbeforeyougoFrom.invalid) {
      this.notifyService.showWarning("Please fill all mandatory fields.", "Warning");
    } else {
      
      

      if (this.knowbeforeyougoFrom.controls.seconderyApiId.value === null) {
        if (this.seconderyApiList.length > 0) {
          this.notifyService.showWarning("Please select secondery supplier", "Sorry!");
          return;
        }
      }
      var validFrom = this.knowbeforeyougoFrom.controls.validFrom.value;
      var validTo = this.knowbeforeyougoFrom.controls.validTo.value;
      let originAirportAll = false;
      let originAirportCode = this.knowbeforeyougoFrom.controls.originAirportCodes.value;
      if (originAirportCode !== undefined && originAirportCode !== null && originAirportCode !== "") {
        originAirportCode?.map((item, index) => {
          if (item === "ALL Airports") {
            originAirportAll = true;
          }
        });
      }
      let destinationAirportAll = false;
      let destinationAirportCode = this.knowbeforeyougoFrom.controls.destinationAirportCodes.value;
      if (destinationAirportCode !== undefined && destinationAirportCode !== null && destinationAirportCode !== "") {
        destinationAirportCode?.map((item, index) => {
          if (item === "ALL Airports") {
            destinationAirportAll = true;
          }
        });
      }
      const Body: string = this.knowbeforeyougoFrom.controls.body.value;
      let dynamicmarkupObj = {
        "id": this.knowbeforeyougoFrom.controls.id.value ?? 0,
        "ruleName": this.knowbeforeyougoFrom.controls.ruleName.value,
        "apiId": this.knowbeforeyougoFrom.controls.apiId.value,
        "airlineIds": this.knowbeforeyougoFrom.controls.airlineIds.value?.toString() ?? '',
        "originCountryIds": this.knowbeforeyougoFrom.controls.originCountryIds.value?.toString() ?? '',
        "destinationCountryIds": this.knowbeforeyougoFrom.controls.destinationCountryIds.value?.toString() ?? '',
        "validFrom": validFrom != null ? validFrom.year + "/" + validFrom.month + "/" + validFrom.day : "",
        "validTo": validTo != null ? validTo.year + "/" + validTo.month + "/" + validTo.day : "",
        "rbDs": this.knowbeforeyougoFrom.controls.rbDs.value?.toString() ?? '',
        "body": Body,
        
        "cabinClass": this.knowbeforeyougoFrom.controls.cabinClass.value,
        "applyFor": 2, //this.knowbeforeyougoFrom.controls.applyFor.value,
        "originAirportCodes": originAirportAll == false ? this.knowbeforeyougoFrom.controls.originAirportCodes.value?.toString() : "ALL Airports",
        "destinationAirportCodes": destinationAirportAll == false ? this.knowbeforeyougoFrom.controls.destinationAirportCodes.value?.toString() : "ALL Airports",
        "isActive": this.knowbeforeyougoFrom.controls.isActive.value,
        "isExcludeOCountry": this.knowbeforeyougoFrom.controls.isExcludeOCountry.value,
        "isExcludeDCountry": this.knowbeforeyougoFrom.controls.isExcludeDCountry.value,
        "isExcludeOAirport": this.knowbeforeyougoFrom.controls.isExcludeOAirport.value,
        "isExcludeDAirport": this.knowbeforeyougoFrom.controls.isExcludeDAirport.value,
        "roleName": 'B2B',
        "zoneIds": this.knowbeforeyougoFrom.controls.zoneIds.value?.toString() ?? '',
        agentId: this.knowbeforeyougoFrom.controls.agentId.value,
        seconderyApiId: this.knowbeforeyougoFrom.controls.seconderyApiId.value,
      };
      if ((this.knowbeforeyougoFrom.controls.id.value ?? 0) === 0) {
        this.commonSevice.postData(environment.knowBeforeYouGo, dynamicmarkupObj).subscribe(
          (res: any) => {
            if (res > 0) {
              this.notifyService.showSuccess("Know Before You Go successfully created..", "Thanks!");
              this.knowbeforeyougoFrom.reset();
              this.knowbeforeyougoFrom.controls.isActive.setValue(true);
              this.knowbeforeyougoFrom.controls.isExcludeOCountry.setValue(false);
              this.knowbeforeyougoFrom.controls.isExcludeDCountry.setValue(false);
              this.knowbeforeyougoFrom.controls.isExcludeOAirport.setValue(false);
              this.knowbeforeyougoFrom.controls.isExcludeDAirport.setValue(false);
              this.router.navigate(['/apis/knowbeforeyougo']);
            } else {
              this.notifyService.showWarning("Know Before You Go not created..", "Fail!");
            }
          },
          (error) => {
            this.notifyService.showWarning("Know Before You Go not created..", "Fail!");
          }
        );
      } else {
        this.commonSevice.putData(environment.knowBeforeYouGo, dynamicmarkupObj).subscribe(
          (res: any) => {
            if (res > 0) {
              this.notifyService.showSuccess("Know Before You Go successfully updated..", "Thanks!");
              this.router.navigate(['/apis/knowbeforeyougo']);
              this.knowbeforeyougoFrom.reset();
            } else {
              this.notifyService.showWarning("No change detected..", "Fail!");
            }
          },
          (error) => {
            this.notifyService.showWarning("Know Before You Go not updated..", "Fail!");
          }
        );
      }
    }
  }

  backToList() {
    this.router.navigate(['/apis/knowbeforeyougo']);
  }


  getApiList() {

    this.commonSevice.getData(environment.apiDrpodownList).subscribe(
      (res: any) => {
        this.apiList = res;
      },
      error => {
        // this.notifyService.showError("Data Not Found.", "Please Try again!");
      }
    );
  }

  getAirlineList() {

    this.commonSevice.getData(environment.airlineListDropdown).subscribe(
      (res: any) => {
        this.airlineList = res;
        //this.knowbeforeyougoFrom.controls.apiId.setValue(this.knowbeforeyougo.apiId);
      },
      error => {
        // this.notifyService.showError("Data Not Found.", "Please Try again!");
      }
    );
  }

  getCountryList() {

    this.commonSevice.getData(environment.countryDrpodownList).subscribe(
      (res: any) => {
        this.countryList = res;
      },
      error => {
        // this.notifyService.showError("Data Not Found.", "Please Try again!");
      }
    );
  }

  getAirportList() {

    this.commonSevice.getData(environment.AirportsDropdown).subscribe(
      (res: any) => {
        this.airportList = res;
        this.airportList.push({ code: "All Airports" })
      },
      error => {
        // this.notifyService.showError("Data Not Found.", "Please Try again!");
      }
    );
  }

  getRoleList() {

    this.commonSevice.getData(environment.roleDropdownList).subscribe(
      (res: any) => {

        this.role_List = res.filter(f => f.id == 2 || f.id == 3 || f.id == 5 || f.id == 6 || f.id == 19);

      },
      (error) => {

      }
    );
  }

  loadOriginAirports(init = false) {
    let paramObj = { countryIds: this.knowbeforeyougoFrom.controls.originCountryIds.value.toString() }
    this.commonSevice.postData(environment.AirportsByCountryDropdown, paramObj).subscribe(
      (res: any) => {
        this.originAirportList = res;
        this.originAirportList.push({ code: "All Airports" });
        if (init) {
          this.loadDestinationAirports();
        }
      },
      () => {
        this.notifyService.showError("Could Not Load Airport For Selected Country", "Error");
      }
    );

  }

  loadDestinationAirports() {
    let paramObj = { countryIds: this.knowbeforeyougoFrom.controls.destinationCountryIds.value.toString() }
    this.commonSevice.postData(environment.AirportsByCountryDropdown, paramObj).subscribe(
      (res: any) => {
        this.destinationAirportList = res;
        this.destinationAirportList.push({ code: "All Airports" })
      },
      () => {
        this.notifyService.showError("Could Not Load Airport For Selected Country", "Error");
      }
    );
  }

  loadZones() {
    // let countryId=this.agentInfoForm.controls.countryId.value;
    this.commonSevice.getData(environment.zoneDropdownList).subscribe(
      (res: any) => {
        this.zoneList = res;
      },
      error => {
        // this.notifyService.showError("Data Not Found.", "Please Try again!");
      }
    );
  }

  agentListDropdown() {
    this.commonSevice.getData(environment.b2bUserDropdown)
      .subscribe((res: any) => {
        this.agentList = res;
      });
  }

  getSeconderyApiList(primaryApiId: number, clear: boolean = false) {
    if (clear === true) {
      this.knowbeforeyougoFrom.controls.seconderyApiId.setValue(null);
    }
    this.seconderyApiList = [];
    if (primaryApiId !== null && primaryApiId !== undefined && primaryApiId !== 0) {
      this.commonSevice.getData(environment.seconderyApiInfoList
        + `?pageNumber=${1}&pageSize=${3000}&primaryApiId=${primaryApiId}`)
        .subscribe((res: any) => {
          if (res.isSuccess === true) {
            this.seconderyApiList = res.data.data;
          } else {
            this.notifyService.showError("Fail", "Something Went Wrong Loading Secondery Supplier List");
          }
        }, () => {
          this.notifyService.showError("Error", "Something Went Wrong Loading Secondery Supplier List");
        });
    }
  }
}


