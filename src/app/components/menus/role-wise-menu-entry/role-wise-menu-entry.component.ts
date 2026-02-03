import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { User } from 'src/app/shared/models/User'
import { CommonService } from 'src/app/shared/service/common.service';
import { NotificationService } from 'src/app/shared/service/notification.service';
import { environment } from 'src/environments/environment';

@Component({
  selector: 'app-role-wise-menu-entry',
  templateUrl: './role-wise-menu-entry.component.html',
  styleUrls: ['./role-wise-menu-entry.component.scss']
})

export class RoleWiseMenuEntryComponent implements OnInit {
  public menuAssignForm: FormGroup;
  public permissionForm: FormGroup;
  userId = "";
  public isEdit: boolean = false;
  menu: any;
  public role_List = [];
  public department_list = [];
  public designation_list = [];
  public roleType = 0;
  allMenus:any[] = [];
  menuPermissions: any[] = [];
  constructor(private commonService: CommonService, private formBuilder: FormBuilder, private router: Router, private route: ActivatedRoute, private commonSevice: CommonService, private notifyService: NotificationService) {
    this.createMenuAssignForm();
    this.createPermissionForm();
  }

  createMenuAssignForm() {
    this.menuAssignForm = this.formBuilder.group({
      id: [0],
      roleId: [null, [Validators.required]],
      menuId: [null, [Validators.required]],
    })
  }

  loadAllMenus(){
    this.commonService.getData(environment.getAllMenus).subscribe({
      next: (res: any) => {
        this.allMenus = res;
      }
    });
  }

  loadAllPermissions() {
    this.commonService.getData(environment.getAllMenuPermissions).subscribe({
      next: (res: any) => {
        this.menuPermissions = res;
      }
    });
  }

  createPermissionForm() {
    this.permissionForm = this.formBuilder.group({
    })
  }

  ngOnInit() {
    this.roleType = Number(this.route.snapshot.params['type']);
    this.getDepartmentList();
    this.getDesignationList();
    this.getRoleList();
    this.loadAllMenus();
    this.loadAllPermissions();
    if (localStorage.getItem("rowData") != "") {
      this.menu = JSON.parse(localStorage.getItem("rowData"));
      console.log(this.menu)
      this.isEdit = true;
      console.log(this.menu.roleId);
      this.menuAssignForm.patchValue({
        id: this.menu.id ?? 0,
        roleId: this.menu.roleId,
        menuId: this.menu.menuId ?? 0,
      });
    }
  }

  onSubmit() {

    let model = {
      "id": this.menuAssignForm.controls.id.value,
      "MenuId": this.menuAssignForm.controls.menuId.value,
      "RoleId": this.menuAssignForm.controls.roleId.value,
      "ActionId": 1,
      "ActionName": "Create",
    };
    console.log(model)
    if (this.menuAssignForm.controls.id.value === 0) {
      this.commonSevice.postData(environment.roleMenuAction, [model]).subscribe(
        (res: any) => {
          if (res.isSuccess == true) {
            this.notifyService.showSuccess("Menu successfully assigned..", "Thanks!");
            this.backToList();
            this.menuAssignForm.reset();
          }
          else {
            this.notifyService.showWarning(res.message, "Fail!");
          }
        },
        (error) => {
          this.notifyService.showWarning("Menu not assigned..", "Fail!");
          console.log(error)
        }
      );
    }
    else {
      this.commonSevice.putData(environment.roleMenuAction, [model]).subscribe(
        (res: any) => {
          if (res.isSuccess == true) {
            this.notifyService.showSuccess("Menu assign successfully updated..", "Thanks!");
            this.backToList();
            this.menuAssignForm.reset();
          }
          else {
            this.notifyService.showWarning("Menu assign not updated..", "Fail!");
          }
        },
        (error) => {
          this.notifyService.showWarning("Menu assign not updated..", "Fail!");
          console.log(error)
        }
      );
    }
  }

  backToList() {
    this.router.navigate(['/menus/role-wise-menu-list']);
  }

  getRoleList() {
    this.commonSevice.getData(environment.roleDropdownList).subscribe(
      (res: any) => {
        this.role_List = res;
        console.log(this.role_List)
      },
      (error) => {
        console.log(error)
      }
    );
  }

  getDepartmentList() {
    this.commonSevice.getData(environment.departmentDropdownList).subscribe(
      (res: any) => {
        this.department_list = res;
        console.log(this.department_list)
      },
      (error) => {
        console.log(error)
      }
    );
  }

  getDesignationList() {
    this.commonSevice.getData(environment.designationDropdownList).subscribe(
      (res: any) => {
        this.designation_list = res;
        console.log(this.designation_list)
      },
      (error) => {
        console.log(error)
      }
    );
  }
}
