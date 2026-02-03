import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, ValidationErrors, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { CommonService } from 'src/app/shared/service/common.service';
import { NotificationService } from 'src/app/shared/service/notification.service';
import { environment } from 'src/environments/environment';
import { Location } from '@angular/common';
import { ClientSettings } from 'src/settings/clientSettings';

@Component({
  selector: 'app-agentinfo-entry',
  templateUrl: './agentinfo-entry.component.html',
  styleUrls: ['./agentinfo-entry.component.scss']
})

export class AgentinfoEntryComponent implements OnInit {

  public agentInfoForm: FormGroup;
  public isEdit = false;
  agentInfo: any;
  public countryList = [];
  public zoneList = [];
  public cityList = [];
  public categoryList = [];
  public userList = [];
  public accountmanagerList = [];
  public fileName = '';
  public logoSrc: string = null;
  public tradeLicenseSrc: string = null;
  public aviationLicenseSrc: string = null;
  public nidFrontSrc: string = null;
  public currencyList = [];
  public errorObj: any;
  public status = '';
  clientInfo: any;
  client: ClientSettings = new ClientSettings();
  // uploadedFileLocalUrl: string = environment.baseUrl + 'wwwroot/Uploads/B2B/Registration/';
  // logoLocalUrl: string = this.uploadedFileLocalUrl + 'Logo/';
  // tradeLicenseLocalUrl: string = this.uploadedFileLocalUrl + 'TradeLisence/';
  // aviationLicenseLocalUrl: string = this.uploadedFileLocalUrl + 'CivilAviationCertificate/';
  // nidFrontLocalUrl: string = this.uploadedFileLocalUrl + 'NidFront/';

  constructor(
    private formBuilder: FormBuilder,
    private router: Router,
    private route: ActivatedRoute,
    private commonSevice: CommonService,
    private notifyService: NotificationService,
    private location: Location
  ) {
    this.createForm();
  }

  createForm() {
    this.agentInfoForm = this.formBuilder.group({
      id: [0],
      categoryIds: [null, [Validators.required]],
      name: [null, [Validators.required]],
      mobileNo: [null, [Validators.required]],
      // email: [null, Validators.compose([Validators.required, Validators.pattern('^[a-zA-Z0-9_\\.-]+@([a-zA-Z0-9-]+\\.)+[a-zA-Z]{2,6}$')])],
      // alternativeEmail: [null, Validators.pattern('^[a-zA-Z0-9_\\.-]+@([a-zA-Z0-9-]+\\.)+[a-zA-Z]{2,6}$')],
      address: [null, [Validators.required]],
      countryId: [null, [Validators.required]],
      cityId: [null, [Validators.required]],
      zoneId: [null],
      postalCode: [''],
      bankDetails: [''],
      logoName: [''],
      tradeLicense: [''],
      aviationLicense: [''],
      accountManagerId: [null, [Validators.required]],
      currencyId: [null, [Validators.required]],
    });
  }

  ngOnInit() {
    this.clientInfo = this.client.getClientInfo();
    this.getCurrencyList();
    this.getCountryList();
    this.getCategoryList();
    //this.getAccountManagerList();
    this.status = this.route.snapshot.params.status;
    if (localStorage.getItem('rowData') !== '') {
      this.agentInfo = JSON.parse(localStorage.getItem('rowData'));
      console.log(this.agentInfo);
      if (this.agentInfo?.uploadedLogo === true) {
        this.logoSrc = this.agentInfo.uploadedLogoLink;
      }
      if (this.agentInfo?.uploadedTradelisence === true) {
        this.tradeLicenseSrc = this.agentInfo.uploadedFileTradeLisenceLink;
      }
      if (this.agentInfo?.uploadedAviationLicense === true) {
        this.aviationLicenseSrc = this.agentInfo.uploadedAviationLicenseLink;
      }
      if (this.agentInfo?.uploadedNidFront === true) {
        this.nidFrontSrc = this.agentInfo.uploadedNidFrontLink;
      }
      console.log(this.agentInfo);
      this.isEdit = true;
      this.agentInfoForm.controls.countryId.setValue(this.agentInfo.countryId);
      this.loadZones();
      this.agentInfoForm.controls.zoneId.setValue(this.agentInfo.zoneId);
      this.loadCities();
      
      this.agentInfoForm.controls.cityId.setValue(this.agentInfo.cityId);
      if(this.agentInfoForm.controls.zoneId.value!=null){
      this.getAccountManagerList();}
      this.agentInfoForm.controls.accountManagerId.setValue(this.agentInfo.accountManagerId);
    }

    let catList = [];
    if (this.agentInfo.categoryIdStr != null && this.agentInfo.categoryIdStr !== '') {
      catList = this.agentInfo.categoryIdStr.split(',').map(Number);
    }
    this.agentInfoForm.reset();
    if (this.agentInfo !== null && this.agentInfo !== undefined && this.agentInfo.id !== 0) {
      this.agentInfoForm.patchValue({
        id: this.agentInfo.id ?? 0,
        categoryIds: catList,
        name: this.agentInfo.name,
        contactPerson: this.agentInfo.contactPerson,
        mobileNo: this.agentInfo.mobileNo,
        // email: this.agentInfo.email,
        // alternativeEmail: this.agentInfo.alternativeEmail,
        address: this.agentInfo.address,
        countryId: this.agentInfo.countryId,
        zoneId: this.agentInfo.zoneId,
        cityId: this.agentInfo.cityId,
        postalCode: this.agentInfo.postalCode,
        bankDetails: this.agentInfo.bankDetails,
        // logoName: null,
        // tradeLicense: null,
        // aviationLicense: null,
        accountManagerId: this.agentInfo.accountManagerId,
        apiUserId: this.agentInfo.apiUserId,
        currencyId: this.agentInfo.currencyId,
      });
    } else {
      this.agentInfoForm.controls.currencyId.setValue(1);
      this.agentInfoForm.controls.countryId.setValue(128);
    }
    this.loadZones();
    this.loadCities();
  }

