import { Component, Input, OnInit } from '@angular/core';
import { CommonService } from 'src/app/shared/service/common.service';
import { environment } from 'src/environments/environment';
import { NgbActiveModal } from "@ng-bootstrap/ng-bootstrap";
import { NotificationService } from 'src/app/shared/service/notification.service';

@Component({
    selector: 'app-flight-exchange-config-list-history',
    templateUrl: 'flight-exchange-config-list-history.component.html',
    styleUrls: ['flight-exchange-config-list-history.component.scss']
})
export class FlightExchangeConfigListHistoryComponent implements OnInit {

    @Input() id;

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
        this.commonService.getData(environment.flightExchangeRulesHistory + `?id=${this.id}&pageNo=${this.pageNo}&pageSize=${this.pageSize}`)
            .subscribe((res: any) => {
                if (res.isSuccess === true) {
                    this.history = res.data.data;
                    this.totalRecords = res.data.totalRecords;
                    this.pageNo = res.data.currentPageNumber;
                    this.pageSize = res.data.pageSize;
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
