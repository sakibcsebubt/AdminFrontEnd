import { Component, Input, OnInit } from "@angular/core";
import { NgbActiveModal } from "@ng-bootstrap/ng-bootstrap";
import { CommonService } from 'src/app/shared/service/common.service';;
import { environment } from "src/environments/environment";
import { NotificationService } from 'src/app/shared/service/notification.service';

@Component({
    selector: 'app-manual-resolve-history',
    templateUrl: './manual-resolve-history.component.html',
    styleUrls: ['./manual-resolve-history.component.scss']
})

export class ReconciliationManualResolveHistoryComponent implements OnInit {
    @Input() uniqueTransId: string;
    @Input() reissueNo: number;

    ticketUpdateHistory: any[] = [];
    pageSize = 10;
    pageNo = 1;
    totalRecords = 0;

    constructor(
        private activeModal: NgbActiveModal,
        public commonService: CommonService,
        public notifyService: NotificationService) { }

    ngOnInit(): void {
        this.getTicketUpdateHistory();
    }

    getTicketUpdateHistory() {
        this.commonService.getData(environment.getTicketUpdateHistoryByBookingIdAndReissueNo +
            `?pageNo=${this.pageNo}&pageSize=${this.pageSize}&uniqueTransId=${this.uniqueTransId}&reissueNo=${this.reissueNo}`)
            .subscribe((res: any) => {
                if (res.isSuccess === true) {
                    this.ticketUpdateHistory = res.data.data;
                    this.totalRecords = res.data.totalRecords;
                    this.pageNo = res.data.currentPageNumber;
                    this.pageSize = res.data.pageSize;
                }
                else {
                    this.ticketUpdateHistory = null;
                }
            }, () => {
                this.notifyService.showError('Something Went Wrong', 'Error');
            });
    }

    public close() {
        this.activeModal.close(false);
    }

    pageChangeEvent(pageNo: number) {
        this.pageNo = pageNo;
        this.getTicketUpdateHistory();
    }
}
