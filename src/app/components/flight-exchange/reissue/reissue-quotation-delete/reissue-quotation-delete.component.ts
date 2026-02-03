import { Component, Input, OnInit } from '@angular/core';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
import { CommonService } from 'src/app/shared/service/common.service';
import { NotificationService } from 'src/app/shared/service/notification.service';
import { environment } from 'src/environments/environment';

@Component({
    selector: 'app-reissue-quotation-delete',
    templateUrl: 'reissue-quotation-delete.component.html'
})

export class ReissueQuotationDeleteComponent implements OnInit {

    @Input() reissueRequestId: string;
    remarks: string = '';

    constructor(
        public commonService: CommonService,
        public notificationService: NotificationService,
        private activeModal: NgbActiveModal,
    ) {
    }

    ngOnInit(): void {
    }

    Delete() {
        this.commonService.getData(environment.flightExchangeRejectReissueQuotation + `?reissueRequestId=${this.reissueRequestId}&remarks=${encodeURIComponent(this.remarks)}`)
            .subscribe((res: any) => {
                if (res.isSuccess === true) {
                    this.notificationService.showSuccess(res.message, 'Success');
                    this.activeModal.close(true);
                } else {
                    this.notificationService.showError(res.message, 'Fail');
                }
            }, () => {
                this.notificationService.showError('Something went wrong', 'Error');
            })
    }

    public decline() {
        this.activeModal.close(false);
    }
}

