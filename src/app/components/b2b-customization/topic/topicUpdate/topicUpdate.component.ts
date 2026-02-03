import { Component, Input, OnInit } from "@angular/core";
import { NgbActiveModal } from "@ng-bootstrap/ng-bootstrap";
import { CommonService } from "src/app/shared/service/common.service";
import { NotificationService } from "src/app/shared/service/notification.service";
import { environment } from "src/environments/environment";

@Component({
    selector: 'app-topicUpdate',
    templateUrl: 'topicUpdate.component.html',
    styleUrls: ['topicUpdate.component.scss']
})

export class TopicUpdateComponent implements OnInit {
    @Input() title: string;
    @Input() btnOkText: string;
    @Input() btnCancelText: string;
    @Input() data: any;

    public categoryListByLanguage: any = [];
    public updateTopicLanguage: string;
    public updateTopicName: string;
    public updateCategoryId: number;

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
        this.updateTopicLanguage = this.data.language;
        this.updateTopicName = this.data.topicName;
        this.updateCategoryId = this.data.categoryId;

        this.getCategoryListByLanguage();
    }

    public decline() {
        this.activeModal.close(false);
    }

    onSubmit(data) {
        if (data.id == null || data.id == undefined) {
            return this.notifyService.showError('Something Went Wrong', 'Error');
        }

        if (this.updateTopicName != undefined || this.updateTopicName != null || this.updateTopicName != '') {
            this.updateTopicName = this.updateTopicName.toString().trim();
        }
        else
            return this.notifyService.showError('Topic Name field is Required', 'Error');

        const inputTopicLanguage = this.commonService.detectLanguage(this.updateTopicName);
        if (inputTopicLanguage !== this.updateTopicLanguage)
            return this.notifyService.showError('Topic Description & selected Language is different!', 'Fail');

        const obj = {
            id: data.id,
            topicName: this.updateTopicName,
            categoryId: this.updateCategoryId,
            language: this.updateTopicLanguage,
            isActive: this.data.isActive
        };

        this.commonService.postData(environment.updateTopicB2BCustomization, obj).subscribe((res: any) => {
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
        this.commonService.getData(environment.getCategoryListByLanguage + '/' + this.updateTopicLanguage)
            .subscribe((res: any) => {
                if (res.isSuccess === true) {
                    this.categoryListByLanguage = res.data;
                    console.log('Category List', this.categoryListByLanguage);
                    console.log('Language', this.updateTopicLanguage);
                } else {
                    this.notifyService.showError(res.message, 'Fail');
                }
            }, () => {
                this.notifyService.showError('Something Went Wrong', 'Error');
            })
    }
}
