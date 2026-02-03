import { Component, HostListener, OnInit } from '@angular/core';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { CommonService } from 'src/app/shared/service/common.service';
import { NotificationService } from 'src/app/shared/service/notification.service';
import { environment } from 'src/environments/environment';
import { ClientSettings } from "../../../../settings/clientSettings";
import { ConfirmationService } from "../../../shared/service/confirmation.service";
import { FlightWiseMarkupDiscountInsertComponent } from '../flight-wise-markup-discount-insert/flight-wise-markup-discount-insert.component';
import { FlightWiseMarkupDiscountHistoryComponent } from './flight-wise-markup-discount-history/flight-wise-markup-discount-history.component';

@Component({
    selector: 'app-flight-wise-markup-discount-list',
    templateUrl: 'flight-wise-markup-discount-list.component.html',
    styleUrls: ['flight-wise-markup-discount-list.component.scss']
})
export class FlightWiseMarkupDiscountListComponent implements OnInit {
    clientInfo: any;
    client: ClientSettings = new ClientSettings();

    pageNo = 1;
    pageNoToSend = 1;
    pageSize = 30;
    totalRecords: number;
    isCollapsed = false;

    airlineCode = null;
    public airlineList = [];
    list = [];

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

    constructor(
        private modalService: NgbModal,
        private commonService: CommonService,
        private notifyService: NotificationService,
        private confirmationService: ConfirmationService,
    ) {
        this.clientInfo = this.client.getClientInfo();
        this.getAirlineList();
        this.getList();
    }

    ngOnInit(): void {
        this.onResize();
    }

    searchCollapse() {
        this.isCollapsed = !this.isCollapsed;
        this.onResize();
    }

    getAirlineList() {
        this.commonService.getData(environment.airlineListDropdown).subscribe(
            (res: any) => {
                this.airlineList = res;
            },
        );
    }

    clear() {
        this.airlineCode = null;
        this.pageNoToSend = 1;
    }

    getList() {
        let url = environment.flightNumberWiseMarkupComissionConfigList + '?pageNo=' + this.pageNoToSend + '&pageSize=' + this.pageSize;
        if (this.airlineCode !== null) {
            url += '&airlineCodes=' + this.airlineCode
        }
        this.commonService.getData(url)
            .subscribe((res: any) => {
                if (res.isSuccess === true) {
                    this.list = res.data.data;
                    this.totalRecords = res.data.totalRecords;
                    this.pageNo = res.data.currentPageNumber;
                    this.pageSize = res.data.pageSize;
                    this.list.forEach((element: any) => {
                        element.airlineCodesToShow = element.airlineCodes.replace(/,/g, ' | ');
                        element.flightNumbersToShow = element.flightNumbers.replace(/,/g, ' | ');
                    });
                } else {
                    this.notifyService.showError(res.message, 'Fail');
                }
            }, () => {
                this.notifyService.showError('Something Went Wrong', 'Fail');
                this.list = [];
            })
    }

    openInsert() {
        const modalRef = this.modalService.open(FlightWiseMarkupDiscountInsertComponent, { size: 'xl', backdrop: 'static', scrollable: true });
        modalRef.componentInstance.title = 'Add Flight Wise Discount';
        modalRef.componentInstance.btnOkText = 'Save';
        modalRef.componentInstance.btnCancelText = 'Cancel';
        modalRef.componentInstance.airlineList = this.airlineList;

        modalRef.result.then(result => {
            if (result === true) {
                this.getList();
            }
        });
    }

    pageChangeEvent(pageNo: number) {
        this.pageNoToSend = pageNo;
        this.getList();
    }

    openHistory(id) {
        const modalRef = this.modalService.open(FlightWiseMarkupDiscountHistoryComponent, {
            size: 'xl',
            backdrop: 'static',
            scrollable: true
        });
        modalRef.componentInstance.configId = id;
        modalRef.result.then(() => {
        });
    }

    openEdit(data) {
        const modalRef = this.modalService.open(FlightWiseMarkupDiscountInsertComponent, { size: 'xl', backdrop: 'static', scrollable: true });
        modalRef.componentInstance.title = 'Edit Flight Wise Discount';
        modalRef.componentInstance.btnOkText = 'Save';
        modalRef.componentInstance.btnCancelText = 'Cancel';
        modalRef.componentInstance.airlineList = this.airlineList;
        modalRef.componentInstance.data = data;

        modalRef.result.then(result => {
            if (result === true) {
                this.getList();
            }
        });
    }

    deleteData(id) {
        this.confirmationService.confirm('lg', 'Confirm To Delete', 'You Are About To Delete Flight Wise Markup Discount', 'Confirm', 'Cancel', 'red').then((confirmed) => {
            if (confirmed) {
                this.commonService.getData(environment.deketeFlightNumberWiseMarkupComissionConfig + '?id=' + id).subscribe(
                    (res: any) => {
                        if (res.isSuccess) {
                            this.notifyService.showSuccess(res.message, 'Success!');
                            this.getList();
                        } else {
                            this.notifyService.showError(res.message, 'Failed');
                        }
                    }, () => {
                        this.notifyService.showWarning('Something Went Wrong', 'Error');
                    });
            }
        });
    }
}
