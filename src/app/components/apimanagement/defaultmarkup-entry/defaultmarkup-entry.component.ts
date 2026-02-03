import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { CommonService } from 'src/app/shared/service/common.service';
import { ConfirmationService } from 'src/app/shared/service/confirmation.service';
import { NotificationService } from 'src/app/shared/service/notification.service';
import { environment } from 'src/environments/environment';

@Component({
  selector: 'app-defaultmarkup-entry',
  templateUrl: './defaultmarkup-entry.component.html',
  styleUrls: ['./defaultmarkup-entry.component.scss']
})
export class DefaultmarkupEntryComponent implements OnInit {

  public defaultmarkupForm: FormGroup;
  public isEdit: boolean = false;
  defaultmarkup: any;
  public apitypeList = [];
  public markuptypeList = [];
  public apiList = [];
  public agentInfo = { id: 0, name: "", code: "", mobileNo: "", email: "" };
  public userInfo = { id: 0, fullName: "", code: "", mobileNo: "", email: "" };
  public agentMarkupList = [];
  pageNo: number = 1;
  pageSize = 30;
  totalRecords: number;
  //public defaultmarkup_list = []
  public role_List = [];
  seconderyApiList = [];

  constructor(private confirmationService: ConfirmationService,
    private formBuilder: FormBuilder,
    private router: Router,
    private route: ActivatedRoute,
    private commonSevice: CommonService,
    private notifyService: NotificationService
  ) {
    this.createForm();
  }

  createForm() {
    this.defaultmarkupForm = this.formBuilder.group({
      id: [0],
      apiTypeId: [null, Validators.required],
      apiId: [null, Validators.required],
      seconderyApiId: [null],
      markupTypeId: [2],
      markupValue: [0],
      commissionTypeId: [2],
      commissionValue: [0],
      roleName: [null],
    }, { validator: this.customValidationFunction });
  }

  customValidationFunction(formGroup) {
    let markUpValue = formGroup.controls['commissionValue'].value ?? 0;
    let commissionValue = formGroup.controls['markupValue'].value ?? 0;

    return !(markUpValue > 0) && !(commissionValue > 0) ? { 'compulsory': true } : null;
  }

  ngOnInit() {
    this.getAgentById();
    this.getMarkupByAgent();
    this.getApiTypeList();
    this.markuptypeList = [
      { id: 1, name: "Percent" }, { id: 2, name: "Flat" }
    ];
    let agentstatus = this.route.snapshot.params['agentstatus'];
    if (agentstatus == "Approved" || agentstatus == "Requested" || agentstatus == "B2C-User") {
      this.isEdit = false;
    }
    else {
      if (localStorage.getItem("rowData") != "") {
        this.defaultmarkup = JSON.parse(localStorage.getItem("rowData"));
        this.isEdit = true;

        this.defaultmarkupForm.patchValue({
          id: this.defaultmarkup?.id ?? 0,
          apiTypeId: this.defaultmarkup?.apiTypeId,
          apiId: this.defaultmarkup?.apiId,
          markupTypeId: this.defaultmarkup?.markupTypeId ?? 2,
          markupValue: this.defaultmarkup?.markupValue,
          commissionTypeId: this.defaultmarkup?.commissionTypeId ?? 2,
          commissionValue: this.defaultmarkup?.commissionValue,
          roleName: this.defaultmarkup?.roleName,
          seconderyApiId: this.defaultmarkup?.seconderyApiId
        });

        this.getSeconderyApiList(this.defaultmarkup?.apiId)
      }
    }
    this.loadApi();
    this.getRoleList();
  }
  getRoleList() {
    this.commonSevice.getData(environment.roleDropdownList).subscribe(
      (res: any) => {
        this.role_List = res.filter(f => f.id == 2 || f.id == 3 || f.id == 5 || f.id == 6 || f.id == 19);
      });
  }

