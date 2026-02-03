import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { NgbCalendar } from '@ng-bootstrap/ng-bootstrap';
import { CommonService } from 'src/app/shared/service/common.service';
import { NotificationService } from 'src/app/shared/service/notification.service';
import { environment } from 'src/environments/environment';

@Component({
  selector: 'app-dynamicmarkup-entry',
  templateUrl: './dynamicmarkup-entry.component.html',
  styleUrls: ['./dynamicmarkup-entry.component.scss']
})
export class DynamicmarkupEntryComponent implements OnInit {

  public dynamicmarkupForm: FormGroup;
  public isEdit: boolean = false;
  public makeCopy: boolean = false;
  dynamicmarkup: any;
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
  public validFromDate = null;
  public validToDate = null;
  public validFromDateTicket = null;
  public validToDateTicket = null;
  public role_List = [];
  public originAirportList = [];
  public destinationAirportList = [];
  public zoneList = [];
  agentList = [];
  seconderyApiList = [];
  public taxes = [];
  public taxesImport = [];
  public taxCommissionType = [{ id: 0, name: "Percent" }, { id: 1, name: "Flat" }];


  constructor(private calendar: NgbCalendar,
    private formBuilder: FormBuilder,
    private router: Router,
    private commonSevice: CommonService,
    private notifyService: NotificationService
  ) {
    this.createForm();
  }

  createForm() {
    this.dynamicmarkupForm = this.formBuilder.group({
      id: [0],
      ruleName: [null],
      apiId: [null, Validators.required],
      seconderyApiId: [null],
      airlineIds: [''],
      originCountryIds: [''],
      destinationCountryIds: [''],
      validFrom: [null],
      validTo: [null],
      validFromTicket: [null],
      validToTicket: [null],
      rbDs: [''],
      cabinClass: [null, Validators.required],
      markupTypeId: [null],
      markupValue: [0],
      commissionTypeId: [null],
      commissionValue: [0],
      commissionApplyOn: [2],
      markupApplyOn: [null],
      applyFor: [2],
      originAirportCodes: [''],
      destinationAirportCodes: [''],
      fareType: [null],
      tripType: [null],
      isActive: [true],
      isExcludeOCountry: [false],
      isExcludeDCountry: [false],
      isExcludeOAirport: [false],
      isExcludeDAirport: [false],
      roleName: [null, Validators.required],
      zoneIds: [''],
      agentId: [null],
      markupTypeIdImport: [null],
      markupValueImport: [0],
      markupApplyOnImport: [null],
      commissionTypeIdImport: [null],
      commissionValueImport: [0],
      fareTypeImport: [null],
      commissionableTaxes: [],
      taxCommissionType: [],
      taxCommissionValue: [],
      commissionableTaxesImport: [],
      taxCommissionTypeImport: [],
      taxCommissionValueImport: []
    }, { validator: this.customValidationFunction })
  }

