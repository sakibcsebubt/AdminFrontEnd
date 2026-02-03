import {Component, Input, OnInit} from '@angular/core';
import {FormBuilder, FormGroup, Validators} from '@angular/forms';
import {NgbActiveModal} from '@ng-bootstrap/ng-bootstrap';
import {DatePipe} from '@angular/common';
import {ClientSettings} from "../../../../../settings/clientSettings";
import {NotificationService} from "../../../../shared/service/notification.service";
import {CommonService} from "../../../../shared/service/common.service";
import {environment} from "../../../../../environments/environment";


@Component({
  selector: 'app-pp-notification-config-entry',
  templateUrl: 'partial-payment-notification-config-entry.component.html',
  //styleUrls: ['']
})
export class PartialPaymentNotificationConfigEntryComponent implements OnInit {

  @Input() data: any;
  statusList = [{'name': 'Today'}, {'name': 'UpComing'}, {'name': 'Expired'}];
  trueFalse = [{'name': 'True', 'id': true}, {'name': 'False', 'id': false}];
  public form: FormGroup;
  translation = '';

  constructor(
    private activeModal: NgbActiveModal,
    private formBuilder: FormBuilder,
    private notifyService: NotificationService,
    public commonService: CommonService,
  ) {
    this.createForm();
  }

  ngOnInit(): void {
  }

  createForm() {
    this.form = this.formBuilder.group({
      type: [null, Validators.required],
      dayCount: [null, Validators.required],
      hourCount: [null, Validators.required],
      notification: [null, Validators.required],
      email: [null, Validators.required],
      isGroupFare: [0, Validators.required],
    });
  }

  submit() {
    this.commonService.postData(environment.addPartialNotificationConfig, this.form.value)
      .subscribe((res: any) => {
        if (res.isSuccess === true) {
          this.notifyService.showSuccess(res.message, 'Success');
          this.activeModal.close(true);
        } else {
          this.notifyService.showError(res.message, 'Fail');
        }
      }, () => {
        this.notifyService.showError('Something Went Wrong', 'Error');
      })
  }

  translate() {
    const type = this.form.controls.type.value;
    let day = this.form.controls.dayCount.value;
    const hour = this.form.controls.hourCount.value;
    const notification = this.form.controls.notification.value;
    const email = this.form.controls.email.value;
    this.translation = '';
    if (type === 'Today') {
      this.form.patchValue({
        dayCount: 0
      });
      this.translation = 'Payment Date Will Expire Within 24 Hours. ';
      if (hour !== null && hour !== undefined && Number(hour)) {
        this.translation += `Agent Will Receive Pending Payment Alert ${hour} Hour Before Expiry Time. `
      }
    } else if (type === 'Expired') {
      this.translation = 'Payment Date Has Been Expired. Agent Will Receive Pending Payment Alert ';
      if (day !== null && day !== undefined && Number(day)) {
        this.translation += `${day} Day `
      }
      if (hour !== null && hour !== undefined && Number(hour)) {
        this.translation += `${hour} Hour `
      }
      this.translation += 'After Expiry Time. '
    } else {
      if (day < 1) {
        this.form.patchValue({
          dayCount: 1
        });
        day = 1
      }
      this.translation = 'Payment Date Will Expire After ';
      if (day !== null && day !== undefined && Number(day)) {
        this.translation += `${day} Day `
      }
      if (hour !== null && hour !== undefined && Number(hour)) {
        this.translation += `${hour} Hour `
      }
      this.translation += 'And Agent Will Receive Pending Payment Alert. '
    }
    this.translation += `Alert Config: (Email: ${(email ?? false) ? 'Yes' : 'No'}. Notification: ${(notification ?? false) ? 'Yes' : 'No'})`;
  }

  public decline() {
    this.activeModal.close(false);
  }
}
