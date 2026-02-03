import { Component, Input, OnInit } from '@angular/core';
import { DomSanitizer } from '@angular/platform-browser';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
import { CommonService } from 'src/app/shared/service/common.service';
import { NotificationService } from 'src/app/shared/service/notification.service';
import { environment } from 'src/environments/environment';
import { ClientSettings } from 'src/settings/clientSettings';


@Component({
    selector: 'app-b2b-file-upload-history',
    templateUrl: 'b2b-file-upload-history.component.html',
    styleUrls: ['b2b-file-upload-history.component.scss']
})
export class B2BFileUploadHistoryComponent implements OnInit {
    @Input() fileType: string;
    @Input() data: any;

    list: any;
    uploadedFileLocalUrl: string = environment.baseUrl + 'wwwroot/Uploads/B2B/Registration/';
    clientInfo: any;
    client: ClientSettings = new ClientSettings();

    constructor(
        public commonService: CommonService,
        private notifyService: NotificationService,
        private sanitizer: DomSanitizer,
        private activeModal: NgbActiveModal,
    ) {
    }

    ngOnInit(): void {
        this.clientInfo = this.client.getClientInfo();
        this.getHistory();
    }

    getHistory() {
        this.commonService.getData(environment.fileUploadForB2BUserHistory + `?fileType=${this.fileType}&agentId=${this.data.id}`)
            .subscribe((res: any) => {
                if (res.isSuccess) {
                    this.list = res.data;
                    this.list?.forEach((element: any) => {
                        element.fileLink = (element?.isFileS3 === true ? this.clientInfo?.s3URL : (this.uploadedFileLocalUrl + `${this.fileType}/`)) + element?.fileName;
                        element.isImage = this.checkURL(element.fileName);
                        element.isPdf = this.checkURLForPdf(element.fileName);
                        if (this.checkURLForPdf(element.fileName) === true) {
                            element.fileLink = this.sanitizer.bypassSecurityTrustResourceUrl(element.fileLink);
                        }
                    });
                } else {
                    this.notifyService.showError(res.message, "Fail");
                }
            }, () => {
                this.notifyService.showError("Data Not Found.", "Error");
            });
    }

    checkURL(url) {
        return url.toLowerCase().match(/\.(jpeg|jpg|gif|png)$/) != null;
    }

    checkURLForPdf(url) {
        return url.toLowerCase().match(/\.(pdf)$/) != null;
    }

    public decline() {
        this.activeModal.close(false);
    }
}