  getFormValidationErrors(form: FormGroup) {
    const result = [];
    Object.keys(form.controls).forEach(key => {
      const controlErrors: ValidationErrors = form.get(key).errors;
      if (controlErrors) {
        Object.keys(controlErrors).forEach(keyError => {
          result.push({
            control: key,
            error: keyError,
            message: key + ' ' + keyError
          });
        });
      }
    });
    return result;
  }

  onSubmit() {
    this.findInvalidControls();
    if (this.agentInfoForm.valid) {
      const agentInfoObj = {
        id: this.agentInfoForm.controls.id.value ?? 0,
        categoryIdStr: this.agentInfoForm.controls.categoryIds.value.toString(),
        code: this.agentInfo.code,
        name: this.agentInfoForm.controls.name.value,
        mobileNo: this.agentInfoForm.controls.mobileNo.value,
        // email: this.agentInfoForm.controls.email.value,
        // alternativeEmail: this.agentInfoForm.controls.alternativeEmail.value,
        address: this.agentInfoForm.controls.address.value,
        countryId: this.agentInfoForm.controls.countryId.value,
        countryName: '',
        zoneId: this.agentInfoForm.controls.zoneId.value,
        cityId: this.agentInfoForm.controls.cityId.value,
        postalCode: this.agentInfoForm.controls.postalCode.value,
        zoneName: '',
        bankDetails: this.agentInfoForm.controls.bankDetails.value,
        // logoName: this.agentInfoForm.controls.logoName.value,
        // tradeLicense: this.agentInfoForm.controls.tradeLicense.value,
        // aviationLicense: this.agentInfoForm.controls.aviationLicense.value,
        accountManagerId: this.agentInfoForm.controls.accountManagerId.value,
        accountManagerName: '',
        apiUserId: 0,
        apiUserName: '',
        currencyId: this.agentInfoForm.controls.currencyId.value,
        roleId: 2,
        status: this.status
      };

      console.log(agentInfoObj, 'Submitted data information');
      if ((this.agentInfoForm.controls.id.value ?? 0) === 0) {
        this.commonSevice.postData(environment.agentInfoList, agentInfoObj).subscribe(
          (res: any) => {
            if (res.isSuccess === true) {
              this.notifyService.showSuccess('Agent Info successfully created..', 'Thanks!');
              this.agentInfoForm.reset();
              this.router.navigate(['/apis/agentinfo-list/Requested']);
            } else {
              this.notifyService.showWarning(res.message, 'Fail!');
            }
          },
          (error) => {
            this.notifyService.showWarning('Something Went Wrong', 'Fail!');
            console.log(error.error.errors);
          }
        );
      } else {
        this.commonSevice.putData(environment.agentInfoList, agentInfoObj).subscribe(
          (res: any) => {
            if (res.isSuccess === true) {
              this.notifyService.showSuccess('Agent Info successfully updated..', 'Thanks!');

              this.router.navigate(['/apis/agentinfo-list/' + agentInfoObj.status]);
              this.agentInfoForm.reset();
            } else {
              this.notifyService.showWarning('Agent Info not updated..', 'Fail!');
            }
          },
          () => {
            this.notifyService.showWarning('Agent Info not updated..', 'Fail!');

          }
        );
      }
    } else {
      this.agentInfoForm.markAllAsTouched();
      this.notifyService.showWarning('Please fill all the required fields', 'Invalid Data');
      // const controls = this.agentInfoForm.controls;
      // console.log( Object.keys(controls).filter(name => controls[name].invalid));
    }
  }