  customValidationFunction(formGroup) {
    let markUpValue = formGroup.controls['commissionValue'].value ?? 0;
    let commissionValue = formGroup.controls['markupValue'].value ?? 0;
    return markUpValue < 0 || commissionValue < 0 ? { 'compulsory': true } : null;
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
    this.getTaxList();
    this.getTaxListImport();
    // this.getAirportList();
    this.getAirlineList();
    this.loadZones();
    this.agentListDropdown();
    this.cabinclassList = [
      { id: 0, name: "ALL" }, { id: 1, name: "Economy" }, { id: 2, name: "Primary Economy" }, { id: 3, name: "Business" }
    ];


    if (localStorage.getItem("rowData") != "") {
      this.dynamicmarkup = JSON.parse(localStorage.getItem("rowData"));
      console.log(this.dynamicmarkup);
      this.isEdit = true;
      this.makeCopy = this.dynamicmarkup.makeCopy;
      if (this.makeCopy === true) {
        this.dynamicmarkup.id = 0
      }

      var commissionableTaxes = [];
      if (!this.isNullOrEmpty(this.dynamicmarkup.commissionableTaxTypes)) {
        commissionableTaxes = this.splitString(this.dynamicmarkup.commissionableTaxTypes, ",") ?? [];
      }

      var commissionableTaxesImport = [];
      if (!this.isNullOrEmpty(this.dynamicmarkup.commissionableTaxTypesImport)) {
        commissionableTaxesImport = this.splitString(this.dynamicmarkup.commissionableTaxTypesImport, ",") ?? [];
      }

      if (this.isNullOrEmpty(this.dynamicmarkup.commissionableTaxTypes)) {
        this.dynamicmarkup.taxCommissionType = null;
        this.dynamicmarkup.taxCommissionValue = null;
      }

      if (this.isNullOrEmpty(this.dynamicmarkup.commissionableTaxTypesImport)) {
        this.dynamicmarkup.taxCommissionTypeImport = null;
        this.dynamicmarkup.taxCommissionValueImport = null;
      }

      this.dynamicmarkupForm.patchValue({
        id: this.dynamicmarkup.id ?? 0,
        ruleName: this.dynamicmarkup.ruleName,
        apiId: this.dynamicmarkup.apiId,
        airlineIds: this.dynamicmarkup.airlineIds != "" ? this.dynamicmarkup.airlineIds.split(',').map(Number) : "",
        originCountryIds: this.dynamicmarkup.originCountryIds != "" ? this.dynamicmarkup.originCountryIds.split(',').map(Number) : "",
        destinationCountryIds: this.dynamicmarkup.destinationCountryIds != "" ? this.dynamicmarkup.destinationCountryIds.split(',').map(Number) : "",
        validFrom: this.dynamicmarkup.validFrom,
        validTo: this.dynamicmarkup.validTo,
        validFromTicket: this.dynamicmarkup.validFromTicket,
        validToTicket: this.dynamicmarkup.validToTicket,
        rbDs: this.dynamicmarkup.rbDs,
        cabinClass: this.dynamicmarkup.cabinClass,
        markupTypeId: this.dynamicmarkup.markupTypeId,
        markupValue: this.dynamicmarkup.markupValue,
        commissionTypeId: this.dynamicmarkup.commissionTypeId,
        commissionValue: this.dynamicmarkup.commissionValue,
        commissionApplyOn: 2,// this.dynamicmarkup.commissionApplyOn,
        markupApplyOn: this.dynamicmarkup.markupApplyOn,
        applyFor: 2, // this.dynamicmarkup.applyFor,
        originAirportCodes: this.dynamicmarkup.originAirportCodes != "" ? this.dynamicmarkup.originAirportCodes.split(',') : "",
        destinationAirportCodes: this.dynamicmarkup.destinationAirportCodes != "" ? this.dynamicmarkup.destinationAirportCodes.split(',') : "",
        fareType: this.dynamicmarkup.fareType,
        tripType: this.dynamicmarkup.tripType,
        isActive: this.dynamicmarkup.isActive,
        isExcludeOCountry: this.dynamicmarkup.isExcludeOCountry,
        isExcludeDCountry: this.dynamicmarkup.isExcludeDCountry,
        isExcludeOAirport: this.dynamicmarkup.isExcludeOAirport,
        isExcludeDAirport: this.dynamicmarkup.isExcludeDAirport,
        roleName: this.dynamicmarkup.roleName,
        zoneIds: this.dynamicmarkup.zoneIds != "" && this.dynamicmarkup.zoneIds != null ? this.dynamicmarkup.zoneIds.split(',').map(Number) : "",
        agentId: this.dynamicmarkup.agentId,
        markupTypeIdImport: this.dynamicmarkup.markupTypeIdImport,
        markupValueImport: this.dynamicmarkup.markupValueImport,
        markupApplyOnImport: this.dynamicmarkup.markupApplyOnImport,
        commissionTypeIdImport: this.dynamicmarkup.commissionTypeIdImport,
        commissionValueImport: this.dynamicmarkup.commissionValueImport,
        fareTypeImport: this.dynamicmarkup.fareTypeImport,
        seconderyApiId: this.dynamicmarkup.seconderyApiId,
        commissionableTaxes: commissionableTaxes,
        taxCommissionType: this.dynamicmarkup.taxCommissionType,
        taxCommissionValue: this.dynamicmarkup.taxCommissionValue,
        commissionableTaxesImport: commissionableTaxesImport,
        taxCommissionTypeImport: this.dynamicmarkup.taxCommissionTypeImport,
        taxCommissionValueImport: this.dynamicmarkup.taxCommissionValueImport
      });
      this.loadOriginAirports(true);
      this.getSeconderyApiList(this.dynamicmarkup.apiId);
      this.dynamicmarkupForm.controls.originAirportCodes.setValue(this.dynamicmarkup.originAirportCodes != "" ? this.dynamicmarkup.originAirportCodes.split(',') : "");
      this.dynamicmarkupForm.controls.destinationAirportCodes.setValue(this.dynamicmarkup.destinationAirportCodes != "" ? this.dynamicmarkup.destinationAirportCodes.split(',') : "");
    }

    if (this.dynamicmarkup?.validFrom != undefined) {
      var datePartsF = this.dynamicmarkup.validFrom.split('-');
      this.validFromDate = this.calendar.getToday();
      this.validFromDate.year = Number(datePartsF[0]);
      this.validFromDate.month = Number(datePartsF[1]);
      this.validFromDate.day = Number(datePartsF[2].split('T')[0]);
    }
    if (this.dynamicmarkup?.validTo != undefined) {
      var datePartsT = this.dynamicmarkup.validTo.split('-');
      this.validToDate = this.calendar.getToday();
      this.validToDate.year = Number(datePartsT[0]);
      this.validToDate.month = Number(datePartsT[1]);
      this.validToDate.day = Number(datePartsT[2].split('T')[0]);
    }

    if (this.dynamicmarkup?.validFromTicket != undefined) {
      var datePartsF = this.dynamicmarkup.validFromTicket.split('-');
      this.validFromDateTicket = this.calendar.getToday();
      this.validFromDateTicket.year = Number(datePartsF[0]);
      this.validFromDateTicket.month = Number(datePartsF[1]);
      this.validFromDateTicket.day = Number(datePartsF[2].split('T')[0]);
    }
    if (this.dynamicmarkup?.validToTicket != undefined) {
      var datePartsT = this.dynamicmarkup.validToTicket.split('-');
      this.validToDateTicket = this.calendar.getToday();
      this.validToDateTicket.year = Number(datePartsT[0]);
      this.validToDateTicket.month = Number(datePartsT[1]);
      this.validToDateTicket.day = Number(datePartsT[2].split('T')[0]);
    }

    this.dynamicmarkupForm.controls.validFrom.setValue(this.validFromDate);
    this.dynamicmarkupForm.controls.validTo.setValue(this.validToDate);
    this.dynamicmarkupForm.controls.validFromTicket.setValue(this.validFromDateTicket);
    this.dynamicmarkupForm.controls.validToTicket.setValue(this.validToDateTicket);
  }