  onSubmit() {
    if (this.defaultmarkupForm.controls.seconderyApiId.value === null) {
      if (this.seconderyApiList.length > 0) {
        this.notifyService.showWarning("Please select secondery supplier", "Sorry!");
        return;
      }
    }

    let agentId = this.route.snapshot.params['agentId'];
    let agentstatus = this.route.snapshot.params['agentstatus'];
    let defaultmarkupObj = {
      id: this.defaultmarkupForm.controls.id.value ?? 0,
      apiTypeId: this.defaultmarkupForm.controls.apiTypeId.value,
      apiId: this.defaultmarkupForm.controls.apiId.value,
      markupTypeId: this.defaultmarkupForm.controls.markupTypeId.value ?? 2,
      markupValue: this.defaultmarkupForm.controls.markupValue.value ?? 0,
      commissionTypeId: this.defaultmarkupForm.controls.commissionTypeId.value ?? 2,
      commissionValue: this.defaultmarkupForm.controls.commissionValue.value ?? 0,
      agentId: agentstatus == "B2C-User" ? null : agentId,
      roleName: this.defaultmarkupForm.controls.roleName.value,
      b2cUserId: agentstatus == "B2C-User" ? agentId : null,
      seconderyApiId: this.defaultmarkupForm.controls.seconderyApiId.value
    };
    if (defaultmarkupObj.markupValue == 0 && defaultmarkupObj.commissionValue == 0) {
      this.notifyService.showWarning('Please give markup value or Commission value', 'Fail!');
      return;
    }

    console.log(defaultmarkupObj)
    if ((this.defaultmarkupForm.controls.id.value ?? 0) === 0) {
      this.commonSevice.postData(environment.defaultmarkupList, defaultmarkupObj).subscribe(
        (res: any) => {
          if (res.isSuccess == true) {
            this.getMarkupByAgent();
            this.notifyService.showSuccess("Default Markup successfully created..", "Thanks!");
            this.defaultmarkupForm.reset();
            this.defaultmarkupForm.controls.markupTypeId.setValue(2);
            this.defaultmarkupForm.controls.commissionTypeId.setValue(2);
          }
          else {
            this.notifyService.showWarning(res.message, "Fail!");
          }
        },
        (error) => {
          this.notifyService.showWarning("Default Markup not created..", "Fail!");
          console.log(error)
        }
      );
    }
    else {
      this.commonSevice.putData(environment.defaultmarkupList, defaultmarkupObj).subscribe(
        (res: any) => {
          if (res.isSuccess == true) {
            this.notifyService.showSuccess("Default Markup successfully updated..", "Thanks!");
            this.backToList();
            this.defaultmarkupForm.reset();
            this.defaultmarkupForm.controls.markupTypeId.setValue(2);
            this.defaultmarkupForm.controls.commissionTypeId.setValue(2);
          }
          else {
            this.notifyService.showWarning(res.message, "Fail!");
          }
        },
        (error) => {
          this.notifyService.showWarning("Default Markup not updated..", "Fail!");
          console.log(error)
        }
      );
    }
  }

  backToList() {
    let agentId = this.route.snapshot.params['agentId'];
    if (agentId > 0) {
      let agentstatus = this.route.snapshot.params['agentStatus'];
      if (agentstatus == "B2C-User") {
        this.router.navigate(['/users/user-list/' + 3]);
      } else {
        let roleName = this.route.snapshot.params['role'];
        if (roleName == "B2B") {
          this.router.navigate(['/apis/agentinfo-list/' + agentstatus]);
        }
        else {
          this.router.navigate(['/apis/apiuser-list/' + agentstatus]);
        }
      }
    }
    else {
      this.router.navigate(['/apis/defaultmarkup-list']);
    }
  }



  getApiTypeList() {
    this.commonSevice.getData(environment.apitypeDropdownList).subscribe(
      (res: any) => {
        this.apitypeList = res;
      },
      error => {
        // this.notifyService.showError("Data Not Found.", "Please Try again!");
      }
    );
  }


  loadApi() {
    let apiTypeId = this.defaultmarkupForm.controls.apiTypeId.value ?? 0;
    this.commonSevice.getData(environment.apiinfoByApiTypeDrpodownList + "/" + apiTypeId).subscribe(
      (res: any) => {
        this.apiList = res;
        this.apiList.push({ id: 0, name: "ALL" });
        console.log(this.apiList)
        this.defaultmarkupForm.controls.apiId.setValue(this.defaultmarkup?.apiId);
      },
      error => {
        // this.notifyService.showError("Data Not Found.", "Please Try again!");
      }
    );
  }

