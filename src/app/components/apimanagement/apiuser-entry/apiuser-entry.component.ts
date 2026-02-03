import { HttpClient } from '@angular/common/http';
import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, ValidationErrors, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { AgentInfo } from 'src/app/shared/models/AgentInfo';
import { CommonService } from 'src/app/shared/service/common.service';
import { NotificationService } from 'src/app/shared/service/notification.service';
import { environment } from 'src/environments/environment';

@Component({
  selector: 'app-apiuser-entry',
  templateUrl: './apiuser-entry.component.html',
  styleUrls: ['./apiuser-entry.component.scss']
})
export class ApiuserEntryComponent implements OnInit {

  public agentInfoForm: FormGroup;
  public isEdit: boolean = false;
  agentInfo: AgentInfo = new AgentInfo();
  public countryList=[];
  public zoneList=[];
  public cityList=[];
  public categoryList=[];
  public userList=[];
  public accountmanagerList=[];
  public fileName="";
  public imageSrc:string;
  public currencyList=[];
  public errorObj:any;
  public status="";
  constructor(private httpclient: HttpClient,private formBuilder: FormBuilder, private router: Router, private route: ActivatedRoute, private commonSevice: CommonService, private notifyService: NotificationService) {
    this.createForm();
  }

  createForm() {
    this.agentInfoForm = this.formBuilder.group({
      id: [0],
      categoryIds: [null,[Validators.required]],
      name: ['',[Validators.required,Validators.pattern('^[a-zA-Z0-9 ]*$')]],
      mobileNo: ['',[Validators.required,Validators.pattern('^[0-9]*$')]],
      email: ['',[Validators.required,Validators.email]],
      alternativeEmail: [null,[Validators.email]],
      address: ['',[Validators.required]],
      countryId: [null,[Validators.required]],
      cityId: [null,[Validators.required]],
      zoneId: [null],
      postalCode: [''],
      bankDetails: ['',[Validators.required]],
      logoName: [''],
      tradeLicense: [''],
      aviationLicense: [''],
      accountManagerId: [null,[Validators.required]],
      currencyId: [null,[Validators.required]],
      password:[''],
      confirmpassword:['']
    })
  }

