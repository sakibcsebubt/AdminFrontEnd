import { Component, Input, OnInit } from '@angular/core';
import { CommonService } from 'src/app/shared/service/common.service';
import { NotificationService } from 'src/app/shared/service/notification.service';
import { NgbActiveModal, NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { environment } from 'src/environments/environment';
import { VoidQuotationViewComponent } from '../void-quatation/void-quotation-view/void-quotation-view.component';
@Component({
    selector: 'app-void-request-basic',
    templateUrl: 'void-request-basic.component.html',
    styleUrls: ['void-request-basic.component.scss']
})

export class VoidRequestBasicDataComponent implements OnInit {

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
        this.getVoidData();
    }

    getVoidData() {
        this.refundData = [];
        this.rule = null;
        this.commonService.getData(environment.flightExchangeGetBasicDataForVoidRequest + `?uniqueTransId=${this.uniqueTransID}`)
            .subscribe((res: any) => {
                if (res.isSuccess) {
                   // console.log("dekhbo na",res);
                    this.basicData = res.data.data.basicInfo;
                    console.log(this.basicData);
                    this.refundData = res.data.data.voidRequestBasicData;
                    this.rule = res.data.rule;
                    // this.refundData.forEach(element => {
                    //     this.agentRemarks = element.agentRemarks;
                    //     this.adminRemarks = element.adminRemarks;
                    // });
                } else {
                    this.notificationService.showError(res.message, 'Fail');
                }
            }, () => {
                this.notificationService.showError('Something went wrong', 'Error');
            });
    }

     openQuotationView(groupId, editCount) {
       const modalRef = this.modalService.open(VoidQuotationViewComponent, {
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
                 console.log("dekhbo na",res);
                // this.basicData = res.data.data.basicInfo;
                // console.log(this.basicData);
                // this.refundData = res.data.data.refundRequestBasicData;
                this.rule = res.data;
                // this.refundData.forEach(element => {
                //     this.agentRemarks = element.agentRemarks;
                //     this.adminRemarks = element.adminRemarks;
                // });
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

    getVoidFee(type: 'adt' | 'child' | 'inf'): string {
        const sector = this.basicData?.sector;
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
        return this.basicData?.sector || '';
    }
}

