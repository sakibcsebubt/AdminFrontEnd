import { Component, Input, OnInit } from "@angular/core";
import { NgbActiveModal } from "@ng-bootstrap/ng-bootstrap";
import { CommonService } from "src/app/shared/service/common.service";
import { NotificationService } from "src/app/shared/service/notification.service";
import { environment } from "src/environments/environment";

@Component({
    selector: 'app-user-2fa-lock-history',
    templateUrl: 'user-2fa-lock-history.component.html',
    styleUrls: ['user-2fa-lock-history.component.scss']
})
export class User2FALockHistoryComponent implements OnInit {
    @Input() userId;
    @Input() userFullName;
    @Input() userEmail;

    user2FaHistory: any[] = [];

    pageSize = 10;
    pageNo = 1;
    totalRecords = 0;

    constructor(
        public commonService: CommonService,
        public notifyService: NotificationService,
        private activeModal: NgbActiveModal) { }

    ngOnInit(): void {
        this.getUser2FaHistory();
    }

    getUser2FaHistory(pageNo: number = 1) {
        this.commonService.getData(environment.getUser2FaLockHistory + `?userId=${this.userId}&pageNo=${this.pageNo}&pageSize=${this.pageSize}`)
            .subscribe((res: any) => {
                if (res.isSuccess === true) {
                    this.user2FaHistory = res.data.data;
                    this.totalRecords = res.data.totalRecords;
                    this.pageNo = res.data.currentPageNumber;
                    this.pageSize = res.data.pageSize;
                } else {
                    this.user2FaHistory = null;
                }
            }, () => {
                this.notifyService.showError('Something Went Wrong', 'Error');
            })
    }

    public decline() {
        this.activeModal.close(false);
    }

    pageChangeEvent(pageNo: number) {
        this.pageNo = pageNo;
        this.getUser2FaHistory();
    }
}