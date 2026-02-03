import { Component, Input, OnInit } from '@angular/core';
import { CommonService } from 'src/app/shared/service/common.service';
import { NotificationService } from 'src/app/shared/service/notification.service';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
import { environment } from 'src/environments/environment';

@Component({
    selector: 'app-refund-request-delete',
    templateUrl: 'refund-request-delete.component.html'
})

export class RefundRequestDeleteComponent implements OnInit {

    @Input() groupId: string;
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
        this.commonService.getData(environment.flightExchangeRefundRequestReject + `?groupId=${this.groupId}&remarks=${encodeURIComponent(this.remarks)}`)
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

