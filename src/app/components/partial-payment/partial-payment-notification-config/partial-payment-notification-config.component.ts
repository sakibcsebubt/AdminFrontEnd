import { CommonService } from 'src/app/shared/service/common.service';
import { NotificationService } from 'src/app/shared/service/notification.service';
import { environment } from 'src/environments/environment';
import { NgbModal } from "@ng-bootstrap/ng-bootstrap";
import { Component, OnInit } from "@angular/core";
import {
  PartialPaymentNotificationConfigEntryComponent
} from "./partial-payment-notification-config-entry/partial-payment-notification-config-entry.component";
import { ConfirmationService } from "../../../shared/service/confirmation.service";
import { FormBuilder, FormGroup } from '@angular/forms';

@Component({
  selector: 'app-partial-payment-notification-config',
  templateUrl: 'partial-payment-notification-config.component.html'
})
export class PartialPaymentNotificationConfigComponent implements OnInit {

  configList: any[] = [];
  public searchForm: FormGroup;

  constructor(
    public commonService: CommonService,
    private notifyService: NotificationService,
    private modalService: NgbModal,
    private confirmationService: ConfirmationService,
    private formBuilder: FormBuilder,
  ) {
  }

  ngOnInit(): void {
    this.createForm();
    this.getList();
  }

  createForm() {
    this.searchForm = this.formBuilder.group({
      isGroupFare: [0],
    });

    this.searchForm.valueChanges.subscribe((value) => {
      this.getList();
    });
  }

  getList() {
    const isGroupFare = this.searchForm.controls.isGroupFare.value == 1 ? "true" : "false";

    this.commonService.getData(`${environment.getPartialNotificationConfig}?isGroupFare=${isGroupFare}`)
      .subscribe((res: any) => {
        if (res.isSuccess === true) {
          this.configList = res.data;
        } else {
          this.notifyService.showError('Something Went Wrong', 'Fail');
        }
      }, () => {
        this.notifyService.showError('Something Went Wrong', 'Error');
      });
  }

  add() {
    const modalRef = this.modalService.open(PartialPaymentNotificationConfigEntryComponent, {
      size: 'md',
      backdrop: 'static',
      scrollable: true
    });

    modalRef.result.then(result => {
      if (result === true) {
        this.getList();
      }
    });
  }

  delete(data) {
    console.log(data);
    this.confirmationService.confirm('lg', 'Confirm To Delete', 'You are about to delete the selected partial payment notification configuration', 'Confirm', 'Cancel', 'red')
      .then((confirmed) => {
        if (confirmed) {
          this.commonService.getData(environment.deletePartialNotificationConfig + '?id=' + data.id)
            .subscribe((res: any) => {
              if (res.isSuccess === true) {
                this.notifyService.showSuccess(res.message, 'Success');
                this.getList();
              } else {
                this.notifyService.showError(res.message, 'Fail');
              }
            }, () => {
              this.notifyService.showError('Something Went Wrong', 'Error');
            });
        }
      })
      .catch((err) => {
        console.log(err)
      });
  }
}


