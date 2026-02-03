import { Component, Input, OnInit } from '@angular/core';
import { CommonService } from 'src/app/shared/service/common.service';
import { environment } from 'src/environments/environment';
import { NgbActiveModal } from "@ng-bootstrap/ng-bootstrap";
import { NotificationService } from 'src/app/shared/service/notification.service';

@Component({
    selector: 'app-refund-request-list-history',
    templateUrl: 'refund-request-list-history.component.html'
})
export class RefundRequestListHistoryComponent implements OnInit {

    @Input() ticketId;

    history: any[] = [];
    pageNo = 1;
    pageSize = 10;
    totalRecords: number;

    constructor(
        public commonService: CommonService,
        public notifyService: NotificationService,
        private activeModal: NgbActiveModal
    ) {
    }

    ngOnInit(): void {
        this.getList();
    }

    getList() {
        this.history = [];
        this.commonService.getData(environment.flightExchangeQuotationHistoryByTicketId + `?ticketId=${this.ticketId}&pageNo=${this.pageNo}&pageSize=${this.pageSize}`)
            .subscribe((res: any) => {
                if (res.isSuccess === true) {
                    this.history = res.data.data;
                    this.totalRecords = res.data.totalRecords;
                    this.pageNo = res.data.currentPageNumber;
                    this.pageSize = res.data.pageSize;
                    console.log(this.totalRecords, this.pageNo, this.pageSize);
                } else {
                    this.notifyService.showError(res.message, 'Fail');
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
        this.getList();
    }
}
