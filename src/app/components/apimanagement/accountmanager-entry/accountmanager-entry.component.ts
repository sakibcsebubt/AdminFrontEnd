import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { AccountManager } from 'src/app/shared/models/AaccountManager';
import { CommonService } from 'src/app/shared/service/common.service';
import { NotificationService } from 'src/app/shared/service/notification.service';
import { environment } from 'src/environments/environment';

@Component({
  selector: 'app-accountmanager-entry',
  templateUrl: './accountmanager-entry.component.html',
  styleUrls: ['./accountmanager-entry.component.scss']
})
export class AccountmanagerEntryComponent implements OnInit {

  public accountmanagerForm: FormGroup;
  public isEdit: boolean = false;
  accountmanager: AccountManager = new AccountManager();
  public zoneList=[];
  public countryList=[];
  constructor(private formBuilder: FormBuilder, private router: Router, private route: ActivatedRoute, private commonSevice: CommonService, private notifyService: NotificationService) {
    this.createAccountForm();
  }
// Validators.pattern("^[0-9]*$")
  createAccountForm() {
    this.accountmanagerForm = this.formBuilder.group({
      id: [0],
      name: ['',[Validators.required]],
      mobileNo: ['', [Validators.required,Validators.pattern("^[0-9]*$")]],
      email: ['',[Validators.required,Validators.email]],
      zoneId: [null,[Validators.required]],
      office: [''],
      countryId: [128,[Validators.required]],
    })
  }

  ngOnInit() {
    this.getCountryList();
    if (localStorage.getItem("rowData") != "") {
      this.accountmanager = JSON.parse(localStorage.getItem("rowData"));
      this.isEdit = true;
      console.log(this.accountmanager)
      this.accountmanagerForm.patchValue({
         id: this.accountmanager.id ?? 0,
        name: this.accountmanager.name ?? "",
        email: this.accountmanager.email ?? "",
        mobileNo: this.accountmanager.mobileNo ?? "",
        office: this.accountmanager.office,
       // zoneId: this.accountmanager.zoneId?.toString() ?? '',
        zoneId:this.accountmanager.zoneId != "" && this.accountmanager.zoneId != null ? this.accountmanager.zoneId.split(',').map(Number) : "",
        countryId: this.accountmanager.countryId
      });
      this.getZoneList();
    }
    //this.accountmanagerForm.controls.countryId.setValue(128);
      this.getZoneList();
  }

  onSubmit() {

    let accountmanagerObj = {
      "id": this.accountmanagerForm.controls.id.value,
      "name": this.accountmanagerForm.controls.name.value,
      "mobileNo": this.accountmanagerForm.controls.mobileNo.value,
      "email": this.accountmanagerForm.controls.email.value,
      "countryId": this.accountmanagerForm.controls.countryId.value,
      "zoneId": this.accountmanagerForm.controls.zoneId.value.toString(),
      "office": this.accountmanagerForm.controls.office.value,
    };
    if (this.accountmanagerForm.controls.id.value === 0) {
      this.commonSevice.postData(environment.accountmanagerList, accountmanagerObj).subscribe(
        (res: any) => {
          if(res>0){
            this.notifyService.showSuccess("Account Manager successfully created..", "Thanks!");
            this.accountmanagerForm.reset();
          }
         else{
          this.notifyService.showWarning("Account Manager not created..", "Fail!");
         }
        },
        (error) => {
          this.notifyService.showWarning(error.error.Message?.length > 0 ? error.error.Message : "Account Manager not created..", "Fail!");
          console.log(error)
        }
      );
    }
    else {
      this.commonSevice.putData(environment.accountmanagerList, accountmanagerObj).subscribe(
        (res: any) => {
          if(res.isSuccess==true){
          this.notifyService.showSuccess("Account Manager successfully updated..", "Thanks!");
          this.router.navigate(['/apis/accountmanager-list']);
          this.accountmanagerForm.reset();
          }
          else{
            this.notifyService.showWarning(res.message, "Fail!");
          }
        },
        (error) => {
          this.notifyService.showWarning(error.error.Message?.length > 0 ? error.error.Message : "Account Manager not updated..", "Fail!");
          console.log(error)
        }
      );
    }
  }

  backToList() {
    this.router.navigate(['/apis/accountmanager-list']);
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
  getZoneList() {
    
  let countryId=  this.accountmanagerForm.controls.countryId.value;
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
  getZoneListForCountry() {
    this.accountmanagerForm.controls.zoneId.setValue('');
    let countryId=  this.accountmanagerForm.controls.countryId.value;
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
}
