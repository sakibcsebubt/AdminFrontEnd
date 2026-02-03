import { environment } from './../../../../../environments/environment';
import { Component, Input, OnInit } from "@angular/core";
import { NgbActiveModal } from "@ng-bootstrap/ng-bootstrap";
import { CommonService } from "src/app/shared/service/common.service";
import { NotificationService } from "src/app/shared/service/notification.service";

@Component({
    selector: 'app-shift-agents',
    templateUrl: './shift-agents.component.html',
    styleUrls: ['./shift-agents.component.scss']
})

export class ShiftAgentsToAnotherManagerComponent implements OnInit {
    @Input() manager;

    newAccountManagerId: number;
    previousAccountManagerId: number;
    accountManagerList: any[] = [];
    public showingFor: string;
    constructor(
        public commonService: CommonService,
        private notifyService: NotificationService,
        private activeModal: NgbActiveModal) {
    }

    ngOnInit(): void {
        this.showingFor = this.manager.name;
        this.getAccountManagers();
        this.previousAccountManagerId = this.manager.id;
        console.log('Previous: ', this.previousAccountManagerId);
    }

    decline() {
        this.activeModal.close(false);
        this.previousAccountManagerId = null;
        this.newAccountManagerId = null;
    }

    submit() {
        const obj = {
            previousAccountManagerId: this.previousAccountManagerId,
            newAccountManagerId: this.newAccountManagerId
        }

        if(this.newAccountManagerId === undefined || this.newAccountManagerId === null || this.newAccountManagerId < 0)
            this.notifyService.showError('Please Select a Account Manager', 'Error');
        if(this.previousAccountManagerId === undefined || this.previousAccountManagerId === null || this.previousAccountManagerId < 0)
            this.notifyService.showError('Invalid Account Manager', 'Error');

        this.commonService.postData(environment.shiftAgentsToAnotherManager, obj).subscribe((res: any) => {
            if (res.isSuccess === true) {
                this.notifyService.showSuccess(res.message, 'Success');
                this.decline();
            } else {
                this.notifyService.showError(res.message, 'Failed');
            }
        }, () => {
            this.notifyService.showError('Something Went Wrong', 'Error');
        })
    }

    getAccountManagers() {
        this.commonService.getData(environment.accountmanagerDrpodownList)
            .subscribe((res: any) => {
                this.accountManagerList = res;
            })
    }
}