  backToList() {
    this.status = this.route.snapshot.params.status;
    this.location.back();
  }

  getCountryList() {
    this.commonSevice.getData(environment.countryDrpodownList).subscribe(
      (res: any) => {
        this.countryList = res;
        console.log('Countries by N:', this.countryList);
      });
  }

  getCategoryList() {
    this.commonSevice.getData(environment.categoryDrpodownList).subscribe(
      (res: any) => {
        this.categoryList = res;
        console.log(this.categoryList);
      });
  }

  loadDropdowns() {
    this.agentInfoForm.controls.zoneId.setValue(null);
    this.agentInfoForm.controls.cityId.setValue(null);
    this.loadZones();
    this.loadCities();
  }

  loadZones() {
    const countryId = this.agentInfoForm.controls.countryId.value ?? 0;
    this.commonSevice.getData(environment.zoneListByCountryDrpodownList + `?countryId=${countryId}`).subscribe(
      (res: any) => {
        this.zoneList = res;
        console.log(this.zoneList);
      });
  }

  loadCities() {
    const countryId = this.agentInfoForm.controls.countryId.value ?? 0;
    this.commonSevice.getData(environment.cityListByCountryDrpodownList + '/' + countryId).subscribe(
      (res: any) => {
        this.cityList = res;
        console.log(this.cityList);
      });
  }
  getAccountManagerListmessage(){
    if(this.agentInfoForm.controls.zoneId.value==null||this.accountmanagerList==null){
      this.notifyService.showWarning('Please fill Zone fields', 'Invalid Data');
      this.accountmanagerList=[];
    return}
  }

  getAccountManagerList() {
    if(this.agentInfoForm.controls.zoneId.value==null){
    this.notifyService.showWarning('Please fill Zone fields', 'Invalid Data');
    this.accountmanagerList=[];
  return}
  this.agentInfoForm.controls.accountManagerId.setValue(null);
  
    this.commonSevice.getData(environment.accountmanagerByZoneDrpodownList+ `?zoneId=${this.agentInfoForm.controls.zoneId.value}`).subscribe(
      (res: any) => {
        this.accountmanagerList = res;
        console.log(this.accountmanagerList);
      });
  }

  onFileSelected(event, type: 'TradeLisence' | 'CivilAviationCertificate' | 'Logo' | 'NidFront') {
    const file: File = event.target.files[0];
    if (file) {
      this.fileName = file.name;
      const formData = new FormData();
      formData.append(`file`, file);
      const reader = new FileReader();
      reader.onload = (e: any) => {
        this.setFileSourceValue(type, e.target.result);
      };
      reader.readAsDataURL(event.target.files[0]);
      this.commonSevice.postDataWithImage(environment.fileUploadForB2BUser + `?uploadType=${type}&agentId=${this.agentInfo.id}`, formData)
        .subscribe((res) => {
          if (res.isSuccess === true) {
            this.notifyService.showSuccess(res.message, 'Success');
          } else {
            this.agentInfo.logoName = null;
            this.setFileSourceValue(type, null);
            this.notifyService.showWarning(res.message, 'Fail');
          }
        }, () => {
          this.agentInfo.logoName = null;
          this.setFileSourceValue(type, null);
          this.notifyService.showWarning('Something Went Wrong', 'Error');
        });
    }
  }

  setFileSourceValue(type, value) {
    if (type === 'Logo')
      this.logoSrc = value;
    else if (type === 'TradeLisence')
      this.tradeLicenseSrc = value;
    else if (type === 'CivilAviationCertificate')
      this.aviationLicenseSrc = value;
    else if (type === 'NidFront')
      this.nidFrontSrc = value;
  }

  getCurrencyList() {
    this.commonSevice.getData(environment.currencyDropdownList).subscribe(
      (res: any) => {
        this.currencyList = res;
        console.log(this.currencyList);
      });
  }

  public findInvalidControls() {
    const invalid = [];
    const controls = this.agentInfoForm.controls;
    for (const name in controls) {
      if (controls[name].invalid) {
        invalid.push(name);
      }
    }
    console.log(invalid);
    return invalid;
  }
}

