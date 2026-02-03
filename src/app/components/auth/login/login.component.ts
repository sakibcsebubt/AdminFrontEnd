import { Component, HostListener, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { CommonService } from 'src/app/shared/service/common.service';
import { NotificationService } from 'src/app/shared/service/notification.service';
import { environment } from 'src/environments/environment';
import { ClientSettings } from 'src/settings/clientSettings';


@Component({
  selector: 'app-login',
  templateUrl: './login.component.html',
  styleUrls: ['./login.component.scss']
})
export class LoginComponent implements OnInit {

  @HostListener('document:keydown.enter')
  onDocumentKeydownEnter() {
    this.onLogin();
  }

  client: ClientSettings = new ClientSettings();
  clientInfo: any;
  public loginForm: FormGroup;
  otpRequired = false;
  tracker = null;
  message = null;
  otp = null;

  constructor(
    private formBuilder: FormBuilder,
    private router: Router,
    public commonService: CommonService,
    private notifyService: NotificationService) {
    this.createLoginForm();
  }

  password;
  show = false;
  owlcarousel = [
    {
      title: '',
      desc: 'Login into your account.',
    }
  ];
  owlcarouselOptions = {
    loop: true,
    items: 1,
    dots: true
  };

  createLoginForm() {
    this.loginForm = this.formBuilder.group({
      email: ['', Validators.required],
      password: ['', Validators.required],
    });
  }

  ngOnInit() {
    this.clientInfo = this.client.getClientInfo();
    this.password = true;
    this.commonService._0x1ef();
  }

  onLogin() {
    // if (this.commonService.locAllowed === true && this.commonService.gotIp === true && this.commonService.gotNetworkInfo === true) {
    this.otp = null;
    let pass = this.loginForm.controls.password.value;
    pass = btoa(btoa(btoa(pass)));

    const obj = {
      email: this.loginForm.controls.email.value,
      password: pass
    };
    this.commonService.postData(environment.login, obj, true).subscribe(
      (res: any) => {
        if (res.isSuccess == true) {
          if (res.data !== null && res.data !== undefined) {
            localStorage.setItem('authModel', JSON.stringify(res.data));
            this.router.navigate(['/dashboard/default']);
          } else {
            if (res.otpRequired) {
              this.otpRequired = res.otpRequired;
              this.tracker = res.tracker;
              this.message = res.message;
            } else {
              this.otpRequired = false;
              this.tracker = null;
              this.message = null;
              this.notifyService.showError(res.message, 'Fail!')
            }
          }
        } else {
          this.notifyService.showWarning(res.message, 'Fail!');
        }
      }, (error) => {
        if (error.status === 428) { }
        else
          this.notifyService.showError('Please try again..', 'Error');
      }
    );
  }

  onClick() {
    if (this.password) {
      this.password = false;
      this.show = true;
    } else {
      this.password = true;
      this.show = false;
    }
  }

  otpLogin() {
    if (this.otp?.trim() !== null && this.otp?.trim() !== undefined && this.otp?.trim() !== '') {
      this.commonService.getData(environment.otpLogin + '?otp=' + this.otp + '&tracker=' + this.tracker)
        .subscribe((res: any) => {
          if (res.isSuccess == true) {
            if (res.data !== null && res.data !== undefined) {
              localStorage.setItem('authModel', JSON.stringify(res.data));
              this.router.navigate(['/dashboard/default']);
            } else {
              this.notifyService.showWarning(res.message ?? 'Something Went Wrong', 'Fail!');
            }
          } else {
            if (res.otpExpired === true) {
              this.otpRequired = false;
              this.tracker = null;
              this.message = null;
            }
            this.notifyService.showWarning(res.message ?? 'Something Went Wrong', 'Fail!');
          }
        },
          (error) => {
            console.log(error);
            this.notifyService.showWarning('Please try again..', 'Fail!');
          });
    } else {
      this.notifyService.showError('Please Insert A Valid OTP', 'Invalid Data');
    }
  }
}
