import { Component, Input, OnInit } from "@angular/core";
import { NgbActiveModal } from "@ng-bootstrap/ng-bootstrap";
import { CommonService } from "src/app/shared/service/common.service";
import { NotificationService } from "src/app/shared/service/notification.service";
import { environment } from "src/environments/environment";

@Component({
    selector: 'app-topicCreate',
    templateUrl: 'topicCreate.component.html',
    styleUrls: ['topicCreate.component.scss']
})

export class TopicCreateComponent implements OnInit {

    public categoryListByLanguage: any = [];
    updateTopicLanguage: string;
    updateTopicCode: string;
    updateTopicName: string;
    updateCategoryId: number;

    @Input() title: string;
    @Input() btnOkText: string;
    @Input() btnCancelText: string;

    public languages = {
        'En': 'En',
        'Bn': 'Bn',
    };

    constructor(
        private activeModal: NgbActiveModal,
        private notifyService: NotificationService,
        private commonService: CommonService
    ) {
    }

    ngOnInit(): void {
    }

    public decline() {
        this.activeModal.close(false);
    }

    onSubmit() {
        if (this.updateTopicName != undefined || this.updateTopicName != null || this.updateTopicName != '') {
            this.updateTopicName = this.updateTopicName.toString().trim();
        }
        else
            return this.notifyService.showError('Code field is Required', 'Error');

        const inputTopicLanguage = this.commonService.detectLanguage(this.updateTopicName);
        if (inputTopicLanguage !== this.updateTopicLanguage)
            return this.notifyService.showError('Topic Description & selected Language is different!', 'Fail');

        const obj = {
            topicName: this.updateTopicName,
            categoryId: this.updateCategoryId,
            language: this.updateTopicLanguage,
        };

        this.commonService.postData(environment.addTopicB2BCustomization, obj).subscribe((res: any) => {
            if (res.isSuccess === true) {
                this.notifyService.showSuccess(res.message, 'Success');
                this.activeModal.close(true);
            }
            else {
                this.notifyService.showError(res.message, 'Fail');
            }
            this.decline();
        }, () => {
            this.notifyService.showError('Something Went Wrong', 'Error');
        })
    }

    getCategoryListByLanguage() {
        this.commonService.getData(environment.getCategoryListByLanguage + '/' + this.updateTopicLanguage).subscribe((res: any) => {
            if (res.isSuccess === true) {
                this.categoryListByLanguage = res.data;
            } else {
                this.notifyService.showError(res.message, 'Fail');
            }
        }, () => {
            this.notifyService.showError('Something Went Wrong', 'Error');
        })
        this.updateCategoryId = null;
    }
}