  onSubmit() {
    if (this.dynamicmarkupForm.invalid) {
      this.notifyService.showWarning("Please fill all mandatory fields.", "Warning");
    } else {
      if (this.dynamicmarkupForm.controls.markupValue.value > 0) {
        if (this.dynamicmarkupForm.controls.markupTypeId.value == null) {
          this.notifyService.showWarning("Please select markup type", "Sorry!");
          return;
        }

      }
      if (this.dynamicmarkupForm.controls.commissionValue.value > 0) {
        if (this.dynamicmarkupForm.controls.commissionTypeId.value == null) {
          this.notifyService.showWarning("Please select commission type", "Sorry!");
          return;
        }
      }

      if (this.dynamicmarkupForm.controls.seconderyApiId.value === null) {
        if (this.seconderyApiList.length > 0) {
          this.notifyService.showWarning("Please select secondery supplier", "Sorry!");
          return;
        }
      }
      var validFrom = this.dynamicmarkupForm.controls.validFrom.value;
      var validTo = this.dynamicmarkupForm.controls.validTo.value;
      var validFromTicket = this.dynamicmarkupForm.controls.validFromTicket.value;
      var validToTicket = this.dynamicmarkupForm.controls.validToTicket.value;
      let originAirportAll = false;
      let originAirportCode = this.dynamicmarkupForm.controls.originAirportCodes.value;
      if (originAirportCode !== undefined && originAirportCode !== null && originAirportCode !== "") {
        originAirportCode?.map((item, index) => {
          if (item === "ALL Airports") {
            originAirportAll = true;
          }
        });
      }
      let destinationAirportAll = false;
      let destinationAirportCode = this.dynamicmarkupForm.controls.destinationAirportCodes.value;
      if (destinationAirportCode !== undefined && destinationAirportCode !== null && destinationAirportCode !== "") {
        destinationAirportCode?.map((item, index) => {
          if (item === "ALL Airports") {
            destinationAirportAll = true;
          }
        });
      }

      if (this.isNullOrEmpty(this.dynamicmarkupForm.controls.commissionableTaxes.value?.toString())) {
        this.dynamicmarkupForm.controls.taxCommissionType = null;
        this.dynamicmarkupForm.controls.taxCommissionValue = null;
      }
      let dynamicmarkupObj = {
        "id": this.dynamicmarkupForm.controls.id.value ?? 0,
        "ruleName": this.dynamicmarkupForm.controls.ruleName.value,
        "apiId": this.dynamicmarkupForm.controls.apiId.value,
        "airlineIds": this.dynamicmarkupForm.controls.airlineIds.value?.toString() ?? '',
        "originCountryIds": this.dynamicmarkupForm.controls.originCountryIds.value?.toString() ?? '',
        "destinationCountryIds": this.dynamicmarkupForm.controls.destinationCountryIds.value?.toString() ?? '',
        "validFrom": validFrom != null ? validFrom.year + "/" + validFrom.month + "/" + validFrom.day : "",
        "validTo": validTo != null ? validTo.year + "/" + validTo.month + "/" + validTo.day : "",
        "validFromTicket": validFromTicket != null ? validFromTicket.year + "/" + validFromTicket.month + "/" + validFromTicket.day : "",
        "validToTicket": validToTicket != null ? validToTicket.year + "/" + validToTicket.month + "/" + validToTicket.day : "",
        "rbDs": this.dynamicmarkupForm.controls.rbDs.value?.toString() ?? '',
        "cabinClass": this.dynamicmarkupForm.controls.cabinClass.value,
        "markupTypeId": this.dynamicmarkupForm.controls.markupTypeId.value,
        "markupValue": this.dynamicmarkupForm.controls.markupValue.value,
        "commissionTypeId": this.dynamicmarkupForm.controls.commissionTypeId.value,
        "commissionValue": this.dynamicmarkupForm.controls.commissionValue.value,
        "commissionApplyOn": 2,// this.dynamicmarkupForm.controls.commissionApplyOn.value,
        "markupApplyOn": this.dynamicmarkupForm.controls.markupApplyOn.value,
        "applyFor": 2, //this.dynamicmarkupForm.controls.applyFor.value,
        "originAirportCodes": originAirportAll == false ? this.dynamicmarkupForm.controls.originAirportCodes.value?.toString() : "ALL Airports",
        "destinationAirportCodes": destinationAirportAll == false ? this.dynamicmarkupForm.controls.destinationAirportCodes.value?.toString() : "ALL Airports",
        "fareType": this.dynamicmarkupForm.controls.fareType.value,
        "tripType": this.dynamicmarkupForm.controls.tripType.value,
        "isActive": this.dynamicmarkupForm.controls.isActive.value,
        "isExcludeOCountry": this.dynamicmarkupForm.controls.isExcludeOCountry.value,
        "isExcludeDCountry": this.dynamicmarkupForm.controls.isExcludeDCountry.value,
        "isExcludeOAirport": this.dynamicmarkupForm.controls.isExcludeOAirport.value,
        "isExcludeDAirport": this.dynamicmarkupForm.controls.isExcludeDAirport.value,
        "roleName": this.dynamicmarkupForm.controls.roleName.value,
        "zoneIds": this.dynamicmarkupForm.controls.zoneIds.value?.toString() ?? '',
        agentId: this.dynamicmarkupForm.controls.agentId.value,
        markupTypeIdImport: this.dynamicmarkupForm.controls.markupTypeIdImport.value,
        markupValueImport: this.dynamicmarkupForm.controls.markupValueImport.value,
        markupApplyOnImport: this.dynamicmarkupForm.controls.markupApplyOnImport.value,
        commissionTypeIdImport: this.dynamicmarkupForm.controls.commissionTypeIdImport.value,
        commissionValueImport: this.dynamicmarkupForm.controls.commissionValueImport.value,
        fareTypeImport: this.dynamicmarkupForm.controls.fareTypeImport.value,
        seconderyApiId: this.dynamicmarkupForm.controls.seconderyApiId.value,
        commissionableTaxTypes: this.dynamicmarkupForm.controls.commissionableTaxes.value?.toString(),
        taxCommissionType: this.dynamicmarkupForm.controls.taxCommissionType?.value,
        taxCommissionValue: this.dynamicmarkupForm.controls.taxCommissionValue?.value,
        commissionableTaxTypesImport: this.dynamicmarkupForm.controls.commissionableTaxesImport.value?.toString(),
        taxCommissionTypeImport: this.dynamicmarkupForm.controls.taxCommissionTypeImport?.value,
        taxCommissionValueImport: this.dynamicmarkupForm.controls.taxCommissionValueImport?.value

      };
      if ((this.dynamicmarkupForm.controls.id.value ?? 0) === 0) {
        this.commonSevice.postData(environment.dynamicmarkupEntry, dynamicmarkupObj).subscribe(
          (res: any) => {
            if (res > 0) {
              this.notifyService.showSuccess("Dynamic Markup successfully created..", "Thanks!");
              this.dynamicmarkupForm.reset();
              this.dynamicmarkupForm.controls.isActive.setValue(true);
              this.dynamicmarkupForm.controls.isExcludeOCountry.setValue(false);
              this.dynamicmarkupForm.controls.isExcludeDCountry.setValue(false);
              this.dynamicmarkupForm.controls.isExcludeOAirport.setValue(false);
              this.dynamicmarkupForm.controls.isExcludeDAirport.setValue(false);
            } else {
              this.notifyService.showWarning("Dynamic Markup not created..", "Fail!");
            }
          },
          (error) => {
            this.notifyService.showWarning("Dynamic Markup not created..", "Fail!");
          }
        );
      } else {
        this.commonSevice.putData(environment.dynamicmarkupEntry, dynamicmarkupObj).subscribe(
          (res: any) => {
            if (res > 0) {
              this.notifyService.showSuccess("Dynamic Markup successfully updated..", "Thanks!");
              this.router.navigate(['/apis/dynamicmarkup-list']);
              this.dynamicmarkupForm.reset();
            } else {
              this.notifyService.showWarning("Dynamic Markup not updated..", "Fail!");
            }
          },
          (error) => {
            this.notifyService.showWarning("Dynamic Markup not updated..", "Fail!");
          }
        );
      }
    }
  }

