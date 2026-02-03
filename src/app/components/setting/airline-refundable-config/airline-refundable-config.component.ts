import { CommonService } from 'src/app/shared/service/common.service';
import { NotificationService } from 'src/app/shared/service/notification.service';
import { environment } from 'src/environments/environment';
import { NgbModal } from "@ng-bootstrap/ng-bootstrap";
import { Component, HostListener, OnInit } from "@angular/core";
import { AirlineRefundableConfigHistory } from './airline-refundable-config-history/airline-refundable-config-history.component';

@Component({
    selector: 'app-airline-refundable-config',
    templateUrl: 'airline-refundable-config.component.html',
    styleUrls: ['airline-refundable-config.component.scss']
})
export class AirlinePartialPaymentConfig implements OnInit {

    booleanList = [
        { id: true, activeName: 'Active', refundableName: 'Refundable', },
        { id: false, activeName: 'Inactive', refundableName: 'Non-Refundable' }
    ];

    airlines: any[] = [];
    allowedAirlines: any[] = [];
    selectedAirlineId: number;
    state: boolean = false;
    refundable: boolean = false;
    entryListActive: boolean = false;
    pageSize = 30;
    pageNo = 1;
    totalRecords = 0;
    currentlyActiveUpdateId: number = null;
    selectedAirlineIdForSearch = null;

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
            : `calc(100vh - ${style.marginTop} - 200px`;
        }
        }, 0.5);
    }

    constructor(
        public commonService: CommonService,
        private notifyService: NotificationService,
        private modalService: NgbModal
    ) {
    }

    ngOnInit(): void {
        this.GetAirlineDropdown();
        this.getList();
    }

    GetAirlineDropdown() {
        this.commonService.getData(environment.airlineListDropdown)
            .subscribe((res: any) => {
                this.airlines = res;
            }, () => {
                this.notifyService.showError('Something Went Wrong', 'Error');
            })
    }

    addToList(action: 'add' | 'edit') {
        if (this.selectedAirlineId !== null && this.selectedAirlineId !== undefined) {
            if (this.state !== null && this.state !== undefined) {
                if (this.refundable !== null && this.refundable !== undefined) {
                    this.commonService.getData((action === 'add' ? environment.addRefundableAirlineConfig : environment.updateRefundableAirlineConfig)
                        + '?airlineId=' + this.selectedAirlineId + '&refundable=' + this.refundable + '&state=' + this.state)
                        .subscribe((res: any) => {
                            if (res.isSuccess === true) {
                                this.notifyService.showSuccess(res.message, 'Success');
                                this.getList();
                                this.CancelEntry();
                            } else {
                                this.notifyService.showError(res.message, 'Fail');
                            }
                        }, () => {
                            this.notifyService.showError('Something Went Wrong', 'Error');
                            this.CancelEntry();

                        })
                } else {
                    this.notifyService.showError('Please Select Refundable', 'Invalid Data')
                }
            } else {
                this.notifyService.showError('Please Select State', 'Invalid Data')
            }
        }
    }

    getList(pageNo = 1) {
        this.commonService.getData(environment.getAllRefundableAirlineConfig + `?pageSize=${this.pageSize}&pageNo=${pageNo}` + '&airlineId=' + (this.selectedAirlineIdForSearch??0))
            .subscribe((res: any) => {
                if (res.isSuccess === true) {
                    this.allowedAirlines = res.data.data;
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

    CancelEntry() {
        this.hideUpdate();
    }

    pageChangeEvent(pageNo: number) {
        this.getList(pageNo);
    }

    openHistory(id) {
        const modalRef = this.modalService.open(AirlineRefundableConfigHistory, {
            size: 'xl',
            backdrop: 'static',
            scrollable: true
        });
        modalRef.componentInstance.airlines = this.airlines;
        modalRef.componentInstance.airlineId = id;

        modalRef.result.then(() => {
        });
    }

    showUpdate(data) {
        this.currentlyActiveUpdateId = data.id;
        this.refundable = data.refundable;
        this.state = data.refundableActive;
        this.selectedAirlineId = data.id;
    }

    hideUpdate() {
        this.currentlyActiveUpdateId = null;
        this.selectedAirlineId = null;
        this.entryListActive = false;
        this.state = false;
        this.refundable = false;
    }
}
