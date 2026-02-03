import {Component, Input, OnInit} from '@angular/core';
import {CommonService} from "../../../../shared/service/common.service";
import {NgbActiveModal} from "@ng-bootstrap/ng-bootstrap";
import {NotificationService} from "../../../../shared/service/notification.service";
import {isNumber} from "../../../../shared/service/NgbDateCustomParserFormatter";
import {environment} from "../../../../../environments/environment";

@Component({
  selector: 'app-partial-payment-approval',
  templateUrl: 'partial-payment-application-approval.component.html',
  styleUrls: []
})
export class PartialPaymentApplicationApprovalComponent implements OnInit {

  @Input() btnOkText: string;
  @Input() btnCancelText: string;
  @Input() approve: boolean;
  @Input() activate: boolean;
  @Input() update: boolean;
  @Input() data: any;

  adminPin = '';
  limit: number = null;
  adminPinWarning = false;
  limitWarning = false;

  constructor(
    private commonService: CommonService,
    private activeModal: NgbActiveModal,
    private notifyService: NotificationService,
  ) {
  }

  ngOnInit(): void {
    console.log(this.approve);
  }

  public decline() {
    this.activeModal.close(false);
  }

  validateLimit() {
    this.limitWarning = !(isNumber(this.limit) && this.limit > -1);
  }

  approvePP() {
    if (this.adminPin.trim() === '') {
      this.notifyService.showWarning('Invalid Admin PIN', 'Invalid PIN');
      this.adminPinWarning = true;
    } else if (isNumber(this.limit) && this.limit > -1) {
      this.commonService.getData(environment.allowPaymentApplicationList + '?userId='
        + this.data?.userId + '&agentLimit=' + this.limit + '&adminPin=' + this.adminPin)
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
    } else {
      this.notifyService.showWarning('Please Insert A Valid Active Partial Payment Limit', 'Invalid Limit');
      this.limitWarning = true;
    }
  }

  updatePP() {
    if (this.adminPin.trim() === '') {
      this.notifyService.showWarning('Invalid Admin PIN', 'Invalid PIN');
      this.adminPinWarning = true;
    } else if (isNumber(this.limit) && this.limit > -1) {
      this.commonService.getData(environment.updateAgentLimit + '?userId='
        + this.data?.userId + '&agentLimit=' + this.limit + '&adminPin=' + this.adminPin)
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
    } else {
      this.notifyService.showWarning('Please Insert A Valid Active Partial Payment Limit', 'Invalid Limit');
      this.limitWarning = true;
    }
  }

  rejectPP() {
    if (this.adminPin.trim() === '') {
      this.notifyService.showWarning('Invalid Admin PIN', 'Invalid PIN');
      this.adminPinWarning = true;
    } else {
      this.commonService.getData(environment.rejectPaymentApplicationList + '?userId='
        + this.data?.userId + '&adminPin=' + this.adminPin)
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
  }

  toggle() {
    if (this.adminPin.trim() === '') {
      this.notifyService.showWarning('Invalid Admin PIN', 'Invalid PIN');
      this.adminPinWarning = true;
    } else {
      this.commonService.getData(environment.togglePartialPayment + '?userId='
        + this.data?.userId + '&adminPin=' + this.adminPin + '&state=' + this.data.isActive)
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
  }
}
