import { Component, HostListener, OnInit } from "@angular/core";
import { CommonService } from "src/app/shared/service/common.service";
import { NotificationService } from "src/app/shared/service/notification.service";
import { environment } from "src/environments/environment";

@Component({
    selector: 'app-ticket-reissue-requests',
    templateUrl: './ticket-reissue-requests.component.html',
    styleUrls: ['./ticket-reissue-requests.component.scss']
})

export class TicketReissueRequestListComponent implements OnInit {
    public requestList = [];

    uniqueTransId: string = null;
    remarks: string = null;
    fromDate = null;
    toDate = null;
    status = 2;

    pageNo = 1;
    pageSize = 30;
    totalRecords: number;
    isPageLoading = false;
    isCollapsed = false;



    constructor(public commonService: CommonService,
        private notifyService: NotificationService) { }

    ngOnInit(): void {
        this.status = 2;
        this.getVoidRequests();
    }

    @HostListener('window:resize', ['$event'])
    onResize() {
        setTimeout(() => {
            const style = window.getComputedStyle(document.getElementById('main-page-body'));
            const searchElement = document.getElementById('search');
            const targetDiv = document.getElementById('auto-height');
            if (targetDiv) {
                targetDiv.style.maxHeight = searchElement ? `calc(100vh - ${style.marginTop} - ${searchElement.clientHeight}px - 80px)` :
                    `calc(100vh - ${style.marginTop} - 80px`;
            }
        }, .5);
    }

    searchCollapse() {
        this.isCollapsed = !this.isCollapsed;
        this.onResize();
    }

    clearForm() {
        this.pageSize = 30;
        this.pageNo = 1;
        this.uniqueTransId = null;
        this.remarks = null;
        this.fromDate = null;
        this.toDate = null;
        this.status = 2;
    }

    getVoidRequests() {

        const obj = {
            uniqueTransId: this.uniqueTransId,
            remarks: this.remarks,
            isComplete: this.status,
            dateFrom: this.fromDate,
            dateTo: this.toDate,
            pageSize: this.pageSize,
            currentPageNumber: this.pageNo
        }

        this.commonService.postData(environment.getTicketReissueRequestList, obj).subscribe(
            (res: any) => {
                if (res.isSuccess === true) {
                    this.requestList = res.data.data;
                    this.totalRecords = res.data.totalRecords;
                    this.pageNo = res.data.currentPageNumber;
                    this.pageSize = res.data.pageSize
                } else {
                    this.requestList = [];
                }
            }, () => {
                this.notifyService.showError('Something Went Wrong', 'Error');
            })
    }

    openTicket(data) {
        window.open('/reports/search-result/' + data.bookingId, '_blank');
    }

    pageChangeEvent(pageNo: number) {
        this.pageNo = pageNo;
        this.getVoidRequests();
    }
}