import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { AdminPin } from 'src/app/shared/models/AdminPin';
import { CommonService } from 'src/app/shared/service/common.service';
import { NotificationService } from 'src/app/shared/service/notification.service';
import { environment } from 'src/environments/environment';

@Component({
  selector: 'app-adminpin-entry',
  templateUrl: './adminpin-entry.component.html',
  styleUrls: ['./adminpin-entry.component.scss']
})
export class AdminpinEntryComponent implements OnInit {

  public adminpinForm: FormGroup;
  public isEdit: boolean = false;
  adminpin: AdminPin = new AdminPin();
  public userList = [];
  constructor(private formBuilder: FormBuilder, private router: Router, private route: ActivatedRoute, private commonSevice: CommonService, private notifyService: NotificationService) {
    this.createForm();
  }

  createForm() {
    this.adminpinForm = this.formBuilder.group({
      id: [0],
      userId: [null, Validators.required],
      pin: ['', Validators.required]
    })
  }

  ngOnInit() {
    this.getUserList();
    if (localStorage.getItem("rowData") != "") {
      this.adminpin = JSON.parse(localStorage.getItem("rowData"));
      this.isEdit = true;
    }

    this.adminpinForm.patchValue({
      id: this.adminpin.id ?? 0,
      userId: this.adminpin.userId,
      pin: this.adminpin.pin ?? ""
    });

  }

  onSubmit() {

    let adminpinObj = {
      "id": this.adminpinForm.controls.id.value ?? 0,
      "userId": this.adminpinForm.controls.userId.value,
      "pin": this.adminpinForm.controls.pin.value
    };
    if ((this.adminpinForm.controls.id.value ?? 0) === 0) {
      this.commonSevice.postData(environment.adminpinList, adminpinObj).subscribe(
        (res: any) => {
          if (res > 0) {
            this.notifyService.showSuccess("Admin Pin successfully created..", "Thanks!");
            this.adminpinForm.reset();
            this.adminpinForm.controls.isBlocked.setValue(false);
          }
          else {
            this.notifyService.showWarning("Admin Pin not created..", "Fail!");
          }
        },
        (error) => {
          this.notifyService.showWarning("Admin Pin not created..", "Fail!");
        }
      );
    }
    else {
      this.commonSevice.putData(environment.adminpinList, adminpinObj).subscribe(
        (res: any) => {
          if (res > 0) {
            this.notifyService.showSuccess("Admin Pin successfully updated..", "Thanks!");
            this.router.navigate(['/apis/adminpin-list']);
            this.adminpinForm.reset();
          }
          else {
            this.notifyService.showWarning("Admin Pin not updated..", "Fail!");
          }
        },
        (error) => {
          this.notifyService.showWarning("Admin Pin not updated..", "Fail!");
        }
      );
    }
  }

  backToList() {
    this.router.navigate(['/apis/adminpin-list']);
  }


  getUserList() {
    var listOfUserRole = [2, 3, 5, 6];
    var includeFlag = false;
    this.commonSevice.postData(environment.userDropdownV2 + includeFlag, listOfUserRole).subscribe(
      (res: any) => {
        this.userList = res;
        console.log(this.userList)
      },
      error => {
        // this.notifyService.showError("Data Not Found.", "Please Try again!");
      }
    );
  }


}
