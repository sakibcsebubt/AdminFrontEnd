import {Component, Input, OnInit} from '@angular/core';
import {NgbActiveModal} from "@ng-bootstrap/ng-bootstrap";
import {FormBuilder, FormGroup, Validators} from "@angular/forms";
import {NotificationService} from "../../../shared/service/notification.service";
import {CommonService} from "../../../shared/service/common.service";
import {environment} from "../../../../environments/environment";

@Component({
  selector: 'app-role-wise-notification-permission-entry',
  templateUrl: './role-wise-notification-permission-entry.component.html',
  styleUrls: ['./role-wise-notification-permission-entry.component.scss']
})

export class RoleWiseNotificationPermissionEntryComponent implements OnInit {
  @Input() data: any;
  @Input() title: string;
  @Input() btnOkText: string;
  @Input() btnCancelText: string;
  @Input() roleList: [];

  public modalForm: FormGroup;

  constructor(
    private activeModal: NgbActiveModal,
    private formBuilder: FormBuilder,
    private notifyService: NotificationService,
    private commonService: CommonService,
  ) {
  }

  ngOnInit(): void {
    console.log(this.data);
    this.createForm();
  }

  onSubmit() {
    this.commonService.postData(environment.insertOrUpdateNotificationPermission, this.modalForm.value)
      .subscribe((res: any) => {
        if (res.isSuccess === true) {
          this.notifyService.showInfo(res.message, 'Success');
          this.activeModal.close(true);
        } else {
          this.notifyService.showError(res.message, 'Fail');
        }
      }, () => {
        this.notifyService.showError('Something Went Wrong', 'Error');
      })
  }

  createForm() {
    this.modalForm = this.formBuilder.group({
      settingId: [this.data.id, Validators.required],
      roleIds: [this.data.allowedRoleList]
    });
  }

  public decline() {
    this.activeModal.close(false);
  }
}
