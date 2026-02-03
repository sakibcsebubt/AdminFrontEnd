import { Component, Input, OnInit } from "@angular/core";
import { NgbActiveModal } from "@ng-bootstrap/ng-bootstrap";
import { CommonService } from "src/app/shared/service/common.service";
import { NotificationService } from "src/app/shared/service/notification.service";
import { environment } from "src/environments/environment";

@Component({
    selector: 'app-unlock-ticket-lock-modal',
    templateUrl: 'unlock-ticket-lock-modal.component.html',
    styleUrls: ['unlock-ticket-lock-modal.component.scss'],
})
export class UnlockTicketLockModal implements OnInit {
    @Input() ticketUnlockOtpId;
    @Input() bookingId;

    pageSize = 30;
    pageNo = 1;
    totalRecords = 0;
    ticketUnlockHistory: any[] = [];

    constructor(private activeModal: NgbActiveModal,
        public commonService: CommonService,
        public notifyService: NotificationService) { }

    ngOnInit(): void {
        this.getTicketUnlockHistory()
    }

    getTicketUnlockHistory(pageNo: number = 1) {
        this.commonService.getData(environment.getTicketOtpUnlockHistory + `?pageNo=${pageNo}&pageSize=${this.pageSize}&ticketUnlockOtpId=${this.ticketUnlockOtpId}`).subscribe((res: any) => {
            if (res.isSuccess === true) {
                this.ticketUnlockHistory = res.data.data;
                this.totalRecords = res.data.totalRecords;
                this.pageNo = res.data.currentPageNumber;
                this.pageSize = res.data.pageSize;
            } else {
                this.ticketUnlockHistory = null;
            }
        }, () => {
            this.notifyService.showError('Something Went Wrong', 'Error');
        });
    }

    pageChangeEvent(pageNo: number) {
        this.getTicketUnlockHistory(pageNo);
    }

    public close() {
        this.activeModal.close(false);
    }
}