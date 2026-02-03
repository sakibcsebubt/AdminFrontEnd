import { Component, Input, OnInit } from '@angular/core';
import { CommonService } from 'src/app/shared/service/common.service';
import { NotificationService } from 'src/app/shared/service/notification.service';
import { NgbActiveModal, NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { environment } from 'src/environments/environment';
import { ConfirmationService } from 'src/app/shared/service/confirmation.service';
import { RefundQuotationEntryComponent } from '../quotation-entry/quotation-entry.component';
import { RefundQuotationDeleteComponent } from '../quotation-delete/quotation-delete.component';
import { AutoManualLogListComponent } from 'src/app/components/refund-auto-manual-log/auto-manual-log/auto-manual-log-list.component';
@Component({
    selector: 'app-refund-quotation-view',
    templateUrl: 'refund-quotation-view.component.html',
    styleUrls: ['refund-quotation-view.component.scss']
})

export class RefundQuotationViewComponent implements OnInit {

    @Input() groupId: string;
    @Input() editCount: string;

    refundData: any;
    rule: any;
    summery: any;
    editCountDropdown: any = [];
    selectedEditCount: any;
    expireTime: Date;
    expireMessage: string = '';
    basicInfo: any;
    legInfo:any;
    isLegRefundExist:boolean = false;

    constructor(
        public commonService: CommonService,
        public notificationService: NotificationService,
        private activeModal: NgbActiveModal,
        private confirmationService: ConfirmationService,
        private modalService: NgbModal,
    ) {
    }

    ngOnInit(): void {
        this.getQuotationData();
    }

    get showLegTable(): boolean {
        this.isLegRefundExist =  this.legInfo?.some(leg => leg.isLegRefundRequested) || false;
        return this.isLegRefundExist;
    }

    getQuotationData() {
        this.refundData = [];
        this.rule = null;
        this.summery = null;
        this.basicInfo = null;
        this.commonService.getData(environment.flightExchangeGetDataForQuotationView + `?groupId=${this.groupId}&editCount=${this.editCount}`)
            .subscribe((res: any) => {
                if (res.isSuccess) {
                    this.refundData = res?.data?.quotationDetails?.quotations;
                    this.summery = res?.data?.quotationDetails?.summery;
                    this.rule = res.data.rule;
                    this.basicInfo = res?.data?.quotationDetails?.basicInfo;
                    this.legInfo = res?.data?.quotationDetails?.legInfo;
                    this.generateEditCountDropdown();
                } else {
                    this.notificationService.showError(res.message, 'Fail');
                }
            }, () => {
                this.notificationService.showError('Something went wrong', 'Error');
            });
    }

    calculateExpireTime(): string {
        if (this.summery?.acceptedByAgent === null && this.summery?.expiresInMs !== null) {
            if (this.expireTime === undefined)
                this.expireTime = new Date(new Date().getTime() + this.summery.expiresInMs);
            let timeDifference = this.expireTime.getTime() - (new Date()).getTime();

            if (timeDifference < 0)
                return 'Expired'
            else {
                let remainingDays = Math.floor(timeDifference / (1000 * 60 * 60 * 24));
                let remainingHours = Math.floor((timeDifference % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
                let remainingMinutes = Math.floor((timeDifference % (1000 * 60 * 60)) / (1000 * 60));
                let remainingSeconds = Math.floor((timeDifference % (1000 * 60)) / 1000);

                let paddedHours = remainingHours.toString().padStart(2, '0');
                let paddedMinutes = remainingMinutes.toString().padStart(2, '0');
                let paddedSeconds = remainingSeconds.toString().padStart(2, '0');

                return `| Expires In: ${remainingDays}:${paddedHours}:${paddedMinutes}:${paddedSeconds}`;
            }
        }
        else {
            return '';
        }
    }

    generateEditCountDropdown() {
        console.log(this.selectedEditCount);
        if ((this.selectedEditCount === undefined || this.selectedEditCount === null) && this.summery !== null) {
            this.editCountDropdown = [];
            this.selectedEditCount = this.summery.editCount;
            console.log(this.selectedEditCount);
            for (let i = 0; i <= this.summery.editCount; i++) {
                this.editCountDropdown.push({
                    editCount: i,
                    name: i === 0 ? 'Original' : i === this.summery.editCount ? 'Current' : `Edit ${i}`
                });
            }
        }
    }

    editCountChange() {
        this.editCount = this.selectedEditCount;
        this.getQuotationData();
    }

    makeRefund() {
        this.confirmationService.confirm('lg', 'Confirmation', `You are about to mark this quotation as 'REFUNDED'. Press 'YES I AM' to proceed`,
            'YES I AM', 'Cancel', 'red')
            .then((confirmed) => {
                if (confirmed === true) {
                    this.commonService.getData(environment.flightExchangeMakeQuotationRefunded + `?groupId=${this.groupId}`)
                        .subscribe((res: any) => {
                            if (res.isSuccess === true) {
                                this.notificationService.showSuccess(res.message, 'Success');
                                this.getQuotationData();
                            } else {
                                this.notificationService.showError(res.message, 'Fail');
                            }
                        }, () => {
                            this.notificationService.showError('Something went wrong', 'Error');
                        })
                }
            })
    }

    adjustPayment() {
        this.confirmationService.confirm('lg', 'Confirmation', `You are about to refund the 'Quoted Amount' to the agent's account. Click 'Adjust' to proceed.`,
            'ADJUST', 'Cancel', 'red')
            .then((confirmed) => {
                if (confirmed === true) {
                    const dataToSend = {
                        groupId: this.groupId,
                        ticketCount: this.refundData.length,
                        refundAmount: this.summery.totalRefundable,
                        totalAirlineCharge: this.summery.totalAirlineFee,
                        totalServiceCharge: this.summery.totalServiceCharge,
                    }
                    this.commonService.postData(environment.flightExchangeAdjustQuotationRefund, dataToSend)
                        .subscribe((res: any) => {
                            if (res.isSuccess === true) {
                                this.notificationService.showSuccess(res.message, 'Success');
                                this.getQuotationData();
                            } else {
                                this.notificationService.showError(res.message, 'Fail');
                            }
                        }, () => {
                            this.notificationService.showError('Something went wrong', 'Error');
                        })
                }
            })
    }

    public decline() {
        this.activeModal.close(false);
    }

    edit() {
        const modalRef = this.modalService.open(RefundQuotationEntryComponent, {
            size: 'xl',
            backdrop: 'static',
            scrollable: true
        });
        modalRef.componentInstance.groupId = this.groupId;
        modalRef.componentInstance.editCount = this.editCount;
        modalRef.result.then((result) => {
            if (result === true) {
                this.activeModal.close(true);
            }
        });
    }

    getLogByGroupId() {
        console.log(this.groupId, 'groupId1');
        const modalRef = this.modalService.open(AutoManualLogListComponent, {
            size: 'xl',
            scrollable: true
        });
        modalRef.componentInstance.groupId = this.groupId;
        modalRef.result.then(() => { });
    }

    Delete() {
        const modalRef = this.modalService.open(RefundQuotationDeleteComponent, {
            size: 'xl',
            backdrop: 'static',
            scrollable: true
        });
        modalRef.componentInstance.groupId = this.groupId;
        modalRef.result.then((result) => {
            if (result === true) {
                this.activeModal.close(true);
            }
        });
    }

    getRefundFee(type: 'adt' | 'child' | 'inf'): string {
        const sector = this.basicInfo?.sector;
        const isInternational = sector === 'International';

        switch (type) {
            case 'adt':
                return isInternational
                    ? this.rule?.adtRefundFeeInternational
                    : this.rule?.adtRefundFee;
            case 'child':
                return isInternational
                    ? this.rule?.childRefundFeeInternational
                    : this.rule?.childRefundFee;
            case 'inf':
                return isInternational
                    ? this.rule?.infRefundFeeInternational
                    : this.rule?.infRefundFee;
            default:
                return '';
        }
    }

    getRefundFeeType(): string {
        return this.rule?.refundFlat ? '(Flat)' : '(%)';
    }

    getSector(): string {
        return this.basicInfo?.sector || '';
    }
}