  getAgentById() {
    let agentId = this.route.snapshot.params['agentId'];
    let agentstatus = this.route.snapshot.params['agentstatus'];
    if (agentId > 0 && agentstatus == "B2C-User") {
      this.commonSevice.getData(environment.userList + "/" + agentId).subscribe(
        (res: any) => {
          this.userInfo = res;
          console.log('agent id :', this.userInfo);
        },
        error => {
          // this.notifyService.showError("Data Not Found.", "Please Try again!");
        });
    } else if (agentId > 0) {
      this.commonSevice.getData(environment.agentInfo + "/" + agentId).subscribe(
        (res: any) => {
          this.agentInfo = res;
          console.log('agent id :', this.agentInfo);
        },
        error => {
          // this.notifyService.showError("Data Not Found.", "Please Try again!");
        });
    }
  }

  getMarkupByAgent() {
    let agentId = this.route.snapshot.params['agentId'];
    let agentstatus = this.route.snapshot.params['agentstatus'];
    if (agentId > 0 && agentstatus == 'B2C-User') {
      this.commonSevice.getData(environment.defaultMarkupByUser + "/" + agentId + `?pageNumber=${this.pageNo}&pageSize=${this.pageSize}`).subscribe(
        (res: any) => {
          this.agentMarkupList = res.data;
          this.totalRecords = res.totalRecords;
        },
        error => {
          // this.notifyService.showError("Data Not Found.", "Please Try again!");
        }
      );
    } else if (agentId > 0) {
      this.commonSevice.getData(environment.defaultMarkupByAgent + "/" + agentId + `?pageNumber=${this.pageNo}&pageSize=${this.pageSize}`).subscribe(
        (res: any) => {
          this.agentMarkupList = res.data;
          this.totalRecords = res.totalRecords;
        },
        error => {
          // this.notifyService.showError("Data Not Found.", "Please Try again!");
        }
      );
    }

  }
  pageChangeEvent(pageNo: number) {
    this.pageNo = pageNo;
    this.getMarkupByAgent();
  }

  customEvent(event, data) {
    switch (event) {
      case 'editEvent':
        {
          console.log(data)
          // localStorage.setItem("rowData", JSON.stringify(data));
          let agentId = this.route.snapshot.params['agentId'];
          let agentstatus = this.route.snapshot.params['agentstatus'];
          this.defaultmarkup = data;
          this.defaultmarkupForm.patchValue({
            id: this.defaultmarkup?.id ?? 0,
            apiTypeId: this.defaultmarkup?.apiTypeId,
            apiId: null,
            markupTypeId: this.defaultmarkup?.markupTypeId,
            markupValue: this.defaultmarkup?.markupValue,
            commissionTypeId: this.defaultmarkup?.commissionTypeId,
            commissionValue: this.defaultmarkup?.commissionValue
          });
          this.loadApi();
          //this.router.navigate(['/apis/defaultmarkup-entry/'+agentStatus+"/"+agentId]);
        }

        break;
      case 'deleteEvent':
        this.deleteConfirm(data);
        break;
    }
  }
  deleteConfirm(data) {

    this.confirmationService.confirm('md', 'Are you sure?', 'Want to delete ' + data.apiName)
      .then((confirmed) => {
        if (confirmed) {
          this.commonSevice.putData(environment.deleteDefaultmarkup + "/" + data.id, null).subscribe(
            (res: any) => {
              console.log(res)
              this.notifyService.showSuccess("Default Markup successfully deleted..", "Thanks!");
              this.getMarkupByAgent();
            },
            (error) => {
              console.log(error);
              this.notifyService.showWarning("Default Markup not deleted..", "Fail!");
            }
          );
        }
      })
      .catch((err) => {
        console.log(err)
      });
  }

  getSeconderyApiList(primaryApiId: number, clear: boolean = false) {
    if (clear === true) {
      this.defaultmarkupForm.controls.seconderyApiId.setValue(null);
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

  // defaultmarkupList(pageNo, pageSize) {
  //   this.commonService.getData(environment.defaultmarkupList+`?pageNumber=${pageNo}&pageSize=${pageSize}`).subscribe(
  //     (res: any) => {

  //       this.defaultmarkup_list = res.data;
  //       this.totalRecords = res.totalRecords;
  //       console.log(this.defaultmarkup_list)
  //     },
  //     (error) => {
  //       console.log(error)
  //     }
  //   );
  // }
}


