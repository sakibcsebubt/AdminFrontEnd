import { Component, EventEmitter, Input, OnInit } from "@angular/core";
import { FormGroup } from "@angular/forms";
import { NgbActiveModal } from "@ng-bootstrap/ng-bootstrap";
import { CommonService } from "src/app/shared/service/common.service";
import { NotificationService } from "src/app/shared/service/notification.service";
import { environment } from "src/environments/environment";

@Component({
  selector: 'app-changeEmployeeOTPDeliveryMethod',
  templateUrl: 'changeEmployeeOTPDeliveryMethod.component.html',
  styleUrls: ['changeEmployeeOTPDeliveryMethod.component.scss']
})

export class ChangeEmployeeOTPDeliveryMethodComponent implements OnInit {

  @Input() title: string;
  @Input() btnOkText: string;
  @Input() btnCancelText: string;
  @Input() userId: any;
  @Input() deliveryMethod: any;

  otpDeliveryMethod = [
    { id: 1, name: "Email" },
    { id: 2, name: "SMS" }
  ];

  public modalForm: FormGroup;
  public otpDeliveryMethodString: string;
  public changedOTPDeliveryMethodId: number;

  constructor(
    private activeModal: NgbActiveModal,
    private notifyService: NotificationService,
    private commonService: CommonService
  ) {
  }

  ngOnInit(): void {
    this.changedOTPDeliveryMethodId = this.deliveryMethod;
  }

  onSubmit() {
    if (this.changedOTPDeliveryMethodId === this.deliveryMethod) {
      return this.notifyService.showWarning('This is already your OTP Delivery Method.', 'Warning');
    }

    const obj = {
      userId: this.userId,
      otpDeliveryMethod: this.changedOTPDeliveryMethodId
    }

    this.commonService.putData(environment.changeEmployeeOTPDeliveryMethod, obj).subscribe(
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

  public decline() {
    this.activeModal.close(false);
  }
}