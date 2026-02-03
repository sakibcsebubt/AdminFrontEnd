import { Component, Input, OnDestroy, OnInit } from '@angular/core';
import { CommonService } from 'src/app/shared/service/common.service';
import { NotificationService } from 'src/app/shared/service/notification.service';
import { NgbActiveModal, NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { environment } from 'src/environments/environment';
import { ConfirmationService } from 'src/app/shared/service/confirmation.service';
import { interval, Subscription } from 'rxjs';

@Component({
    selector: 'app-agent-balance-mismatch-log',
    templateUrl: 'agent-balance-mismatch-log.component.html',
    styleUrls: ['agent-balance-mismatch-log.component.scss']
})

export class AgentBalanceMismatchLogComponent implements OnInit {

    @Input() agentId: any;
    // @Input() agentName: string;
    // @Input() agentCode: string;
    // @Input() agentCreatedDate: Date;
    mismatchTransation=[];
    pageSize=30;
    pageNo=1;
    totalRecords=12;
    agentName: string = '';
    agentCode: string = '';

    

    constructor(
        public commonService: CommonService,
        public notificationService: NotificationService,
        private activeModal: NgbActiveModal,
        private confirmationService: ConfirmationService,
        private modalService: NgbModal,
    ) {
    }

    ngOnInit(): void {
        this.getMismatch();
    }

    getMismatch() {
       let peram={
        AgentId: this.agentId

       }
        this.commonService.postData(environment.agentWiseLadgerBalanceLog,peram)
            .subscribe((res: any) => {
                console.log("tomai ami chinte chai",res)
                if (res.item1) {
                    this.mismatchTransation = res?.item3?.data;
                    this.agentName = res?.item3?.data[0]?.agentName || ''; // Adjust property path based on API response
                    this.agentCode = res?.item3?.data[0]?.agentCode || '';
                    console.log("Agent Name:", this.agentName);
                    console.log("Agent Code:", this.agentCode);
                    console.log("tomai ami chinte chai2", res.Item3)
                    this.totalRecords=res?.item3?.totalRecords;
                } else {
                    this.notificationService.showError(res.message, 'Fail');
                }
            }, () => {
                this.notificationService.showError('Something went wrong', 'Error');
            });
    }

    // calculateExpireTime(): string {
    //     if (this.summery?.acceptedByAgent === null && this.summery?.expiresInMs !== null) {
    //         if (this.expireTime === undefined)
    //             this.expireTime = new Date(new Date().getTime() + this.summery.expiresInMs);
    //         let timeDifference = this.expireTime.getTime() - (new Date()).getTime();

    //         if (timeDifference < 0)
    //             return 'Expired'
    //         else {
    //             let remainingDays = Math.floor(timeDifference / (1000 * 60 * 60 * 24));
    //             let remainingHours = Math.floor((timeDifference % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
    //             let remainingMinutes = Math.floor((timeDifference % (1000 * 60 * 60)) / (1000 * 60));
    //             let remainingSeconds = Math.floor((timeDifference % (1000 * 60)) / 1000);

    //             let paddedHours = remainingHours.toString().padStart(2, '0');
    //             let paddedMinutes = remainingMinutes.toString().padStart(2, '0');
    //             let paddedSeconds = remainingSeconds.toString().padStart(2, '0');

    //             return `| Expires In: ${remainingDays}:${paddedHours}:${paddedMinutes}:${paddedSeconds}`;
    //         }
    //     }
    //     else {
    //         return '';
    //     }
    // }

    // generateEditCountDropdown() {
    //     console.log(this.selectedEditCount);
    //     if ((this.selectedEditCount === undefined || this.selectedEditCount === null) && this.summery !== null) {
    //         this.editCountDropdown = [];
    //         this.selectedEditCount = this.summery.editCount;
    //         console.log(this.selectedEditCount);
    //         for (let i = 0; i <= this.summery.editCount; i++) {
    //             this.editCountDropdown.push({
    //                 editCount: i,
    //                 name: i === 0 ? 'Original' : i === this.summery.editCount ? 'Current' : `Edit ${i}`
    //             });
    //         }
    //     }
    // }

    // editCountChange() {
    //     this.editCount = this.selectedEditCount;
    //     this.getQuotationData();
    // }

    // makeRefund() {
    //     this.confirmationService.confirm('lg', 'Confirmation', `You are about to mark this quotation as 'REFUNDED'. Press 'YES I AM' to proceed`,
    //         'YES I AM', 'Cancel', 'red')
    //         .then((confirmed) => {
    //             if (confirmed === true) {
    //                 this.commonService.getData(environment.flightExchangeMakeQuotationRefunded + `?groupId=${this.groupId}`)
    //                     .subscribe((res: any) => {
    //                         if (res.isSuccess === true) {
    //                             this.notificationService.showSuccess(res.message, 'Success');
    //                             this.getQuotationData();
    //                         } else {
    //                             this.notificationService.showError(res.message, 'Fail');
    //                         }
    //                     }, () => {
    //                         this.notificationService.showError('Something went wrong', 'Error');
    //                     })
    //             }
    //         })
    // }

    // adjustPayment() {
    //     this.confirmationService.confirm('lg', 'Confirmation', `You are about to refund the 'Quoted Amount' to the agent's account. Click 'Adjust' to proceed.`,
    //         'ADJUST', 'Cancel', 'red')
    //         .then((confirmed) => {
    //             if (confirmed === true) {
    //                 const dataToSend = {
    //                     groupId: this.groupId,
    //                     ticketCount: this.refundData.length,
    //                     refundAmount: this.summery.totalRefundable,
    //                     totalAirlineCharge: this.summery.totalAirlineFee,
    //                     totalServiceCharge: this.summery.totalServiceCharge,
    //                 }
    //                 this.commonService.postData(environment.flightExchangeAdjustQuotationRefund, dataToSend)
    //                     .subscribe((res: any) => {
    //                         if (res.isSuccess === true) {
    //                             this.notificationService.showSuccess(res.message, 'Success');
    //                             this.getQuotationData();
    //                         } else {
    //                             this.notificationService.showError(res.message, 'Fail');
    //                         }
    //                     }, () => {
    //                         this.notificationService.showError('Something went wrong', 'Error');
    //                     })
    //             }
    //         })
    // }

    public decline() {
        this.activeModal.close(false);
    }

    edit() {
        // const modalRef = this.modalService.open(RefundQuotationEntryComponent, {
        //     size: 'xl',
        //     backdrop: 'static',
        //     scrollable: true
        // });
        // modalRef.componentInstance.groupId = this.groupId;
        // modalRef.componentInstance.editCount = this.editCount;
        // modalRef.result.then((result) => {
        //     if (result === true) {
        //         this.activeModal.close(true);
        //     }
        // });
    }
    
    Delete() {
        // const modalRef = this.modalService.open(RefundQuotationDeleteComponent, {
        //     size: 'xl',
        //     backdrop: 'static',
        //     scrollable: true
        // });
        // modalRef.componentInstance.groupId = this.groupId;
        // modalRef.result.then((result) => {
        //     if (result === true) {
        //         this.activeModal.close(true);
        //     }
        // });
    }
}

