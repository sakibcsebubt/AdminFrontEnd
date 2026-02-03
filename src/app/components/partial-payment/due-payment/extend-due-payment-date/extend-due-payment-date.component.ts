import {Component, Input, OnInit} from '@angular/core';
import {FormBuilder, FormGroup, Validators} from '@angular/forms';
import {NgbActiveModal} from '@ng-bootstrap/ng-bootstrap';
import {DatePipe} from '@angular/common';
import {ClientSettings} from "../../../../../settings/clientSettings";
import {NotificationService} from "../../../../shared/service/notification.service";
import {CommonService} from "../../../../shared/service/common.service";
import {environment} from "../../../../../environments/environment";


@Component({
  selector: 'app-extend-due-payment-date',
  templateUrl: 'extend-due-payment-date.component.html',
  //styleUrls: ['']
})
export class ExtendDuePaymentDateComponent implements OnInit {

  @Input() data: any;

  public form: FormGroup;
  extendedDays = 0;

  constructor(
    private activeModal: NgbActiveModal,
    private datePipe: DatePipe,
    private formBuilder: FormBuilder,
    private notifyService: NotificationService,
    public commonService: CommonService,
  ) {
  }

  ngOnInit(): void {
    this.createForm();
    this.form.patchValue({
      uniqueTransId: this.data.uniqueTransId,
      extendedDate: this.data.lastSettlementDate
    })
  }

  createForm() {
    this.form = this.formBuilder.group({
      uniqueTransId: [null, Validators.required],
      extendedDate: [null, Validators.required],
      adminPin: [null]
    });
  }

  extendDate() {
    this.commonService.postData(environment.extendPartialPaymentDate, this.form.value)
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

  DateChanged(event) {
    const date1 = this.data.lastSettlementDate.toString();
    const datePartsT = (date1.split('T')[1]).split(':');
    const hour = Number(datePartsT[0]);
    const min = Number(datePartsT[1]);
    const datePart = `${event.year.toString().padStart(2, '0')}-${event.month.toString().padStart(2, '0')}-${event.day.toString().padStart(2, '0')}`
    const DateToSet = `${datePart}T${hour.toString().padStart(2, '0')}:${min.toString().padStart(2, '0')}:00`;

    this.form.patchValue({
      extendedDate: DateToSet
    });
    this.extendedDays = this.calculateDiff(datePart, this.data.lastSettlementDate)
  }

  calculateDiff(date1, date2) {
    let currentDate = new Date(date1);
    const dateSent = new Date(date2);
    return Math.floor((Date.UTC(currentDate.getFullYear(), currentDate.getMonth(), currentDate.getDate()) - Date.UTC(dateSent.getFullYear(), dateSent.getMonth(), dateSent.getDate())) / (1000 * 60 * 60 * 24));
  }

  public decline() {
    this.activeModal.close(false);
  }
}
