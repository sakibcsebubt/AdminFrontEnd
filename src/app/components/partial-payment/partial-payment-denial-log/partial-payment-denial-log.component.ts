import { HttpEventType } from "@angular/common/http";
import { Component, HostListener, OnInit } from "@angular/core";
import { NgbModal } from "@ng-bootstrap/ng-bootstrap";
import { CommonService } from "src/app/shared/service/common.service";
import { NotificationService } from "src/app/shared/service/notification.service";
import { environment } from "src/environments/environment";

@Component({
    selector: 'app-partial-payment-denial-log',
    templateUrl: 'partial-payment-denial-log.component.html',
    styleUrls: ['partial-payment-denial-log.component.scss']
})

export class PartialPaymentDenialLogComponent implements OnInit {
    isCollapsed = false;
    pageNoToSend = 1;
    status = null;
    
    bookingId: string = null;
    pnr: string = null;
    fromDate = null;
    toDate = null;
    
    exportTypeList = [];
    pageSize = 30;
    pageNo = 1;
    totalRecords = 0;
    allowedLogs: any[] = [];

    constructor(
        private commonService: CommonService,
        private modalService: NgbModal,
        private notifyService: NotificationService,
    ) {
    }
    ngOnInit(): void {
        this.pageNo = 1;
        this.getDenialLogs();
    }

    clear() {
        this.pageSize = 30;
        this.pageNo = 1;
        this.bookingId = null;
        this.pnr = null;
        this.fromDate = null;
        this.toDate = null;
    }
    searchCollapse() {
        this.isCollapsed = !this.isCollapsed;
        this.onResize();
    }

    @HostListener('window:resize', ['$event'])
    onResize() {
      setTimeout(() => {
        const style = window.getComputedStyle(
          document.getElementById('main-page-body')
        );
        const searchElement = document.getElementById('search');
        const targetDiv = document.getElementById('auto-height');
        if (targetDiv) {
          targetDiv.style.maxHeight = searchElement
            ? `calc(100vh - ${style.marginTop} - ${searchElement.clientHeight}px - 110px)`
            : `calc(100vh - ${style.marginTop} - 300px`;
        }
      }, 0.5);
    }

    getDenialLogs() { 
        const obj = {
            pageSize: this.pageSize,
            currentPageNumber: this.pageNo,
            bookingId: this.bookingId,
            pnr: this.pnr,
            dateFrom: this.fromDate,
            dateTo: this.toDate
        }

        // Client-side validation for PNR and BookingID
        if (this.pnr && this.pnr.length > 20) {
            this.notifyService.showError('PNR cannot be longer than 20 characters.', 'Error');
            return;
        }
        if (this.bookingId && this.bookingId.length > 50) {
            this.notifyService.showError('Booking ID cannot be longer than 50 characters.', 'Error');
            return;
        }

        this.commonService.postData(environment.getPartialPaymentDenialLogs, obj)
            .subscribe((res: any) => {
                if (res.isSuccess === true) {
                    this.allowedLogs = res.data.data;
                    this.totalRecords = res.data.totalRecords;
                    this.pageNo = res.data.currentPageNumber;
                    this.pageSize = res.data.pageSize
                } else {
                    this.allowedLogs = [];
                }
            }, () => {
                this.notifyService.showError('Something Went Wrong', 'Error');
            })
    }

    pageChangeEvent(pageNo: number) {
        this.pageNo = pageNo;
        this.getDenialLogs();
    }

    openTicket(data) {
        window.open('/reports/search-result/' + data.bookingId, '_blank');
    }
}