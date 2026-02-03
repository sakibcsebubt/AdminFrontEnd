import { Component, Input, OnInit } from '@angular/core';
import { CommonService } from 'src/app/shared/service/common.service';
import { NotificationService } from 'src/app/shared/service/notification.service';
import { NgbActiveModal, NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { environment } from 'src/environments/environment';
import { ConfirmationService } from 'src/app/shared/service/confirmation.service';
import { VoidQuotationEntryComponent } from '../quotation-entry/quotation-entry.component';
import { VoidQuotationDeleteComponent } from '../quotation-delete/quotation-delete.component';
import { VoidAutoManualLogListComponent } from 'src/app/components/void-auto-manual-log/auto-manual-log/void-auto-manual-log-list.component';
@Component({
    selector: 'app-void-quotation-view',
    templateUrl: 'void-quotation-view.component.html',
    styleUrls: ['void-quotation-view.component.scss']
})

export class VoidQuotationViewComponent implements OnInit {

    @Input() groupId: string;
    @Input() editCount: string;

    refundData: any;
    basicInfo: any;
    rule: any;
    summery: any;
    editCountDropdown: any = [];
    selectedEditCount: any;
    expireTime: Date;
    expireMessage: string = ''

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

    getLogByGroupId() {
        console.log(this.groupId)
        const modalRef = this.modalService.open(VoidAutoManualLogListComponent, {
            size: 'xl',
            scrollable: true
        });
        modalRef.componentInstance.groupId = this.groupId;
        modalRef.result.then((result) => {
            if (result === true) {
                this.activeModal.close(true);
            }
        });
    }

    getQuotationData() {
        this.refundData = [];
        this.rule = null;
        this.summery = null;
        this.commonService.getData(environment.flightExchangeVoidGetDataForQuotationView + `?groupId=${this.groupId}&editCount=${this.editCount}`)
            .subscribe((res: any) => {
                if (res.isSuccess) {
                    this.basicInfo = res?.data?.quotationDetails?.basicInfo;
                    this.refundData = res?.data?.quotationDetails?.quotations;
                    this.summery = res?.data?.quotationDetails?.summery;
                    this.rule = res.data.rule;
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

    makeVoid() {
        this.confirmationService.confirm('lg', 'Confirmation', `You are about to mark this quotation as 'VOIDED'. Press 'YES I AM' to proceed`,
            'YES I AM', 'Cancel', 'red')
            .then((confirmed) => {
                if (confirmed === true) {
                    this.commonService.getData(environment.flightExchangeMakeQuotationVoided + `?groupId=${this.groupId}&editCount=${this.editCount}`)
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
        this.confirmationService.confirm('lg', 'Confirmation', `You are about to void the 'Quoted Amount' to the agent's account. Click 'Adjust' to proceed.`,
            'ADJUST', 'Cancel', 'red')
            .then((confirmed) => {
                if (confirmed === true) {
                    // debugger
                    const dataToSend = {
                        groupId: this.groupId,
                        ticketCount: this.refundData.length,
                        voidAmount: this.summery.totalVoidable,
                        totalAirlineCharge: this.summery.totalAirlineFee,
                        totalServiceCharge: this.summery.totalServiceCharge,
                    }
                    this.commonService.postData(environment.flightExchangeAdjustQuotationVoid, dataToSend)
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
        const modalRef = this.modalService.open(VoidQuotationEntryComponent, {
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
    
    Delete() {
        const modalRef = this.modalService.open(VoidQuotationDeleteComponent, {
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

    getVoidFee(type: 'adt' | 'child' | 'inf'): string {
        const sector = this.basicInfo?.sector;
        const isInternational = sector === 'International';
    
        switch (type) {
          case 'adt':
            return isInternational 
              ? this.rule?.adtVoidFeeInternational 
              : this.rule?.adtVoidFee;
          case 'child':
            return isInternational 
              ? this.rule?.childVoidFeeInternational 
              : this.rule?.childVoidFee;
          case 'inf':
            return isInternational 
              ? this.rule?.infVoidFeeInternational 
              : this.rule?.infVoidFee;
          default:
            return '';
        }
    }

    getVoidFeeType(): string {
        return this.rule?.voidFlat ? '(Flat)' : '(%)';
    }
    
    getSector(): string {
        return this.basicInfo?.sector || '';
    }
}

