import { Component, Input, OnInit } from '@angular/core';
import { CommonService } from 'src/app/shared/service/common.service';
import { environment } from 'src/environments/environment';
import { NotificationService } from "../../../../shared/service/notification.service";
import { NgbActiveModal } from "@ng-bootstrap/ng-bootstrap";

@Component({
    selector: 'app-secondery-supplier-entry-history',
    templateUrl: 'secondery-supplier-entry-history.component.html'
})
export class SeconderySupplierEntryHistoryComponent implements OnInit {

    @Input() apiInfo;

    history: any[] = [];
    pageSize = 30;
    pageNo = 1;
    totalRecords = 0;
    showingFor = '';

    constructor(
        public commonService: CommonService,
        public notifyService: NotificationService,
        private activeModal: NgbActiveModal
    ) {
    }

    ngOnInit(): void {
        this.getList();
        console.log(this.apiInfo);
        if (this.apiInfo != null && this.apiInfo != undefined) {
            this.showingFor = `${this.apiInfo.name} - ${this.apiInfo.apiCode} - ${this.apiInfo.apiShortCode}`;
        }
    }

    getList(pageNo = 1) {
        this.commonService.getData(environment.seconderyApiInfoAddOrEditHistory + `?subApiId=${this.apiInfo.id}&pageSize=${this.pageSize}&pageNo=${pageNo}`)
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
