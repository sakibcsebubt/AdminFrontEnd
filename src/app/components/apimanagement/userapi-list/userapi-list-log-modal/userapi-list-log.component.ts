import { Component, Input, OnInit } from "@angular/core";
import { NgbActiveModal } from "@ng-bootstrap/ng-bootstrap";
import { CommonService } from "src/app/shared/service/common.service";
import { environment } from "src/environments/environment";

@Component({
    selector: 'app-userapi-list-log',
    templateUrl: 'userapi-list-log.component.html',
    styleUrls: ['userapi-list-log.component.scss'],
})

export class UserApiListLogComponent implements OnInit {
    @Input() data;
    pageNo: number = 1;
    pageSize: number = 30;
    supplierLogs: any[] = [];
    totalRecords: number = 0;
    apiUserId: any;

    constructor(private activeModal: NgbActiveModal,
        public commonService: CommonService) { }

    ngOnInit(): void {
        this.apiUserId = this.data.id;
        this.getSupplierInfoLogs();
        console.log('Data', this.data);
    }

    public close() {
        this.activeModal.close(false);
    }

    pageChangeEvent(pageNo: number) {
        this.getSupplierInfoLogs(pageNo);
    }

    getSupplierInfoLogs(pageNo: number = 1) {
        this.commonService.getData(environment.supplierStatusLogHistory + '/' + this.apiUserId + '/' + pageNo + '/' + this.pageSize).subscribe(
            (response: any) => {
                this.supplierLogs = response.data;
                this.totalRecords = response.totalRecords;
            },
            (error) => {
                this.supplierLogs = null;
            }
        );
    }
}