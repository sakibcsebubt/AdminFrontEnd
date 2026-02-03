import { Component, Input, OnInit } from "@angular/core";
import { NgbActiveModal } from "@ng-bootstrap/ng-bootstrap";
import { CommonService } from "src/app/shared/service/common.service";
import { NotificationService } from "src/app/shared/service/notification.service";
import { environment } from "src/environments/environment";

@Component({
    selector: 'app-pnrWiseDetails',
    templateUrl: 'pnrWiseDetails.component.html',
    styleUrls: ['pnrWiseDetails.component.scss'],
})

export class PnrWiseDetailsComponent implements OnInit {
    @Input() data;

    pnrDetails: any[] = [];
    pageSize: number = 10;
    pageNo: number = 1;
    totalRecords: number = 0;

    constructor(private activeModal: NgbActiveModal,
        public commonService: CommonService,
        public notifyService: NotificationService) { }

    ngOnInit(): void {
        if (this.data.pnr) {
            this.getPnrDetails();
        }
    }

    getPnrDetails(pageNo: number = 1) {
        if (this.data) {
            this.commonService.getData(environment.getReconciliationPnrDetails + `?pnr=${this.data.pnr}&pageNo=${this.pageNo}&pageSize=${this.pageSize}`)
            .subscribe((res: any) => {
                if (res.isSuccess === true) {
                    this.pnrDetails = res.data.data;
                    this.totalRecords = res.data.totalRecords;
                    this.pageNo = res.data.currentPageNumber;
                    this.pageSize = res.data.pageSize;
                } else {
                    this.totalRecords = 0;
                    this.pnrDetails = [];
                }
            }, () => {
                this.notifyService.showError('Something Went Wrong', 'Error');
            });
        }
    };

    public close() {
        this.activeModal.close(false);
    }

    pageChangeEvent(pageNo: number) {
        this.pageNo = pageNo;
        this.getPnrDetails();
    }
}