import { Component, Input, OnInit } from "@angular/core";
import { NgbActiveModal } from "@ng-bootstrap/ng-bootstrap";
import { CommonService } from "src/app/shared/service/common.service";
import { ConfirmationService } from "src/app/shared/service/confirmation.service";
import { NotificationService } from "src/app/shared/service/notification.service";
import { environment } from "src/environments/environment";

@Component({
  selector: 'app-unlock-ticket-modal',
  templateUrl: './unlock-ticket-modal.component.html',
  styleUrls: ['./unlock-ticket-modal.component.scss']
})

export class UnlockTicketModalComponent implements OnInit {
  @Input() data;

  copyInProgress = false;
  currentOffset = '';

  constructor(
    public commonService: CommonService,
    public notifyService: NotificationService,
    private activeModal: NgbActiveModal,
    private confirmationService: ConfirmationService
  ) {
  }

  ngOnInit(): void {
    this.ticketOtpInfoById();
  }

  public decline() {
    this.activeModal.close(false);
  }

  copyText(val: string, id: string) {
    if (this.copyInProgress === false) {
      this.copyInProgress = true;
      if (navigator.clipboard) {
        navigator.clipboard.writeText(val).then(() => {
        });
      } else {
        this.copyToClipboard(val);
      }
      let target = document.getElementById(id);
      const originalValue = target.innerText;
      target.style.width = (target.offsetWidth + 5).toString() + 'px'
      target.innerText = 'Copied!';
      setTimeout(() => {
        target.innerText = originalValue;
        target.style.width = '';
        this.copyInProgress = false;
      }, 500)
    }
  }

  copyToClipboard(textToCopy) {
    const textArea = document.createElement('textarea');
    textArea.value = textToCopy;
    document.body.appendChild(textArea);
    textArea.select();
    document.execCommand('copy');
    document.body.removeChild(textArea);
  }

  resetInitValue() {
    this.copyInProgress = false;
    this.currentOffset = '';
    // this.errorText = '';
  }

  remainingTime(futureDate) {
    futureDate = new Date(futureDate + this.currentOffset);
    let timeDifference = futureDate.getTime() - (new Date()).getTime();

    let remainingMinutes = Math.floor((timeDifference % (1000 * 60 * 60)) / (1000 * 60));
    let remainingSeconds = Math.floor((timeDifference % (1000 * 60)) / 1000);

    if (remainingMinutes < 0 && remainingSeconds < 0)
      return 'Expired'
    else {
      return `Expires In - ${remainingMinutes}:${remainingSeconds < 10 ? '0' + remainingSeconds : remainingSeconds}`;
    }
  }

  ticketOtpInfoById() {
    if (this.data.id > 0) {
      this.commonService.getData(environment.getTicketOtpInfoById + `?id=${this.data?.id}`)
        .subscribe(
          (res: any) => {
            if (res.isSuccess) {
              this.data = res.data;
            } else {
            }
          }, () => {
            this.notifyService.showError('Something Went Wrong', 'Error');
          }
        );
    }
  }

  ticketUnlockModal() {
    const activeBit = this.data.isVerified === true ? 0 : 1;
    console.log(this.data);
    this.confirmationService
      .confirm('lg', 'Confirm to proceed',
        `Are you sure you want to ${activeBit == 0 ? 'activate' : 'unlock'} ticket OTP for BookingId: [${this.data.bookingId}]?`,
        'Confirm', 'Cancel', `${activeBit == 0 ? 'green' : 'red'}`
      )
      .then((confirmed) => {
        if (confirmed) {
          const obj = {
            bookingId: this.data.bookingId,
            ticketUnlockOtpId: this.data.id
          }

          this.commonService.putData(environment.unlockOtpLockedTicket, obj)
            .subscribe(
              (res: any) => {
                if (res.isSuccess) {
                  this.notifyService.showSuccess(res.message, 'Success');
                  window.location.reload();
                } else {
                  this.notifyService.showError(res.message, 'Fail');
                }
              }, () => {
                this.notifyService.showError('Something Went Wrong', 'Error');
              }
            );
        }
      })
      .catch(() => { });
  }
}