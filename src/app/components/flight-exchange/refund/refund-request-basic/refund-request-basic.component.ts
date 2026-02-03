import { Component, Input, OnInit } from '@angular/core';
import { CommonService } from 'src/app/shared/service/common.service';
import { NotificationService } from 'src/app/shared/service/notification.service';
import { NgbActiveModal, NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { environment } from 'src/environments/environment';
import { RefundQuotationViewComponent } from '../refund-quatation/refund-quotation-view/refund-quotation-view.component';
@Component({
    selector: 'app-refund-request-basic',
    templateUrl: 'refund-request-basic.component.html',
    styleUrls: ['refund-request-basic.component.scss']
})

export class RefundRequestBasicDataComponent implements OnInit {

    @Input() uniqueTransID: string;

    refundData: any;
    passengerName:any;
    ticketNumber:any;
    rule: any;
    basicData: any;

    constructor(
        public commonService: CommonService,
        public notificationService: NotificationService,
        private activeModal: NgbActiveModal,
        private modalService: NgbModal
    ) {
    }

    ngOnInit(): void {
        this.getRefundData();
    }

    getRefundData() {
        this.refundData = [];
        this.rule = null;
        this.commonService.getData(environment.flightExchangeGetBasicDataForRefundRequest + `?uniqueTransId=${this.uniqueTransID}`)
            .subscribe((res: any) => {
                if (res.isSuccess) {
                    this.basicData = res.data.data.basicInfo;
                    this.refundData = res.data.data.refundRequestBasicData;
                    this.rule = res.data.rule;
                } else {
                    this.notificationService.showError(res.message, 'Fail');
                }
            }, () => {
                this.notificationService.showError('Something went wrong', 'Error');
            });
    }

    openQuotationView(groupId, editCount) {
        const modalRef = this.modalService.open(RefundQuotationViewComponent, {
            size: 'xl',
            backdrop: 'static',
            scrollable: true
        });
        modalRef.componentInstance.groupId = groupId;
        modalRef.componentInstance.editCount = editCount;
    }

    public decline() {
        this.activeModal.close(false);
    }
    getRuleID(content,Id,name,ticketNumber){
        this.passengerName=name;
        this.ticketNumber=ticketNumber
        this.commonService.getData(environment.flightExchangeRuleById + `?Id=${Id}`)
        .subscribe((res: any) => {
            if (res.isSuccess) {
                this.rule = res.data;
            } else {
                this.notificationService.showError(res.message, 'Fail');
            }
        }, () => {
            this.notificationService.showError('Something went wrong', 'Error');
        });
        this.manageModal(content);

    }

    manageModal(content) {
        this.modalService.open(content, { size: 'xl', ariaLabelledBy: 'modal-basic-title' }).result.then(() => {
        }, () => {
        });
      }
      close(model){
        model.close(false);
      }

      getRefundFee(type: 'adt' | 'child' | 'inf'): string {
        const sector = this.basicData?.sector;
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
        return this.basicData?.sector || '';
      }
}

