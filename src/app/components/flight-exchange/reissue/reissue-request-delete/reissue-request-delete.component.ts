import { Component, Input, OnInit } from '@angular/core';
import { CommonService } from 'src/app/shared/service/common.service';
import { NotificationService } from 'src/app/shared/service/notification.service';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
import { environment } from 'src/environments/environment';

@Component({
    selector: 'app-reissue-request-delete',
    templateUrl: 'reissue-request-delete.component.html',
    styleUrls: [ 'reissue-request-delete.component.scss' ]
    
})

export class ReissueRequestDeleteComponent implements OnInit {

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
        this.commonService.getData(environment.flightExchangeReissueRequestReject + `?reissueRequestId=${this.reissueRequestId}&remarks=${encodeURIComponent(this.remarks)}`)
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

