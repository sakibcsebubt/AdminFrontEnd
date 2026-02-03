import {Component, Input, OnInit} from '@angular/core';
import {FormBuilder, FormGroup, Validators} from '@angular/forms';
import {NgbActiveModal} from '@ng-bootstrap/ng-bootstrap';
import {NotificationService} from '../../../shared/service/notification.service';
import {CommonService} from '../../../shared/service/common.service';
import {environment} from '../../../../environments/environment';

@Component({
  selector: 'app-change-employee-pass',
  templateUrl: 'change-employee-pass.component.html',
  styleUrls: ['change-employee-pass.component.scss']
})
export class ChangeEmployeePassComponent implements OnInit {

  @Input() title: string;
  @Input() btnOkText: string;
  @Input() btnCancelText: string;
  @Input() data: any;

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

  createForm() {
    this.modalForm = this.formBuilder.group({
      password: [null, Validators.compose([Validators.required, Validators.pattern('^(?=.*[a-z])(?=.*[A-Z])(?=.*\\d)(?=.*[@#$!%*?&])[A-Za-z\\d@#$!%*?&]{8,32}$')])],
      confirmPassword: [null, Validators.required],
      adminPin: [null, Validators.required],
      id: [this.data.id, Validators.required]
    });
  }

  onSubmit() {
    if (this.modalForm.valid && this.modalForm.controls.password.value === this.modalForm.controls.confirmPassword.value) {
      this.commonService.putData(environment.resetB2BPassword, this.modalForm.value).subscribe(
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
    } else {
      this.notifyService.showWarning('Look for Red Messages', 'Invalid Data');
    }
  }

  public decline() {
    this.activeModal.close(false);
  }
}
