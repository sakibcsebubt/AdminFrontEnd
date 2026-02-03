import {Component, Input, OnInit} from '@angular/core';
import {FormBuilder, FormGroup, Validators} from '@angular/forms';
import {NgbActiveModal} from '@ng-bootstrap/ng-bootstrap';
import {DatePipe} from '@angular/common';
import {NotificationService} from '../../../shared/service/notification.service';
import {CommonService} from '../../../shared/service/common.service';
import {environment} from '../../../../environments/environment';

@Component({
  selector: 'app-change-account-name',
  templateUrl: './change-account-name.component.html',
  styleUrls: ['./change-account-name.component.scss']
})
export class ChangeAccountNameComponent implements OnInit {

  @Input() title: string;
  @Input() btnOkText: string;
  @Input() btnCancelText: string;
  @Input() data: any;

  public modalForm: FormGroup;


  constructor(
    private activeModal: NgbActiveModal,
    private datePipe: DatePipe,
    private formBuilder: FormBuilder,
    private notifyService: NotificationService,
    private commonService: CommonService,
  ) { }

  ngOnInit(): void {
    this.createForm();
  }

  createForm() {
    this.modalForm = this.formBuilder.group({
      name: [this.data.accountName, Validators.required],
      adminPin: [null, Validators.required],
      id: [this.data.id, Validators.required]
    });
  }

  onSubmit() {
    if (this.modalForm.valid) {
      this.commonService.putData(environment.resetAccountName, this.modalForm.value).subscribe(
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
