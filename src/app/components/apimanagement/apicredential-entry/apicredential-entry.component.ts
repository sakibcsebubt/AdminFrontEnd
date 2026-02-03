import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { ApiUserCredential } from 'src/app/shared/models/ApiUserCredential';
import { CommonService } from 'src/app/shared/service/common.service';
import { NotificationService } from 'src/app/shared/service/notification.service';
import { environment } from 'src/environments/environment';

@Component({
  selector: 'app-apicredential-entry',
  templateUrl: './apicredential-entry.component.html',
  styleUrls: ['./apicredential-entry.component.scss']
})
export class ApicredentialEntryComponent implements OnInit {

  public apiCredentialForm: FormGroup;
  public isEdit: boolean = false;
  ApiCredential: ApiUserCredential = new ApiUserCredential();
  public apiuserList=[];
  public apiList=[];
  public currencyList=[];
  constructor(private formBuilder: FormBuilder, private router: Router, private route: ActivatedRoute, private commonSevice: CommonService, private notifyService: NotificationService) {
    this.createAccountForm();
  }

  createAccountForm() {
    this.apiCredentialForm = this.formBuilder.group({
      id: [0],
      apiId: [null, Validators.required],
      apiUserId: [null, Validators.required],
      apiLoginId: ['', Validators.required],
      apiPassword: [''],
      uRl: [''],
      targetBranch: [''],
      pcc: [''],
      apiKey: [''],
      lniata: [''],
      alterId: [''],
      billingId: [''],
      billingPassword: [''],
      sessionNo: [''],
      apiShortCode: [''],
      additionalJson: [''],
      currencyCode:[null],
      otherUrl:[''],
      serviceUrl:[''],
      version:['']
    })
  }


  ngOnInit() {
    this.getApiUserList();
    this.getApiList();
this.getCurrencyList();
    if (localStorage.getItem("rowData") != "") {
      this.ApiCredential = JSON.parse(localStorage.getItem("rowData"));
      console.log(this.ApiCredential)
      this.isEdit = true;
    }


    this.apiCredentialForm.patchValue({
      id: this.ApiCredential.id ?? 0,
      apiId: this.ApiCredential.apiId,
      apiUserId: this.ApiCredential.apiUserId,
      apiLoginId: this.ApiCredential.apiLoginId?? "",
      apiPassword: this.ApiCredential.apiPassword ?? "",
      uRl: this.ApiCredential.uRl ?? "",
      targetBranch: this.ApiCredential.targetBranch ?? "",
      pcc: this.ApiCredential.pcc ?? "",
      apiKey: this.ApiCredential.apiKey?? "",
      lniata: this.ApiCredential.lniata?? "",
      alterId: this.ApiCredential.alterId?? "",
      billingId: this.ApiCredential.billingId ?? "",
      billingPassword: this.ApiCredential.billingPassword ?? "",
      sessionNo: this.ApiCredential.sessionNo ?? "",
      apiShortCode: this.ApiCredential.apiShortCode ?? "",
      additionalJson: this.ApiCredential.additionalJson ?? "",
      currencyCode:this.ApiCredential.currencyCode,
      otherUrl:this.ApiCredential.otherUrl,
      serviceUrl:this.ApiCredential.serviceUrl,
      version:this.ApiCredential.version,
    });

  }

  onSubmit() {

    let apiCredentialObj = {
      "id": this.apiCredentialForm.controls.id.value??0,
      "apiId": this.apiCredentialForm.controls.apiId.value,
      "apiName": "",
      "apiUserId": this.apiCredentialForm.controls.apiUserId.value,
      "apiUserName": "",
      "apiLoginId": this.apiCredentialForm.controls.apiLoginId.value,
      "apiPassword": this.apiCredentialForm.controls.apiPassword.value,
      "uRl": this.apiCredentialForm.controls.uRl.value,
      "targetBranch": this.apiCredentialForm.controls.targetBranch.value,
      "pcc": this.apiCredentialForm.controls.pcc.value,
      "apiKey": this.apiCredentialForm.controls.apiKey.value,
      "lniata": this.apiCredentialForm.controls.lniata.value,
      "alterId": this.apiCredentialForm.controls.alterId.value,
      "billingId": this.apiCredentialForm.controls.billingId.value,
      "billingPassword": this.apiCredentialForm.controls.billingPassword.value,
      "sessionNo": this.apiCredentialForm.controls.sessionNo.value,
      "apiShortCode": this.apiCredentialForm.controls.apiShortCode.value,
      "additionalJson": this.apiCredentialForm.controls.additionalJson.value,
      "currencyCode":this.apiCredentialForm.controls.currencyCode.value,
      "otherUrl":this.apiCredentialForm.controls.otherUrl.value,
      "serviceUrl":this.apiCredentialForm.controls.serviceUrl.value,
      "version":this.apiCredentialForm.controls.version.value
    };
    if ((this.apiCredentialForm.controls.id.value??0) === 0) {
      this.commonSevice.postData(environment.apicredentialList, apiCredentialObj).subscribe(
        (res: any) => {
          if(res>0){
            this.notifyService.showSuccess("Api User Credential successfully created..", "Thanks!");
            this.apiCredentialForm.reset();
          }
         else{
          this.notifyService.showWarning("Api User Credential not created..", "Fail!");
         }
        },
        (error) => {
          this.notifyService.showWarning("Api User Credential not created..", "Fail!");
          console.log(error)
        }
      );
    }
    else {
      this.commonSevice.putData(environment.apicredentialList, apiCredentialObj).subscribe(
        (res: any) => {
          if(res>0){
          this.notifyService.showSuccess("Api User Credential successfully updated..", "Thanks!");
          this.router.navigate(['/apis/apicredential-list']);
          this.apiCredentialForm.reset();
          }
          else{
            this.notifyService.showWarning("Api User Credential not updated..", "Fail!");
          }
        },
        (error) => {
          this.notifyService.showWarning("Api User Credential not updated..", "Fail!");
          console.log(error)
        }
      );
    }
  }

  backToList() {
    this.router.navigate(['/apis/apicredential-list']);
  }

  

  getApiUserList() {
    this.commonSevice.getData(environment.userDropdown).subscribe(
      (res: any) => {
          this.apiuserList = res;
          console.log(this.apiuserList)
      },
      error => {
        // this.notifyService.showError("Data Not Found.", "Please Try again!");
      }
    );
  }
  getApiList() {
    this.commonSevice.getData(environment.apisWithoutAllOptionDeopdownList).subscribe(
      (res: any) => {
          this.apiList = res;
          console.log(this.apiList)
      },
      error => {
        // this.notifyService.showError("Data Not Found.", "Please Try again!");
      }
    );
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