  backToList() {
    this.router.navigate(['/apis/dynamicmarkup-list']);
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
        //this.dynamicmarkupForm.controls.apiId.setValue(this.dynamicmarkup.apiId);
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
    let paramObj = { countryIds: this.dynamicmarkupForm.controls.originCountryIds.value.toString() }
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
    let paramObj = { countryIds: this.dynamicmarkupForm.controls.destinationCountryIds.value.toString() }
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
      this.dynamicmarkupForm.controls.seconderyApiId.setValue(null);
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

  getTaxList() {
    this.commonSevice.getData(environment.allTaxes)
      .subscribe((res: any) => {
        if (res.length > 0) {
          this.taxes = res;
        }
      }, () => {
        this.notifyService.showError("Error", "Something Went Wrong Loading Secondery Supplier List");
      });
  }

  getTaxListImport() {
    this.commonSevice.getData(environment.allTaxesImport)
      .subscribe((res: any) => {
        if (res.length > 0) {
          this.taxesImport = res;
        }
      }, () => {
        this.notifyService.showError("Error", "Commissionalble tax list not found");
      });
  }

  selectCommissionableTaxes(init = false) {
    let paramObj = { taxCodes: this.dynamicmarkupForm.controls.commissionableTaxes.value?.toString() };
  }

  splitString(str: string, separator: string): string[] {
    var result = str.split(separator);
    result.forEach(x => x.trim());
    return result;
  }

  isNullOrEmpty(value: string | null | undefined): boolean {
    return value === null || value === undefined || value.trim() === "";
  }
}


