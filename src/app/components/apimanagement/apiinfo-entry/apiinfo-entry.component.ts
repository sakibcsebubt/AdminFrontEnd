import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { ApiInfo } from 'src/app/shared/models/ApiInfo';
import { CommonService } from 'src/app/shared/service/common.service';
import { NotificationService } from 'src/app/shared/service/notification.service';
import { environment } from 'src/environments/environment';

@Component({
  selector: 'app-apiinfo-entry',
  templateUrl: './apiinfo-entry.component.html',
  styleUrls: ['./apiinfo-entry.component.scss']
})
export class ApiinfoEntryComponent implements OnInit {
  
  public apiInfoForm: FormGroup;
  public isEdit: boolean = false;
  ApiInfo: ApiInfo = new ApiInfo();
  public apitypeList=[];
  public markuptypeList=[];
  public configurationtypeList=[];
  public currencyList=[];
  constructor(private formBuilder: FormBuilder, private router: Router, private route: ActivatedRoute, private commonSevice: CommonService, private notifyService: NotificationService) {
    this.creatForm();
  }

  creatForm() {
    this.apiInfoForm = this.formBuilder.group({
      id: [0],
      name: ['', Validators.required],
      description: ['', Validators.required],
      apiTypeId: [null, Validators.required],
      minBallance: [0, Validators.required],
      aitValue: [0, Validators.required],
      currencyId: [1, Validators.required],
      configurationTypeId: [null, Validators.required],
      markupTypeId: [null, Validators.required],
      apiCode: ['', Validators.required],
      isAirlineApi: [false],
      airlineCode: [null],
      apiShortCode:[null],
      colorCode:[null],
      isActive:[false],
      isBrandedFareSearchEnabled:[false],
      isGeneralAndBrandedFareComboEnabled:[false]
    })
  }

  ngOnInit() {
    this.getCurrencyList();
    this.getApitypeList();
    this.markuptypeList=[
      {id:1,name:"Percent"},{id:2,name:"Flat"}
    ];
    this.configurationtypeList=[
      {id:1,name:"Comission & Markup"},{id:2,name:"Markup"},{id:3,name:"Comission"}
    ];
    // this.currencyList=[
    //   {id:1,name:"Taka"},{id:2,name:"Doller"},{id:3,name:"Indian Rupee"},{id:4,name:"Euro"},{id:5,name:"Ringit"}
    // ];
    //this.userId=this.route.snapshot.paramMap.get('id')??"";
    if (localStorage.getItem("rowData") != "") {
      this.ApiInfo = JSON.parse(localStorage.getItem("rowData"));
      console.log('information ' , this.ApiInfo)
      this.isEdit = true;
    }


    this.apiInfoForm.patchValue({
      id: this.ApiInfo.id ?? 0,
      name: this.ApiInfo.name ?? "",
      description: this.ApiInfo.description ?? "",
      apiTypeId: this.ApiInfo.apiTypeId,
      minBallance: this.ApiInfo.minBallance ?? 0,
      aitValue: this.ApiInfo.aitValue ?? 0.003,
      currencyId: this.ApiInfo.currencyId,
      configurationTypeId: this.ApiInfo.configurationTypeId,
      markupTypeId: this.ApiInfo.markupTypeId,
      apiCode: this.ApiInfo.apiCode ?? "",
      isAirlineApi:this.ApiInfo.isAirlineApi ?? false,
      airlineCode: this.ApiInfo.airlineCode,
      apiShortCode:this.ApiInfo.apiShortCode,
      colorCode:this.ApiInfo.colorCode,
      isBrandedFareSearchEnabled:this.ApiInfo.isBrandedFareSearchEnabled,
      isGeneralAndBrandedFareComboEnabled:this.ApiInfo.isGeneralAndBrandedFareComboEnabled,
      isActive: this.ApiInfo.isActive
    });
    this.apiInfoForm.controls.currencyId.setValue(1);
  }

  getCurrencyList() {

    this.commonSevice.getData(environment.currencyDropdownList).subscribe(
      (res: any) => {
        this.currencyList = res;
        console.log(this.currencyList);
      },
      error => {
        // this.notifyService.showError("Data Not Found.", "Please Try again!");
      }
    );
  }
  onSubmit() {

    let ApiInfoObj = {
      "id": this.apiInfoForm.controls.id.value??0,
      "name": this.apiInfoForm.controls.name.value,
      "description": this.apiInfoForm.controls.description.value,
      "apiTypeId": this.apiInfoForm.controls.apiTypeId.value,
      "apiTypeName": "",
      "minBallance": this.apiInfoForm.controls.minBallance.value,
      "aitValue": this.apiInfoForm.controls.aitValue.value??0.003,
      "currencyId": this.apiInfoForm.controls.currencyId.value,
      "currencyName": "",
      "configurationTypeId": this.apiInfoForm.controls.configurationTypeId.value,
      "configurationTypeName": "",
      "markupTypeId": this.apiInfoForm.controls.markupTypeId.value,
      "markupTypeName": "",
      "apiCode": this.apiInfoForm.controls.apiCode.value,
      "isAirlineApi":this.apiInfoForm.controls.isAirlineApi.value,
      "airlineCode":this.apiInfoForm.controls.airlineCode.value,
      "apiShortCode":this.apiInfoForm.controls.apiShortCode.value,
      "colorCode":this.apiInfoForm.controls.colorCode.value,
      "isBrandedFareSearchEnabled":this.apiInfoForm.controls.isBrandedFareSearchEnabled.value,
      "isGeneralAndBrandedFareComboEnabled":this.apiInfoForm.controls.isGeneralAndBrandedFareComboEnabled.value,
      "isActive":this.apiInfoForm.controls.isActive.value, 
    };
    if ((this.apiInfoForm.controls.id.value??0) === 0) {
      this.commonSevice.postData(environment.apiInfoList, ApiInfoObj).subscribe(
        (res: any) => {
          if(res>0){
            this.notifyService.showSuccess("Api Info successfully created..", "Thanks!");
            this.router.navigate(['/apis/apiinfo-list']);
            this.apiInfoForm.reset();
            this.apiInfoForm.controls.isAirlineApi.setValue(true);
          }
          else{
            this.notifyService.showWarning("1Api Info not created..", "Fail!");
          }
        },
        (error) => {
          this.notifyService.showWarning(typeof (error.error) == 'string' ? error.error : "Api Info not created..", "Fail!");
          console.log(error)
        }
      );
    }
    else {
      console.log(ApiInfoObj);
      this.commonSevice.putData(environment.apiInfoList, ApiInfoObj).subscribe(        
        (res: any) => {
          if(res>0){
          this.notifyService.showSuccess("Api Info successfully updated..", "Thanks!");
          this.router.navigate(['/apis/apiinfo-list']);
          this.apiInfoForm.reset();
          }
          else{
            this.notifyService.showWarning("Api Info not updated..", "Fail!");
          }
        },
        (error) => {
          this.notifyService.showWarning(typeof (error.error) == 'string' ? error.error : "Api Info not Updated..", "Fail!");
          console.log(error)
        }
      );
    }
  }

  backToList() {
    this.router.navigate(['/apis/apiinfo-list']);
  }

  

  getApitypeList() {
    this.commonSevice.getData(environment.apitypeDropdownList).subscribe(
      (res: any) => {
          this.apitypeList = res;
          console.log(this.apitypeList)
      },
      error => {
        // this.notifyService.showError("Data Not Found.", "Please Try again!");
      }
    );
  }

}

