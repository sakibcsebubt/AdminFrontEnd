import { Component, Input, OnInit } from '@angular/core';
import { CommonService } from 'src/app/shared/service/common.service';
import { environment } from 'src/environments/environment';
import { NotificationService } from "../../../../shared/service/notification.service";
import { NgbActiveModal, NgbModal } from "@ng-bootstrap/ng-bootstrap";
import { ConfirmationService } from 'src/app/shared/service/confirmation.service';
import { User2FALockHistoryComponent } from '../user-2fa-lock-history/user-2fa-lock-history.component';

@Component({
    selector: 'app-user-2fa-info',
    templateUrl: 'user-2fa-info.component.html',
    styleUrls: ['user-2fa-info.component.scss']
})
export class User2FAInfoComponent implements OnInit {

    @Input() pageData;

    info: any;
    showingFor = '';
    copyInProgress = false;
    currentOffset = '';
    errorText = '';
    userId = 0;

    constructor(
        public commonService: CommonService,
        public notifyService: NotificationService,
        private activeModal: NgbActiveModal,
        private confirmationService: ConfirmationService,
        private modalService: NgbModal
    ) {
    }

    ngOnInit(): void {
        if (this.pageData?.apiUserName !== undefined && this.pageData?.apiUserName !== null) {
            this.showingFor = `Agent: [${this.pageData?.name} (${this.pageData?.code})]`;
            this.userId = this.pageData?.apiUserId;
        } else {
            this.showingFor = `User: [${this.pageData?.fullName} (${this.pageData?.roleName})]`;
            this.userId = this.pageData?.id;
        }
        console.log(this.pageData);
        this.getData();
    }

    resetInitValue() {
        this.info = null;
        this.copyInProgress = false;
        this.currentOffset = '';
        this.errorText = '';
    }

    getData() {
        this.resetInitValue();
        this.errorText = 'Loading Data...';
        this.commonService.getData(environment.user2FaInfo + `?id=${this.userId}`)
            .subscribe((res: any) => {
                console.log(res);
                if (res.isSuccess === true) {
                    console.log(res.data, 'data');
                    this.info = res.data;
                    if (this.info !== null && this.info !== undefined) {
                        this.getTimezoneOffsetString(this.info?.currentDateTime);
                    }
                    console.log(this.info);
                } else {
                    this.notifyService.showError(res.message, 'Fail');
                }
                this.errorText = 'No Data Found';
            }, (error) => {
                if (error?.status !== 403)
                    this.notifyService.showError('Something Went Wrong', 'Error');
                else
                    this.errorText = 'You Do Not Have Permission To View This Data';
            })
    }

    getUser2FaLockHistory(userId: number, userFullName: string, userEmail: string){
        const modalRef = this.modalService.open(User2FALockHistoryComponent, {
            size: 'xl',
            backdrop: 'static',
            scrollable: true
          });

          modalRef.componentInstance.userId = userId;
          modalRef.componentInstance.userFullName = userFullName;
          modalRef.componentInstance.userEmail = userEmail;         
      
          modalRef.result.then(() => {
          });
    }

    unlockUser2FAInfoById(userId: number, fullName: string, email: string){
    this.confirmationService
      .confirm('lg', 'Confirm to proceed',
        `Are you sure you want to unlock 2FA for User: ${fullName} (${email})?`,
        'Confirm', 'Cancel', 'red')
      .then((confirmed) => {
        if (confirmed) {
          const obj = {
            userId: userId
          }
          
            this.commonService.putData(environment.unlockUser2FAInfoById, obj).subscribe(
            (res: any) => {
              if (res.isSuccess) {
                this.notifyService.showSuccess(res.message, 'Success');
                this.getData();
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

    getTimezoneOffsetString(date) {
        const offsetMinutes = (new Date(date)).getTimezoneOffset();
        const sign = offsetMinutes > 0 ? '-' : '+';
        const absOffsetMinutes = Math.abs(offsetMinutes);
        const hours = String(Math.floor(absOffsetMinutes / 60)).padStart(2, '0');
        const minutes = String(absOffsetMinutes % 60).padStart(2, '0');
        this.currentOffset = `${sign}${hours}:${minutes}`;
        console.log(this.currentOffset );
    }
}