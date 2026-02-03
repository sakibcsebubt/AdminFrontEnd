import {Component, Input, OnInit} from '@angular/core';
import {FormBuilder, FormGroup} from '@angular/forms';
import {NgbActiveModal} from '@ng-bootstrap/ng-bootstrap';
import {NotificationService} from '../../../shared/service/notification.service';
import {CommonService} from '../../../shared/service/common.service';
import {environment} from '../../../../environments/environment';

@Component({
  selector: 'app-mail-voucher',
  templateUrl: './mail-voucher.component.html',
  styleUrls: ['./mail-voucher.component.scss']
})
export class MailVoucherComponent implements OnInit {

  @Input() title: string;
  @Input() btnOkText: string;
  @Input() btnCancelText: string;
  @Input() agentInfo: any;
  @Input() data: any;
  @Input() segmentInfos: any;
  @Input() passengerInfos: any;

  public mailVoucherForm: FormGroup;

  constructor(
    private activeModal: NgbActiveModal,
    private formBuilder: FormBuilder,
    private notifyService: NotificationService,
    private commonService: CommonService,
  ) { }

  ngOnInit(): void {
    this.createForm();
    this.mailVoucherForm.controls.uniqueTransId.setValue(this.data.uniqueTransID);
  }

  createForm() {
    this.mailVoucherForm = this.formBuilder.group({
      id: [0],
      mailTo: [''],
      ccTo: [''],
      subject: [''],
      mailBody: [''],
      uniqueTransId: ['']
    });
  }

  onClickVoucharMailSend() {
    const mailInfo = {
      toEmail: this.mailVoucherForm.controls.mailTo.value,
      ccEmail: this.mailVoucherForm.controls.ccTo.value,
      Subject: this.mailVoucherForm.controls.subject.value,
      body: this.mailVoucherForm.controls.mailBody.value,
      uniqueTransID: this.mailVoucherForm.controls.uniqueTransId.value
    };
    this.commonService.postData(environment.mailIvouchar, mailInfo).subscribe(
      (res: any) => {
        if (res.isSuccess) {
          this.notifyService.showSuccess(res.message, 'Success!');
          this.activeModal.close(true);
        } else {
          this.notifyService.showWarning(res.message, 'Error!');
        }
      },
      (error) => {
        console.log(error);
        this.notifyService.showError('Something Went Wrong.', 'Please Try again!');
      }
    );
  }

  public decline() {
    this.activeModal.close(false);
  }

}