  ngOnInit() {
    // this.currencyList=[
    //   {id:1,name:"Taka"},{id:2,name:"Doller"},{id:3,name:"Indian Rupee"},{id:4,name:"Euro"},{id:5,name:"Ringit"}
    // ];
    this.getCurrencyList();
    this.getCountryList();
    // this.getApiUserList();
    this.getCategoryList();
    this.getAccountManagerList();
    if (localStorage.getItem("rowData") != "") {
      this.agentInfo = JSON.parse(localStorage.getItem("rowData"));
      console.log(this.agentInfo)
      this.isEdit = true;
      this.agentInfoForm.controls.countryId.setValue(this.agentInfo.countryId);
      this.loadZones();
      this.agentInfoForm.controls.zoneId.setValue(this.agentInfo.zoneId);
      this.loadCities();
     this.agentInfoForm.controls.cityId.setValue(this.agentInfo.cityId);
    }

    var catList=[];//[2]
    if(this.agentInfo.categoryIdStr!=null && this.agentInfo.categoryIdStr!="")
    {
      catList=this.agentInfo.categoryIdStr.split(',').map( Number );
    }

    this.agentInfoForm.patchValue({
      id: this.agentInfo.id ?? 0,
      categoryIds:catList,
      name:this.agentInfo.name,
      contactPerson:this.agentInfo.contactPerson,
      mobileNo:this.agentInfo.mobileNo,
      email:this.agentInfo.email,
      alternativeEmail:this.agentInfo.alternativeEmail,
      address:this.agentInfo.address,
      countryId: this.agentInfo.countryId,
      zoneId: this.agentInfo.zoneId,
      cityId: this.agentInfo.cityId,
      postalCode: this.agentInfo.postalCode,
      bankDetails: this.agentInfo.bankDetails,
      logoName:this.agentInfo.logoName,
      tradeLicense:this.agentInfo.tradeLicense,
      aviationLicense:this.agentInfo.aviationLicense,
      accountManagerId: this.agentInfo.accountManagerId,
      apiUserId: this.agentInfo.apiUserId,
      currencyId: this.agentInfo.currencyId,
      password: this.agentInfo.password,
      confirmpassword:this.agentInfo.password
    });
    // this.loadCities();

  }
  getFormValidationErrors(form: FormGroup) {

    const result = [];
    Object.keys(form.controls).forEach(key => {
  
      const controlErrors: ValidationErrors = form.get(key).errors;
      if (controlErrors) {
        Object.keys(controlErrors).forEach(keyError => {
          result.push({
            'control': key,
            'error': keyError,
            'message': key+" "+keyError
          });
        });
      }
    });
  
    return result;
  }
  onSubmit() {
    
    if(this.agentInfoForm.invalid){
      console.log(this.getFormValidationErrors(this.agentInfoForm))
      
      this.notifyService.showWarning("Invalid data", "Sorry!");
      return;
    }
    let agentInfoObj = {
      "id": this.agentInfoForm.controls.id.value??0,
      "categoryIdStr":this.agentInfoForm.controls.categoryIds.value.toString(),
      "code":this.agentInfo.code,
      "name":this.agentInfoForm.controls.name.value,
      "mobileNo":this.agentInfoForm.controls.mobileNo.value,
      "email":this.agentInfoForm.controls.email.value,
      "alternativeEmail":this.agentInfoForm.controls.alternativeEmail.value,
      "address":this.agentInfoForm.controls.address.value,
      "countryId":this.agentInfoForm.controls.countryId.value,
      "countryName": "",
      "zoneId":this.agentInfoForm.controls.zoneId.value,
      "cityId":this.agentInfoForm.controls.cityId.value,
      "postalCode":this.agentInfoForm.controls.postalCode.value,
      "zoneName": "",
      "bankDetails":this.agentInfoForm.controls.bankDetails.value,
      "logoName":this.agentInfo.logoName,
      "tradeLicense":this.agentInfo.tradeLicense??"",
      "aviationLicense":this.agentInfo.aviationLicense??"",
      "accountManagerId": this.agentInfoForm.controls.accountManagerId.value,
      "accountManagerName": "",
      "apiUserId": 0,
      "apiUserName": "",
      "currencyId":this.agentInfoForm.controls.currencyId.value,
      "password":this.agentInfoForm.controls.password.value,
      "roleId" : 19
    };
    console.log(agentInfoObj)
    if ((this.agentInfoForm.controls.id.value??0) === 0) {
      this.commonSevice.postData(environment.agentInfoList, agentInfoObj).subscribe(
        (res: any) => {
          if(res.isSuccess==true){
            this.notifyService.showSuccess("Agent Info successfully created..", "Thanks!");
            this.agentInfoForm.reset();
            this.agentInfoForm.controls.isBlocked.setValue(false);
          }
         else{
          this.notifyService.showWarning(res.message, "Fail!");
         }
        },
        (error) => {
          let errorMsg="";
          this.errorObj=error.error.errors;
          console.log(this.errorObj.Code)
          if(this.errorObj.Code!=undefined)
          {
            errorMsg=this.errorObj.Code[0];
          }
          else if(this.errorObj.Name!=undefined)
          {
            errorMsg=this.errorObj.Name[0];
          }
          else if(this.errorObj.Email!=undefined)
          {
            errorMsg=this.errorObj.Email[0];
          }
          else if(this.errorObj.AlternativeEmail!=undefined)
          {
            errorMsg=this.errorObj.AlternativeEmail[0];
          }
          else if(this.errorObj.Address!=undefined)
          {
            errorMsg=this.errorObj.Address[0];
          }
          else if(this.errorObj.MobileNo!=undefined)
          {
            errorMsg=this.errorObj.MobileNo[0];
          }
          else if(this.errorObj.BankDetails!=undefined)
          {
            errorMsg=this.errorObj.BankDetails[0];
          }
          else if(this.errorObj.ContactPerson!=undefined)
          {
            errorMsg=this.errorObj.ContactPerson[0];
          }
          this.notifyService.showWarning(errorMsg, "Fail!");
          console.log(error.error.errors)
          // alert(error.error.errors.Address[0]??"")
        }
      );
    }
    else {
      this.commonSevice.putData(environment.agentInfoList, agentInfoObj).subscribe(
        (res: any) => {
          if(res.isSuccess===true){
          this.notifyService.showSuccess("Agent Info successfully updated..", "Thanks!");
          this.router.navigate(['/apis/agentinfo-list']);
          this.agentInfoForm.reset();
          }
          else{
            this.notifyService.showWarning("Agent Info not updated..", "Fail!");
           }
        },
        (error) => {
          this.notifyService.showWarning("Agent Info not updated..", "Fail!");
         
        }
      );
    }
  }

