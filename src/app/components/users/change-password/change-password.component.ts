import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { CommonService } from 'src/app/shared/service/common.service';
import { NotificationService } from 'src/app/shared/service/notification.service';
import { environment } from 'src/environments/environment';

@Component({
  selector: 'app-change-password',
  templateUrl: './change-password.component.html',
  styleUrls: ['./change-password.component.scss']
})
export class ChangePasswordComponent implements OnInit {

  public changePassForm: FormGroup;
  public typeList = [];
  public isConfirmPasswordDirty = true;
  public passwordsMatching = true;

  constructor(private formBuilder: FormBuilder,
    private router: Router,
    private commonSevice: CommonService,
    private notifyService: NotificationService) {
    this.createAccountForm();
  }

  createAccountForm() {
    this.changePassForm = this.formBuilder.group({
      //id: [0],
      prevPassword: ['', Validators.required],
      password: ['', Validators.compose([Validators.required, Validators.pattern('^(?=.*[a-z])(?=.*[A-Z])(?=.*\\d)(?=.*[@#$!%*?&])[A-Za-z\\d@#$!%*?&]{8,32}$')])],
      confirmPassword: ['', Validators.required]
    })
  }

  ngOnInit() {


  }

  checkPasswords(pw: string, cpw: string) {
    //alert('touched')
    this.isConfirmPasswordDirty = true;
    if (pw == cpw) {
      this.passwordsMatching = true;
    } else {
      this.passwordsMatching = false;
    }
  }

  onSubmit() {
    let Obj = {
      previousPassword: this.changePassForm.controls.prevPassword.value,
      password: this.changePassForm.controls.password.value,
      confirmPassword: this.changePassForm.controls.confirmPassword.value,
    };
    if (Obj.password != Obj.confirmPassword) {
      this.notifyService.showWarning("Password Does Not Match ..", "Failed!");
      return false;
    }
    this.commonSevice.putData(environment.adminpasswordChange, Obj).subscribe(
      (res: any) => {
        console.log('result ', res)
        if (res.isSuccess === true) {
          this.notifyService.showSuccess("Successfully changed password..", "Thanks!");
          this.changePassForm.reset();
          this.commonSevice.forcePasswordChange = false;
          localStorage.clear();
          sessionStorage.clear();
          this.router.navigate(['/auth/login']).then(() => {
            window.location.reload();
          });
        } else if (res.status === 1) {
          this.notifyService.showWarning("Previous password does not match...", "Failed!");
        } else if (res.status === 2) {
          this.notifyService.showWarning("Please Try a new Password !!...", "Failed!");
        } else if (res.status === 3) {
          this.notifyService.showWarning("Password does not match with confirm password...", "Failed!");
        } else {
          this.notifyService.showWarning("Something Went Wrong...", "Failed!");
        }
      },
      (error) => {
        this.notifyService.showWarning(error.error.Message?.length > 0 ? error.error.Message : "Password not created..", "Fail!");
        console.log(error)
      }
    );


    // if (this.changePassForm.controls.id.value === 0) {
    //   this.commonSevice.postData(environment.paymentgatewayList, Obj).subscribe(
    //     (res: any) => {
    //       if (res > 0) {
    //         this.notifyService.showSuccess("Payment Gateway successfully created..", "Thanks!");
    //         this.changePassForm.reset();
    //       }
    //       else {
    //         this.notifyService.showWarning("Payment Gateway not created..", "Fail!");
    //       }
    //     },
    //     (error) => {
    //       this.notifyService.showWarning(error.error.Message?.length > 0 ? error.error.Message : "Payment Gateway not created..", "Fail!");
    //       console.log(error)
    //     }
    //   );
    // }
    // else {
    //   this.commonSevice.putData(environment.paymentgatewayList, Obj).subscribe(
    //     (res: any) => {
    //       if (res > 0) {
    //         this.notifyService.showSuccess("Payment Gateway successfully updated..", "Thanks!");
    //         this.router.navigate(['/apis/paymentgateway-list']);
    //         this.changePassForm.reset();
    //       }
    //       else {
    //         this.notifyService.showWarning("Payment Gateway not updated..", "Fail!");
    //       }
    //     },
    //     (error) => {
    //       this.notifyService.showWarning(error.error.Message?.length > 0 ? error.error.Message : "Payment Gateway not updated..", "Fail!");
    //       console.log(error)
    //     }
    //   );
    // }
  }


}

