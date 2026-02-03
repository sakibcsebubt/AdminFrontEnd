import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup } from '@angular/forms';
import { CommonService } from 'src/app/shared/service/common.service';
import { NotificationService } from 'src/app/shared/service/notification.service';
import { environment } from 'src/environments/environment';

@Component({
  selector: 'app-ticket-issue-otp',
  templateUrl: 'otp-config.component.html',
  styleUrls: ['otp-config.component.scss'],
})
export class OtpConfigComponent implements OnInit {
  public ticketIssueOtpForm: FormGroup;
  public latLongForm: FormGroup;

  constructor(
    private formBuilder: FormBuilder,
    private notifyService: NotificationService,
    private commonService: CommonService
  ) {
    this.ticketIssueOtpForm = this.formBuilder.group({
      isGloballyEnabled: [false],
    });

    this.latLongForm = this.formBuilder.group({
      isGloballyEnabled: [false],
    });
  }

  ngOnInit(): void {
    this.commonService
      .getData(environment.ticketIssue2FAGetGlobalConfig)
      .subscribe((res: any) => {
        this.ticketIssueOtpForm.get('isGloballyEnabled')?.setValue(res.data);
      });

    this.commonService
      .getData(environment.latLongGetGlobalConfig)
      .subscribe((res: any) => {
        this.latLongForm.get('isGloballyEnabled')?.setValue(res.data);
      });
  }

  onTicketIssueFormSubmit() {
    const activeBit =
      this.ticketIssueOtpForm.get('isGloballyEnabled')?.value == true ? 1 : 0 ?? 0;

    this.commonService
      .getData(
        environment.ticketIssue2FASetGlobalConfig + `?enableOtp=${activeBit}`
      )
      .subscribe((res: any) => {
        if (res.isSuccess) {
          this.notifyService.showSuccess(
            'Successfully updated ticket Issue 2FA settings globally..',
            'Thanks!'
          );
        } else {
          this.notifyService.showWarning(res.message, 'Fail!');
        }
      });
  }

  onLatLongFormSubmit() {
    const activeBit =
      this.latLongForm.get('isGloballyEnabled')?.value == true ? 1 : 0 ?? 0;

    this.commonService
      .getData(environment.latLongSetGlobalConfig + `?enable=${activeBit}`)
      .subscribe((res: any) => {
        if (res.isSuccess) {
          this.notifyService.showSuccess(res.message, 'Success');
        } else {
          this.notifyService.showWarning(res.message, 'Fail!');
        }
      }, () => {
        this.notifyService.showError('Something went wrong', 'Error');
      });
  }
}
