import { Component, HostListener, OnInit } from '@angular/core';
import { CommonService } from 'src/app/shared/service/common.service';
import { NotificationService } from 'src/app/shared/service/notification.service';
import { environment } from 'src/environments/environment';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { NgbActiveModal, NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { ClientSettings } from 'src/settings/clientSettings';

@Component({
  selector: 'app-agent-email-change-helper',
  templateUrl: './agent-email-change-helper.component.html',
  styleUrls: ['./agent-email-change-helper.component.scss']
})
export class AgentEmailChangeHelperComponent implements OnInit {

  public searchForm: FormGroup;
  client: ClientSettings = new ClientSettings();
  isNull: boolean = false;
  isConfirmNull: boolean = false;
  userCheckMessageForNewEmail: string = "";
  userCheckMessageForOldEmail: string = "";
  newUserList: any = [];
  oldUserList: any = [];
  public modalForm: FormGroup;

  constructor(
    private activeModal: NgbActiveModal,
    private formBuilder: FormBuilder,
    private notifyService: NotificationService,
    private commonService: CommonService) {
    this.modalForm = this.formBuilder.group({
      oldEmail: [null, Validators.compose([Validators.required])],
      newEmail: [null, Validators.compose([Validators.required, Validators.pattern('^[a-zA-Z0-9_\\.-]+@([a-zA-Z0-9-]+\\.)+[a-zA-Z]{2,6}$')])],
      confirmEmail: [null, Validators.required],
      adminPin: [null, Validators.required],
      type: 0,
    });
  }
  ngOnInit(): void {
    this.modalForm.valueChanges.subscribe(() => {
      this.isNull = false;
      this.isConfirmNull = false;
    });
  }
  onSubmit() {
    this.isNull = false;
    this.isConfirmNull = false;
    console.log(this.modalForm.value);
    if (this.modalForm.controls.newEmail.value === null || this.modalForm.controls.newEmail.value === "") {
      this.isNull = true;
    }
    else if (this.modalForm.controls.confirmEmail.value === null || this.modalForm.controls.confirmEmail.value === "") {
      this.isConfirmNull = true;
      console.log("Emptye");
    }
    if (this.modalForm.valid && this.modalForm.controls.newEmail.value === this.modalForm.controls.confirmEmail.value) {
      this.commonService.putData(environment.resetB2BEmail, this.modalForm.value).subscribe(
        (res: any) => {
          if (res.isSuccess) {
            this.notifyService.showSuccess(res.message, 'Success!');
            this.activeModal.close(true);
          } else {
            this.notifyService.showError(res.message, 'Failed');
          }
        },
        error => {
          this.notifyService.showWarning('Something Went Wrong', 'Error');
        }
      );
    }
    else {
      this.notifyService.showWarning('Look for Red Messages', 'Invalid Data');
    }
  }
  FindUser(type: number) {
    this.modalForm.controls.type.setValue(type);
    this.commonService.postData(environment.getUserByEmail, this.modalForm.value).subscribe(
      (res: any) => {
        if (res.isSuccess) {

          if (type == 2) {
            this.userCheckMessageForNewEmail = res.message;
            this.newUserList = res.data;
          }
          else {
            this.oldUserList = res.data;
            this.userCheckMessageForOldEmail = res.message;
          }

        } else {
          if (type == 2) {
            this.newUserList = [];
            this.userCheckMessageForNewEmail = res.message;
          }
          else {
            this.oldUserList = [];
            this.userCheckMessageForOldEmail = res.message;
          }
        }
      },
      error => {
        this.notifyService.showWarning('Something Went Wrong', 'Error');
      }
    );
  }
}