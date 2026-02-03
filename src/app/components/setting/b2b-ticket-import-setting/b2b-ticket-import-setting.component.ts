import { Component, OnInit } from '@angular/core';
import { CommonService } from 'src/app/shared/service/common.service';
import { NotificationService } from 'src/app/shared/service/notification.service';
import { environment } from 'src/environments/environment';
import { NgbModal } from "@ng-bootstrap/ng-bootstrap";
import { B2BTicketImportSettingEntryComponent } from './b2b-ticket-import-setting-entry/b2b-ticket-import-setting-entry.component';
import { B2BTicketInpoerSettingHistory } from './b2b-ticket-import-setting-history/b2b-ticket-import-setting-history.component';

@Component({
    selector: 'app-b2b-ticket-import-setting',
    templateUrl: 'b2b-ticket-import-setting.component.html'
})
export class B2BTicketImportSetting implements OnInit {

    settings = [];
    commissionEntryActive = false;

    constructor(
        public commonService: CommonService,
        private notifyService: NotificationService,
        private modalService: NgbModal
    ) {
    }

    ngOnInit(): void {
        this.getList();
    }

    getList() {
        this.commonService.getData(environment.b2bTicketImportSetting)
            .subscribe((res: any) => {
                if (res.isSuccess === true) {
                    this.settings = res.data;
                    console.log(this.settings, 'settings');
                    console.log(this.settings?.length ?? 0, 'len');
                    if ((this.settings?.length ?? 0) < 1) {
                        this.settings = [];
                        this.settings.push({
                            id: 0
                        });
                    }
                    console.log(this.settings, 'settings');
                    console.log(this.settings?.length ?? 0, 'len');
                } else {
                    this.notifyService.showError('Something Went Wrong', 'Fail');
                }
            }, () => {
                this.notifyService.showError('Something Went Wrong', 'Error');
            })
    }

    activeCommissionEntry() {
        this.commissionEntryActive = !this.commissionEntryActive;
    }

    Add(type: 'commission' | 'serviceCharge', value: number) {
        const modalRef = this.modalService.open(B2BTicketImportSettingEntryComponent,
            { size: 'md', backdrop: 'static', scrollable: true });
        modalRef.componentInstance.type = type;
        modalRef.componentInstance.value = value;
        modalRef.result.then((res: any) => {
            if (res) {
                this.getList();
            }
        });
    }

    openHistory(type: 'commission' | 'serviceCharge') {
        const modalRef = this.modalService.open(B2BTicketInpoerSettingHistory
            , { size: 'xl', backdrop: 'static', scrollable: true });
        modalRef.componentInstance.type = type;
        modalRef.result.then(() => {
        });
    }

}
