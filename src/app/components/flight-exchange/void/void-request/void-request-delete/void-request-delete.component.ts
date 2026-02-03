import { Component, Input, OnInit } from '@angular/core';
import { CommonService } from 'src/app/shared/service/common.service';
import { NotificationService } from 'src/app/shared/service/notification.service';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
import { environment } from 'src/environments/environment';

@Component({
    selector: 'app-void-request-delete',
    templateUrl: 'void-request-delete.component.html'
})

export class VoidRequestDeleteComponent implements OnInit {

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
        this.commonService.getData(environment.flightExchangeVoidRequestReject + `?groupId=${this.groupId}&remarks=${encodeURIComponent(this.remarks)}`)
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

