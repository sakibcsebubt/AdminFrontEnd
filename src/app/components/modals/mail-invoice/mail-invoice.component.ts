import {Component, Input, OnInit} from '@angular/core';
import {FormBuilder, FormGroup} from '@angular/forms';
import {NgbActiveModal} from '@ng-bootstrap/ng-bootstrap';
import {DatePipe} from '@angular/common';
import {NotificationService} from '../../../shared/service/notification.service';
import {CommonService} from '../../../shared/service/common.service';
import {NgxSpinnerService} from 'ngx-spinner';
import {environment} from '../../../../environments/environment';
import {ClientSettings} from '../../../../settings/clientSettings';

@Component({
  selector: 'app-mail-invoice',
  templateUrl: './mail-invoice.component.html',
  styleUrls: ['./mail-invoice.component.scss']
})
export class MailInvoiceComponent implements OnInit {

  @Input() title: string;
  @Input() btnOkText: string;
  @Input() btnCancelText: string;
  @Input() agentInfo: any;
  @Input() data: any;
  @Input() segmentInfos: any;
  @Input() passengerInfos: any;

  public mailInvoiceForm: FormGroup;
  clientInfo: any;
  client: ClientSettings = new ClientSettings();
  totalPrice = 0;

  constructor(
    private activeModal: NgbActiveModal,
    private datePipe: DatePipe,
    private formBuilder: FormBuilder,
    private notifyService: NotificationService,
    private commonService: CommonService,
    private ngSpinner: NgxSpinnerService,
  ) {
  }

  ngOnInit(): void {
    this.createForm();
    this.clientInfo = this.client.getClientInfo();
    this.mailInvoiceForm.controls.uniqueTransId.setValue(this.data.uniqueTransID);

    this.totalPrice = 0;
    this.passengerInfos.forEach(element => {
      this.totalPrice += element.totalPriceEdited ? element.totalPriceEdited : element.totalPrice;
    });
    console.log('agentInfo', this.agentInfo);
  }

  createForm() {
    this.mailInvoiceForm = this.formBuilder.group({
      id: [0],
      mailTo: [''],
      ccTo: [''],
      subject: [''],
      mailBody: [''],
      uniqueTransId: ['']
    });
  }

  onClickMailSend() {
    const doc = document.getElementById('Invoice');
    console.log(doc.innerHTML);
    const mailInfo = {
      toEmail: this.mailInvoiceForm.controls.mailTo.value,
      ccEmail: this.mailInvoiceForm.controls.ccTo.value,
      Subject: this.mailInvoiceForm.controls.subject.value,
      body: this.mailInvoiceForm.controls.mailBody.value,
      html: doc.innerHTML,
      uniqueTransID: this.mailInvoiceForm.controls.uniqueTransId.value
    };
    console.log(mailInfo);
    this.commonService.postData(environment.mailInvoice + '/mail-invoice', mailInfo).subscribe(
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
        this.ngSpinner.hide();
      }
    );
  }

  public decline() {
    this.activeModal.close(false);
  }
}
