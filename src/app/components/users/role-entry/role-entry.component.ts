import { HttpClient } from '@angular/common/http';
import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { ToastrService } from 'ngx-toastr';
import { Role } from 'src/app/shared/models/Role';
import { CommonService } from 'src/app/shared/service/common.service';
import { NotificationService } from 'src/app/shared/service/notification.service';
import { environment } from 'src/environments/environment';

@Component({
  selector: 'app-role-entry',
  templateUrl: './role-entry.component.html',
  styleUrls: ['./role-entry.component.scss']
})
export class RoleEntryComponent implements OnInit {
  public roleForm: FormGroup;
  public permissionForm: FormGroup;
  public group_List=[];
  public isEdit: boolean = false;

  role: Role = new Role();
  constructor(private formBuilder: FormBuilder, private router: Router, private route: ActivatedRoute, private commonSevice: CommonService, private notifyService: NotificationService) {
    this.createAccountForm();
    this.createPermissionForm();
  }

  createAccountForm() {
    this.roleForm = this.formBuilder.group({
      id: [0],
      name: ['', [Validators.required]],
      groupId: [null, [Validators.required]],
    })
  }
  createPermissionForm() {
    this.permissionForm = this.formBuilder.group({
    })
  }

  ngOnInit() {
    this.getGroupList();
    //this.userId=this.route.snapshot.paramMap.get('id')??"";
    if (localStorage.getItem("rowData") != "") {
      this.role = JSON.parse(localStorage.getItem("rowData"));
      console.log('role information :',this.role);
      //console.log(this.role.groupId)
      this.isEdit = true;
      

      // this.getallRolePermission();
    }
    this.roleForm.patchValue({
      id: this.role.id ?? 0,
      name: this.role.name ?? "",
      groupId : this.role.groupId ?? null,
    });

  }
  getGroupList() {
    this.commonSevice.getData(environment.groupData).subscribe(
      (res: any) => {
        this.group_List = res;
        console.log('Group list : ' ,this.group_List);
      },
      (error) => {
        console.log(error);
      }
    );
  }

  onSubmit() {
    let roleObj = {
      "id": this.roleForm.controls.id.value,
      "name": this.roleForm.controls.name.value,
      "groupId": this.roleForm.controls.groupId.value,
    };
    if ((this.roleForm.controls.id.value??0) === 0) {
      this.commonSevice.postData(environment.roleList, roleObj).subscribe(
        (res: any) => {
          console.log(res)
          this.notifyService.showSuccess("Group successfully created..", "Thanks!");
          this.roleForm.reset();
        },
        (error) => {
          this.notifyService.showWarning("Group not created..", "Fail!");
          console.log(error)
        }
      );
    }
    else {
      this.commonSevice.putData(environment.roleList, roleObj).subscribe(
        (res: any) => {
          console.log(res)
          this.notifyService.showSuccess("Group successfully updated..", "Thanks!");
          this.router.navigate(['/users/role-list']);
          this.roleForm.reset();
        },
        (error) => {
          this.notifyService.showWarning("Group not updated..", "Fail!");
          console.log(error)
        }
      );
    }
  }
  backToList() {
    this.router.navigate(['/users/role-list']);
  }
}
