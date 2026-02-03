import {Component, OnInit} from '@angular/core';
import {CommonService} from "../../../../shared/service/common.service";
import {environment} from "../../../../../environments/environment";
import {NotificationService} from "../../../../shared/service/notification.service";
import { FormControl, FormGroup, Validators } from '@angular/forms';

@Component({
  selector: 'app-security-settings',
  templateUrl: './security-settings.component.html',
  styleUrls: ['../../settings/settings.component.scss']
})
export class SecuritySettingsComponent implements OnInit {

  info2FA;
  gotOTP = false;
  otpMessage = '';
  emailVerificationOtp;
  isTwoFaOtpFormVisible: boolean = false; 

  public twoFaDisableForm = new FormGroup({
    userOtp: new FormControl(null, [Validators.required]),
    tracker: new FormControl(null)
  });

  constructor(
    private commonService: CommonService,
    private notifyService: NotificationService,
  ) {
  }

  ngOnInit(): void {
    this.get2FAInfo();
  }

  get2FAInfo() {
    this.commonService.getData(environment.info2FA)
      .subscribe((res: any) => {
        if (res.isSuccess) {
          this.info2FA = res.data;
        } else {
          this.notifyService.showError('Something Went Wrong While Retrieving 2FA Info', 'fail');
        }
      }, () => {
        this.notifyService.showError('Something Went Wrong While Retrieving 2FA Info', 'Error');
      })
  }

  requestEmailVerification() {
    this.commonService.getData(environment.requestEmailVerification)
      .subscribe((res: any) => {
        if (res.isSuccess) {
          this.notifyService.showSuccess(res.message, 'Success');
          this.get2FAInfo();
        } else {
          this.notifyService.showError(res.message, 'Fail');
        }
      }, () => {
        this.notifyService.showError('Something Went Wrong While Requesting For Email Verification', 'Error');
      })
  }

  getOTP() {
    this.commonService.getData(environment.getEmailVerificationOTP)
      .subscribe((res: any) => {
        if (res.isSuccess) {
          this.notifyService.showSuccess(res.message, 'Success');
          this.gotOTP = true;
          this.otpMessage = res.message;
          this.get2FAInfo();
        } else {
          this.gotOTP = true;
          this.otpMessage = res.message;
          this.notifyService.showError(res.message, 'Fail');
        }
      }, () => {
        this.notifyService.showError('Something Went Wrong While Requesting For Email Verification OTP', 'Error');
      })
  }

  submitOTP() {
    this.commonService.getData(environment.verifyEmail + '?otp=' + this.emailVerificationOtp.trim())
      .subscribe((res: any) => {
        if (res.isSuccess) {
          this.notifyService.showSuccess(res.message, 'Success');
          this.get2FAInfo();
        } else {
          this.notifyService.showError(res.message, 'Fail');
        }
      }, () => {
        this.notifyService.showError('Something Went Wrong While Verifying Email', 'Error');
      })
  }

  Toggle2FA() {
    this.commonService.getData(environment.toggle2FA)
      .subscribe((res: any) => {
        if (res.isSuccess) {
          this.notifyService.showSuccess(res.message, 'Success');

          if(res.data && res.data.tracker) {
            this.twoFaDisableForm.controls.tracker.setValue(res.data.tracker);
          }

          this.get2FAInfo();
        } else {
          this.notifyService.showError(res.message, 'Fail');
        }
      }, () => {
        this.notifyService.showError('Something Went Wrong', 'Error');
      })
  }

  Toggle2FAEL() {
    this.commonService.getData(environment.toggle2FAEL)
      .subscribe((res: any) => {
        if (res.isSuccess) {
          this.notifyService.showSuccess(res.message, 'Success');
          this.get2FAInfo();
        } else {
          this.notifyService.showError(res.message, 'Fail');
        }
      }, () => {
        this.notifyService.showError('Something Went Wrong', 'Error');
      })
  }

  onClickSend2FADisableOTP() {
    this.Toggle2FA();
    this.isTwoFaOtpFormVisible = true;
  }

  on2FADisableFormSubmit() {
    this.commonService.getDataUsingModel(environment.verify2FADisableOTP, this.twoFaDisableForm.value)
      .subscribe((res: any) => {
        if (res.isSuccess) {
          this.notifyService.showSuccess(res.message, 'Success');
          this.get2FAInfo();
        } else {
          this.notifyService.showError(res.message, 'Fail');
        }
      }, () => {
        this.notifyService.showError('Something Went Wrong', 'Error');
      })
  }
}
