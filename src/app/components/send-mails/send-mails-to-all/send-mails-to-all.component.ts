import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { CommonService } from 'src/app/shared/service/common.service';
import { environment } from 'src/environments/environment';

@Component({
  selector: 'app-send-mails-to-all',
  templateUrl: './send-mails-to-all.component.html',
  styleUrls: ['./send-mails-to-all.component.scss']
})
export class SendMailsToAllComponent implements OnInit {
  
  public creditForm: FormGroup;
  public SendMailApprovedAgentForm: FormGroup;
  notifyService: any;
  modalService: any;

  constructor(
    private formBuilder: FormBuilder,
    public _commonService: CommonService,
  ) { }

  ngOnInit(): void {
  }

  createForm() {
    this.creditForm = this.formBuilder.group({
      agentId: [0],
      isCreditEnable: [false, [Validators.required]],
      nagotiableCredit: [0, [Validators.required]],
      activeCredit: [0, [Validators.required]],
    });

    this.SendMailApprovedAgentForm = this.formBuilder.group({
      subject: ['', Validators.required],
      mailBody: [''],
    });
  }

  onClickMailSend() {
    const mailInfo = {
      Subject: this.SendMailApprovedAgentForm.controls.subject.value,
      body: this.SendMailApprovedAgentForm.controls.mailBody.value,
    };
    this._commonService
      .postData(environment.sendMailToAllAgent, mailInfo)
      .subscribe((res: any) => {
        if (res.isSuccess) {
          this.notifyService.showSuccess(res.message, 'Thanks!');
          this.SendMailApprovedAgentForm.reset();
          this.modalService.dismissAll();
        } else {
          this.notifyService.showWarning(res.message, 'Fail!');
        }
      });
  }

}
