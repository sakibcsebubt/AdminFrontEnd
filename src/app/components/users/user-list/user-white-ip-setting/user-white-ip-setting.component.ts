import { Component, Input, OnInit } from '@angular/core';
import { CommonService } from 'src/app/shared/service/common.service';
import { environment } from 'src/environments/environment';
import { NotificationService } from "../../../../shared/service/notification.service";
import { NgbActiveModal } from "@ng-bootstrap/ng-bootstrap";
import { ConfirmationService } from 'src/app/shared/service/confirmation.service';

@Component({
    selector: 'app-user-white-ip-setting',
    templateUrl: 'user-white-ip-setting.component.html'
})
export class UserWhiteIpSettingComponent implements OnInit {

    @Input() user: any;

    list: any = [];
    showingFor: any;
    newIp: string = '';

    constructor(
        public commonService: CommonService,
        public notifyService: NotificationService,
        private activeModal: NgbActiveModal,
        private confirmationService: ConfirmationService
    ) {
    }

    ngOnInit(): void {
        this.showingFor = this.user.fullName + ' [' + this.user.roleName + '] ';
        this.getList();
    }

    saveIp() {
        this.commonService.postData(environment.saveWhiteListIp, { userId: this.user.id, WhiteListedIp: this.newIp })
            .subscribe((res: any) => {
                if (res.isSuccess === true) {
                    this.notifyService.showSuccess(res.message, 'Success');
                    this.newIp = '';
                    this.getList();
                } else {
                    this.notifyService.showError(res.message, 'Fail');
                }
            }), () => {
                this.notifyService.showError('Something Went Wrong', 'Error');
            };
    }

    deleteIp(data) {
        this.confirmationService.confirm('lg', 'Confirm To Delete', `You Are About To Delete IP (${data.whiteListedIp})`, 'Confirm', 'Cancel', 'red')
            .then((confirmed) => {
                if (confirmed) {
                    this.commonService.getData(environment.deleteWhiteListIp + `?id=${data.id}`)
                        .subscribe((res: any) => {
                            if (res.isSuccess === true) {
                                this.notifyService.showSuccess(res.message, 'Success');
                                this.newIp = '';
                                this.getList();
                            } else {
                                this.notifyService.showError(res.message, 'Fail');
                            }
                        }), () => {
                            this.notifyService.showError('Something Went Wrong', 'Error');
                        };
                }
            });
    }

    toggleIp() {
        this.commonService.getData(environment.toggleUserIpWhiteListSetting + `?id=${this.user.id}&state=${this.user.onlyAllowWhiteIp}`)
            .subscribe((res: any) => {
                if (res.isSuccess === true) {
                    this.notifyService.showSuccess(res.message, 'Success');
                    this.newIp = '';
                    this.activeModal.close(true);
                } else {
                    this.notifyService.showError(res.message, 'Fail');
                }
            }), () => {
                this.notifyService.showError('Something Went Wrong', 'Error');
            };
    }

    getList() {
        this.commonService.getData(environment.getWhiteListIpByUserId + `?id=${this.user.id}`)
            .subscribe((res: any) => {
                if (res.isSuccess === true) {
                    this.list = res.data;
                } else {
                    this.notifyService.showError('Could Not Load Existing IP ' + res.message, 'Fail');
                }
            }, () => {
                this.notifyService.showError('Something Went Wrong. Could Not Load Existing IP', 'Error');
            })
    }

    public decline() {
        this.activeModal.close(false);
    }
}
