import { Component, Input, OnInit } from '@angular/core';
import { CommonService } from 'src/app/shared/service/common.service';
import { environment } from 'src/environments/environment';
import { NotificationService } from "../../../../shared/service/notification.service";
import { NgbActiveModal } from "@ng-bootstrap/ng-bootstrap";

@Component({
    selector: 'app-b2b-ticket-import-setting-entry',
    templateUrl: 'b2b-ticket-import-setting-entry.component.html'
})
export class B2BTicketImportSettingEntryComponent implements OnInit {

    @Input() type;
    @Input() value: number;

    constructor(
        public commonService: CommonService,
        public notifyService: NotificationService,
        private activeModal: NgbActiveModal
    ) {
    }

    ngOnInit(): void {
    }

    submit() {
        let url = '';
        if (this.type === 'commission') {
            url = environment.b2bTicketImportSettingAddCommission + '?Commission=' + this.value;
        } else {
            url = environment.b2bTicketImportSettingAddServiceCharge + '?ServiceCharge=' + this.value;
        }

        this.commonService.getData(url)
            .subscribe((res: any) => {
                if (res.isSuccess === true) {
                    this.notifyService.showSuccess(res.message, 'Success');
                    this.activeModal.close(true);
                } else {
                    this.notifyService.showError(res.message, 'Fail');
                }
            }, () => {
                this.notifyService.showError('Something Went Wrong', 'Error');
            });
    }

    public decline() {
        this.activeModal.close(false);
    }
}
