import { Component, Input, OnInit } from '@angular/core';
import { CommonService } from 'src/app/shared/service/common.service';
import { environment } from 'src/environments/environment';
import { NotificationService } from "../../../../shared/service/notification.service";
import { NgbActiveModal } from "@ng-bootstrap/ng-bootstrap";

@Component({
    selector: 'app-b2b-ticket-import-setting-history',
    templateUrl: 'b2b-ticket-import-setting-history.component.html'
})
export class B2BTicketInpoerSettingHistory implements OnInit {

    @Input() type;

    history: any[] = [];
    pageSize = 30;
    pageNo = 1;
    totalRecords = 0;

    constructor(
        public commonService: CommonService,
        public notifyService: NotificationService,
        private activeModal: NgbActiveModal
    ) {
    }

    ngOnInit(): void {
        this.getList();
    }

    getList(pageNo = 1) {
        this.commonService.getData(environment.b2bTicketImportSettingHistory + `?SettingType=${this.type}&pageSize=${this.pageSize}&pageNo=${pageNo}`)
            .subscribe((res: any) => {
                if (res.isSuccess === true) {
                    this.history = res.data.data;
                    this.totalRecords = res.data.totalRecords;
                    this.pageNo = res.data.currentPageNumber;
                    this.pageSize = res.data.pageSize
                } else {
                    this.notifyService.showError('Something Went Wrong', 'Fail');
                }
            }, () => {
                this.notifyService.showError('Something Went Wrong', 'Error');
            })
    }

    pageChangeEvent(pageNo: number) {
        this.getList(pageNo);
    }

    public decline() {
        this.activeModal.close(false);
    }
}