  backToList() {
    this.status= this.route.snapshot.params['status'];
    this.router.navigate(['/apis/apiuser-list/Approved']);
  }

  

  getCountryList() {
    this.commonSevice.getData(environment.countryDrpodownList).subscribe(
      (res: any) => {
          this.countryList = res;
          console.log(this.countryList)
      },
      error => {
        // this.notifyService.showError("Data Not Found.", "Please Try again!");
      }
    );
  }
  getCategoryList() {
    
    this.commonSevice.getData(environment.categoryDrpodownList).subscribe(
      (res: any) => {
          this.categoryList = res;
          console.log(this.categoryList)
      },
      error => {
        // this.notifyService.showError("Data Not Found.", "Please Try again!");
      }
    );
  }
  loadDropdowns(){
   this.loadZones();
   this.loadCities(); 
  }
  loadZones() {
    let countryId=this.agentInfoForm.controls.countryId.value??0;
    this.commonSevice.getData(environment.zoneListByCountryDrpodownList+`?countryId=${countryId}`).subscribe(
      (res: any) => {
          this.zoneList = res;
          console.log(this.zoneList)
      },
      error => {
        // this.notifyService.showError("Data Not Found.", "Please Try again!");
      }
    );
  }
  loadCities() {
    let countryId=this.agentInfoForm.controls.countryId.value??0;
    this.commonSevice.getData(environment.cityListByCountryDrpodownList+"/"+countryId).subscribe(
      (res: any) => {
          this.cityList = res;
          console.log(this.cityList)
      },
      error => {
        // this.notifyService.showError("Data Not Found.", "Please Try again!");
      }
    );
  }
  getAccountManagerList() {
    
    this.commonSevice.getData(environment.accountmanagerDrpodownList).subscribe(
      (res: any) => {
          this.accountmanagerList = res;
          console.log(this.accountmanagerList)
      },
      error => {
        // this.notifyService.showError("Data Not Found.", "Please Try again!");
      }
    );
  }
  onLogoSelected(event) {

    const file:File = event.target.files[0];

    if (file) {

        this.fileName = file.name;

        var formData = new FormData();
        formData.append(`file`, file);
       
        const reader = new FileReader();
        reader.onload = (e: any) => {
          this.imageSrc = e.target.result;
        };
        reader.readAsDataURL(event.target.files[0]);

        this.commonSevice.postDataWithImage(environment.agentinfoFile+"/"+1,formData).subscribe((res)=>{
          console.log(res)
          this.agentInfo.logoName=res.fileName;
        },
        (error)=>{
          console.log(error)
        });

    }
}

onTradeLicenseSelected(event) {
  const file:File = event.target.files[0];
  this.fileName = file.name;

  var formData = new FormData();
  formData.append(`file`, file);
  this.commonSevice.postDataWithImage(environment.agentinfoFile+"/"+2,formData).subscribe((res)=>{
    console.log(res)
    this.agentInfo.tradeLicense=res.fileName;
  },
  (error)=>{
    console.log(error)
  });
}

onAviationLicenseSelected(event) {
  const file:File = event.target.files[0];
  this.fileName = file.name;

  var formData = new FormData();
  formData.append(`file`, file);
  this.commonSevice.postDataWithImage(environment.agentinfoFile+"/"+3,formData).subscribe((res)=>{
    console.log(res)
    this.agentInfo.aviationLicense=res.fileName;
  },
  (error)=>{
    console.log(error)
  });
}

getCurrencyList() {
    
  this.commonSevice.getData(environment.currencyDropdownList).subscribe(
    (res: any) => {
        this.currencyList = res;
        console.log(this.currencyList)
    },
    error => {
      // this.notifyService.showError("Data Not Found.", "Please Try again!");
    }
  );
}

}
