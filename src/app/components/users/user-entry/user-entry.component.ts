import {Component, OnInit} from '@angular/core';
import {FormBuilder, FormGroup, Validators} from '@angular/forms';
import {ActivatedRoute, Router} from '@angular/router';
import {User} from 'src/app/shared/models/User';
import {CommonService} from 'src/app/shared/service/common.service';
import {NotificationService} from 'src/app/shared/service/notification.service';
import {environment} from 'src/environments/environment';

@Component({
  selector: 'app-user-entry',
  templateUrl: './user-entry.component.html',
  styleUrls: ['./user-entry.component.scss']
})
export class UserEntryComponent implements OnInit {
  public accountForm: FormGroup;
  public permissionForm: FormGroup;
  userId = '';
  public isEdit = false;
  user: User = new User();
  public role_List = [];
  public department_list = [];
  public designation_list = [];
  public roleType = 0;

  constructor(private formBuilder: FormBuilder,
              private router: Router,
              private route: ActivatedRoute,
              private commonSevice: CommonService,
              private notifyService: NotificationService) {
    this.createAccountForm();
    this.createPermissionForm();
  }

  createAccountForm() {
    this.accountForm = this.formBuilder.group({
      id: [0],
      roleId: [null, [Validators.required]],
      fullName: ['', [Validators.required]],
      mobile: ['', [Validators.required]],
      email: [null, Validators.compose([Validators.required, Validators.pattern('^[a-zA-Z0-9_\\.-]+@([a-zA-Z0-9-]+\\.)+[a-zA-Z]{2,6}$')])],
      password: [null, Validators.compose([Validators.required, Validators.pattern('^(?=.*[a-z])(?=.*[A-Z])(?=.*\\d)(?=.*[@#$!%*?&])[A-Za-z\\d@#$!%*?&]{8,32}$')])],
      confirmpassword: [''],
      employeeId: [''],
      departmentId: [null, [Validators.required]],
      designationId: [null , [Validators.required]]
    });
  }

  createPermissionForm() {
    this.permissionForm = this.formBuilder.group({});
  }

  ngOnInit() {
    this.roleType = Number(this.route.snapshot.params.type);
    this.getDepartmentList();
    this.getDesignationList();
    this.getRoleList();
    // this.userId=this.route.snapshot.paramMap.get('id')??"";
    if (localStorage.getItem('rowData') !== '') {
      console.log(localStorage.getItem('rowData'));
      this.user = JSON.parse(localStorage.getItem('rowData'));

      this.isEdit = true;

      console.log(this.user);
      this.accountForm.patchValue({
        id: this.user.id ?? 0,
        roleId: this.user.roleId,
        fullName: this.user.fullName ?? '',
        mobile: this.user.mobile ?? '',
        email: this.user.email ?? '',
        password: this.user.password,
        confirmpassword: this.user.password,

        employeeId: this.user.employeeId ?? '',
        departmentId: this.user.departmentId ?? 0,
        designationId: this.user.designationId ?? 0
      });
    }


  }

  onSubmit() {
    if (this.accountForm.controls.password.value !== this.accountForm.controls.confirmpassword.value) {
      this.notifyService.showWarning('Password and confirm password does not match..', 'Sorry!');
      return;
    }
    const model = {
      id: this.accountForm.controls.id.value,
      fullName: this.accountForm.controls.fullName.value,
      mobile: this.accountForm.controls.mobile.value,
      email: this.accountForm.controls.email.value,
      password: this.accountForm.controls.password.value,
      confirmPassword: this.accountForm.controls.password.value,
      roleId: this.accountForm.controls.roleId.value,
      employeeId: this.accountForm.controls.employeeId.value,
      departmentId: this.accountForm.controls.departmentId.value,
      designationId: this.accountForm.controls.designationId.value
    };
    console.log(model);
    if (this.accountForm.controls.id.value === 0) {
      this.commonSevice.postData(environment.userList, model).subscribe(
        (res: any) => {
          if (res.isSuccess === true) {
            this.notifyService.showSuccess('User successfully created..', 'Thanks!');
            this.router.navigate(['/users/user-list/1']);
          } else {
            this.notifyService.showWarning(res.message, 'Fail!');
          }
        },
        (error) => {
          this.notifyService.showWarning('User not created..', 'Fail!');
          console.log(error);
        }
      );
    } else {
      this.commonSevice.putData(environment.userList, model).subscribe(
        (res: any) => {
          if (res.isSuccess === true) {
            this.notifyService.showSuccess('User successfully updated..', 'Thanks!');
            this.router.navigate(['/users/user-list/' + this.roleType]);
            this.accountForm.reset();
          } else {
            this.notifyService.showWarning('User not updated..', 'Fail!');
          }
        },
        (error) => {
          this.notifyService.showWarning('User not updated..', 'Fail!');
          console.log(error);
        }
      );
    }
  }

  backToList() {
    this.router.navigate(['/users/user-list/' + this.roleType]);
  }

  getRoleList() {

    this.commonSevice.getData(environment.roleDropdownList).subscribe(
      (res: any) => {
        if (this.roleType === 1) {
          this.role_List = res.filter(f => f.id !== 2 && f.id !== 3 && f.id !== 5 && f.id !== 6);
        }
        if (this.roleType === 3) {
          this.role_List = res.filter(f => f.id === 3 || f.id === 6);
        }


        console.log(this.role_List);
      },
      (error) => {
        console.log(error);
      }
    );
  }

  getDepartmentList() {
    this.commonSevice.getData(environment.departmentDropdownList).subscribe(
      (res: any) => {
        this.department_list = res;
        console.log(this.department_list);
      },
      (error) => {
        console.log(error);
      }
    );
  }

  getDesignationList() {
    this.commonSevice.getData(environment.designationDropdownList).subscribe(
      (res: any) => {
        this.designation_list = res;
        console.log(this.designation_list);
      },
      (error) => {
        console.log(error);
      }
    );
  }
}
