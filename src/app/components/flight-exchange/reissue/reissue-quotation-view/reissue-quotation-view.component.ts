import { Component, Input, OnInit } from '@angular/core';
import { NgbActiveModal, NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { CommonService } from 'src/app/shared/service/common.service';
import { ConfirmationService } from 'src/app/shared/service/confirmation.service';
import { NotificationService } from 'src/app/shared/service/notification.service';
import { environment } from 'src/environments/environment';
import { ReissueQuotationDeleteComponent } from '../reissue-quotation-delete/reissue-quotation-delete.component';
import { ReissueQuotationEntryComponent } from '../reissue-quotation-entry/reissue-quotation-entry.component';
import { ReissueOldTicketViewComponent } from '../reissue-old-ticket-view/reissue-old-ticket-view.component';
import { ActivatedRoute } from '@angular/router';

@Component({
    selector: 'app-reissue-quotation-view',
    templateUrl: 'reissue-quotation-view.component.html',
    styleUrls: ['reissue-quotation-view.component.scss']
})
export class ReissueQuotationViewComponent implements OnInit {

    @Input() reissueRequestId: string;
    @Input() editCount: string;

    reissueData: any;
    segmentInfoData: any;
    rule: any;
    summery: any;
    editCountDropdown: any = [];
    selectedEditCount: any;
    expireTime: Date;
    expireMessage: string = '';
    basicInfo: any;

    hasAdultPax: boolean = false;
    hasChildPax: boolean = false;
    hasInfantPax: boolean = false;
    isEdit: boolean = false;
    
    urlStatus = '';
    uniqueTransID = '';
    isOldTicketView: boolean = false;  
    responseData: any;

    constructor(   
        private route: ActivatedRoute,
        public commonService: CommonService,
        public notificationService: NotificationService,
        private activeModal: NgbActiveModal,
        private confirmationService: ConfirmationService,
        private modalService: NgbModal,
    ) {
    }

    ngOnInit(): void {
        this.getQuotationData();
        console.log('isAcceptedByAgent:', this.summery?.isAcceptedByAgent);
    }

    getQuotationData() {
        this.reissueData = [];
        this.segmentInfoData = [];
        this.rule = null;
        this.summery = null;
        this.commonService.getData(environment.flightExchangeGetDataForReissueQuotationView + `?reissueRequestId=${this.reissueRequestId}&editCount=${this.editCount}`)
            .subscribe((res: any) => {
                if (res.isSuccess) {
                    this.reissueData = res?.data?.quotationDetails?.quotations;
                    this.basicInfo = res?.data?.quotationDetails?.basicInfo;
                    this.segmentInfoData = res?.data?.quotationDetails?.segmentInformation;
                    this.summery = res?.data?.quotationDetails?.summery;
                    this.summery.isEdit = res?.data?.quotationDetails?.summery.status === "Quoted" ? true : res?.data?.quotationDetails?.summery.status === "Quotation Expired" ? true : false;
                    this.summery.isAcceptedByAgent = res?.data?.quotationDetails?.summery.status === "Accepted By Agent" ? true : res?.data?.quotationDetails?.summery.status === "Rejected by Agent" ? false : null;
                    console.log('isAcceptedByAgent:', this.summery?.isAcceptedByAgent);
                    this.rule = res.data.rule;
                    this.generateEditCountDropdown();

                    this.hasAdultPax = this.reissueData.some(pax => pax.passengerType === 'ADT')
                    this.hasChildPax = this.reissueData.some(pax => pax.passengerType === 'CHD' || pax.passengerType === "CNN")
                    this.hasInfantPax = this.reissueData.some(pax => pax.passengerType === 'INF' || pax.passengerType === "INS")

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
                    this.commonService.getData(environment.flightExchangeMakeQuotationRefunded + `?reissueRequestId=${this.reissueRequestId}`)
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
        this.confirmationService.confirm('lg', 'Confirmation', `You are about to reissue the 'Quoted Amount' to the agent's account. Click 'Adjust' to proceed.`,
            'ADJUST', 'Cancel', 'red')
            .then((confirmed) => {
                if (confirmed === true) {
                    const dataToSend = {
                        reissueRequestId: this.reissueRequestId,
                        ticketCount: this.reissueData.length,
                        reissueAmount: this.summery.totalRefundable,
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
        const modalRef = this.modalService.open(ReissueQuotationEntryComponent, {
            size: 'xl',
            backdrop: 'static',
            scrollable: true
        });
        modalRef.componentInstance.reissueRequestId = this.reissueRequestId;
        modalRef.componentInstance.editCount = this.editCount;
        modalRef.result.then((result) => {
            if (result === true) {
                this.activeModal.close(true);
            }
        });
    }
    
    Delete() {
        const modalRef = this.modalService.open(ReissueQuotationDeleteComponent, {
            size: 'xl',
            backdrop: 'static',
            scrollable: true
        });
        modalRef.componentInstance.reissueRequestId = this.reissueRequestId;
        modalRef.result.then((result) => {
            if (result === true) {
                this.activeModal.close(true);
            }
        });
    }

    OpenOldTicket() {
    this.uniqueTransID = this.summery?.uniqueTransId;
    this.urlStatus = this.route.snapshot.paramMap.get('urlStatus');
    const statusToSend =
      this.urlStatus === 'Issued' ? 'Confirmed' :
        this.urlStatus === 'Cancel' ? 'Cancelled' :
          this.urlStatus;
          if(this.isOldTicketView == false){
            this.isOldTicketView = true;
            this.commonService.getData(environment.airTicketingDetails + '/' + this.uniqueTransID + '/' + statusToSend )
            .subscribe((res: any) => {
              if (res.ticketInfo !== undefined) {
                
                this.responseData = res;

                  const modalRef = this.modalService.open(ReissueOldTicketViewComponent, {
                      size: 'xl',
                      backdrop: 'static',
                      scrollable: true
                    });
                    modalRef.componentInstance.title = 'Old Ticket View';
                    modalRef.componentInstance.ticketInfo = res.ticketInfo;
                    modalRef.componentInstance.pnrInfo = res.pnrInfo;
                    modalRef.componentInstance.passengerInfo = res.passengerInfo;
                    modalRef.componentInstance.segments = res.segments;
                    modalRef.componentInstance.fareBreakdown = res.fareBreakdown;
                    modalRef.componentInstance.penalty = res.penalty;
                  //   modalRef.componentInstance.extraServices = res.extraServices;
                  //   modalRef.componentInstance.partialPaymentInfo = res.partialPaymentInfo;
                  //   modalRef.componentInstance.serviceCharge = res.serviceCharge;
                  //   modalRef.componentInstance.reissueHistoryDropdown = res.reissueHistoryDropdown;
                  
                  //   modalRef.result.then(() => {
                  //   });
      
              } else {
                this.notificationService.showError(res.error !== undefined && res.error !== null && res.error !== '' ? res.error
                  : 'No ticket found with ' + this.uniqueTransID, 'Please Try again!');
              }
            },
              () => {
                this.notificationService.showError('No ticket found with ' + this.uniqueTransID, 'Please Try again!');
              });

          }else{
            if (this.responseData !== undefined) {
                const modalRef = this.modalService.open(ReissueOldTicketViewComponent, {
                    size: 'xl',
                    backdrop: 'static',
                    scrollable: true
                  });
                  modalRef.componentInstance.title = 'Old Ticket View';
                  modalRef.componentInstance.ticketInfo = this.responseData.ticketInfo;
                  modalRef.componentInstance.pnrInfo = this.responseData.pnrInfo;
                  modalRef.componentInstance.passengerInfo = this.responseData.passengerInfo;
                  modalRef.componentInstance.segments = this.responseData.segments;
                  modalRef.componentInstance.fareBreakdown = this.responseData.fareBreakdown;
                  modalRef.componentInstance.penalty = this.responseData.penalty;
            } else {
                this.notificationService.showError('No ticket found with ' + this.uniqueTransID, 'Please Try again!');
              }
          }

      }

      getReissueFee(type: 'adt' | 'child' | 'inf'): string {
        const sector = this.basicInfo?.sector;
        const isInternational = sector === 'International';

        switch (type) {
            case 'adt':
                return isInternational
                    ? this.rule?.adtReissueFeeInternational
                    : this.rule?.adtReissueFee;
            case 'child':
                return isInternational
                    ? this.rule?.childReissueFeeInternational
                    : this.rule?.childReissueFee;
            case 'inf':
                return isInternational
                    ? this.rule?.infReissueFeeInternational
                    : this.rule?.infReissueFee;
            default:
                return '';
        }
    }

    getReissueFeeType(): string {
        return this.rule?.refundFlat ? '(Flat)' : '(%)';
    }

    getSector(): string {
        return this.basicInfo?.sector || '';
    }
}

