import { Component, HostListener, OnInit } from '@angular/core';
import { FormBuilder, FormGroup } from '@angular/forms';
import { Router } from '@angular/router';
import { CommonService } from 'src/app/shared/service/common.service';
import { NotificationService } from 'src/app/shared/service/notification.service';
import { environment } from 'src/environments/environment';
import { ClientSettings } from 'src/settings/clientSettings';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { ConfirmationService } from 'src/app/shared/service/confirmation.service';
import { RefundQuotationEntryComponent } from '../refund-quatation/quotation-entry/quotation-entry.component';
import {RefundRequestDeleteComponent} from './refund-request-delete/refund-request-delete.component';
import {RefundRequestListHistoryComponent} from './refund-request-list-history/refund-request-list-history.component';

@Component({
    selector: 'app-refund-request-list',
    templateUrl: 'refund-request-list.component.html',
    styleUrls: ['refund-request-list.component.scss']
})

export class RefundRequestListComponent implements OnInit {

    @HostListener('window:resize', ['$event'])
    onResize() {
        setTimeout(() => {
            const style = window.getComputedStyle(document.getElementById('main-page-body'));
            const searchElement = document.getElementById('search');
            const targetDiv = document.getElementById('auto-height');
            if (targetDiv) {
                targetDiv.style.maxHeight = searchElement ? `calc(100vh - ${style.marginTop} - ${searchElement.clientHeight}px - 30px)` :
                    `calc(100vh - ${style.marginTop} - 60px`;
            }
        }, .5);
    }

    client: ClientSettings = new ClientSettings();
    clientInfo: any;
    searchForm: FormGroup;
    pageSizeList = [];
    actionPermission_list = [];
    agentList = [];
    countryList = [];
    airlineList = [];
    dataList = [];
    pageNo = 1;
    pageSize = 30;
    totalRecords: number;
    isCollapsed = false;
    statusList = [
        //{ name: 'All',  id: null },
        { name: 'Requested', id: 'Requested' },
        { name: 'Rejected', id: 'Rejected' }
    ];

   

    constructor(
        private formBuilder: FormBuilder,
        private router: Router,
        public commonService: CommonService,
        public notificationService: NotificationService,
        private modalService: NgbModal,
        private confirmationService: ConfirmationService,
    ) {
        this.clientInfo = this.client.getClientInfo();
        this.createForm();
    }

    createForm() {
        this.searchForm = this.formBuilder.group({
            dateFrom: [null],
            dateTo: [null],
            agentId: [null],
            pageSize: [this.pageSize],
            pageNo: [this.pageNo],
            uniqueTransId: [null],
            pnr: [null],
            status: [null],
        });
    }

    ngOnInit(): void {
        this.getMenuPermissionList();
        this.pageSizeList = this.commonService.GetItemPerPage();
        this.searchForm.controls.status.setValue('Requested');
        this.onResize();
        this.getAgentList();
        this.getData();
    }

    getAgentList() {
        this.commonService.getData(environment.agentinfoDrpodownList).subscribe(
            (res: any) => {
                this.agentList = res;
            }, () => {
                this.notificationService.showError('Something went wrong retrieving supplier list', 'Error');
            });
    }

    clearForm() {
        this.searchForm.reset();
        this.searchForm.controls.pageSize.setValue(30);
        this.searchForm.controls.pageNo.setValue(1);
        this.searchForm.controls.status.setValue('Requested');
    }

    search() {
        this.searchForm.controls.pageNo.setValue(1);
        this.getData();
    }

    getData() {
        this.dataList = [];
        const dataToSend = {
            dateFrom: this.searchForm.controls.dateFrom.value,
            dateTo: this.searchForm.controls.dateTo.value,
            agentId: this.searchForm.controls.agentId.value ?? 0,
            uniqueTransId: this.searchForm.controls.uniqueTransId.value ?? '',
            pnr: this.searchForm.controls.pnr.value ?? '',
            pageSize: this.searchForm.controls.pageSize.value ?? 30,
            pageNo: this.searchForm.controls.pageNo.value ?? 1,
            status: this.searchForm.controls.status.value ?? 'Requested',
        }
        this.commonService.postData(environment.flightExchangeRefundRequestList, dataToSend)
            .subscribe((res: any) => {
                if (res.isSuccess === true) {
                    console.log(res);
                    this.dataList = res.data.data;
                    this.totalRecords = res.data.totalRecords;
                    this.pageNo = res.data.currentPageNumber;
                    this.pageSize = res.data.pageSize;
                } else {
                    this.notificationService.showError(res.message, 'Fail');
                }
            }, () => {
                this.notificationService.showError('Something went wrong retrieving data', 'Error');
            });
    }

    pageChangeEvent(pageNo: number) {
        this.searchForm.patchValue({
            pageNo
        });
        this.getData();
    }

    searchCollapse() {
        this.isCollapsed = !this.isCollapsed;
        this.onResize();
    }

    getMenuPermissionList() {
        this.commonService.GetRoleWiseActionsPermission(this.router.url).subscribe(
            (res: any) => {
                this.actionPermission_list = res;
            },
            (error) => {
                console.log(error);
                this.actionPermission_list = [];
            }
        );
    }

    fileDownloadExcel = (fileType) => {
        const obj = {
            supplierId: this.searchForm.controls.supplierId?.value ?? 0,
            fromDate: this.searchForm.controls.fromDate?.value,
            toDate: this.searchForm.controls.toDate?.value
        };
        let url = environment.ticketFailReportExcel + `?type=${fileType}&supplierId=${obj.supplierId}&fromDate=${obj.fromDate}&toDate=${obj.toDate}`
        this.commonService.nativeDownload(url)
    }

    Reject(data) {
        this.confirmationService.confirm('md', 'Confirmation', `You are about to REJECT this request'. Press REJECT to proceed?`,
            'REJECT', 'Cancel', 'red')
            .then((confirmed) => {
                if (confirmed === true) {
                    this.commonService.getData(environment.flightExchangeRefundRequestReject + `?groupId=${data.groupId}`)
                        .subscribe((res: any) => {
                            if (res.isSuccess === true) {
                                this.notificationService.showSuccess(res.message, 'Success');
                                this.getData();
                            } else {
                                this.notificationService.showError(res.message, 'Fail');
                            }
                        }, () => {
                            this.notificationService.showError('Something went wrong', 'Error');
                        })
                }
            })
    }
    Delete(data) {
        const modalRef = this.modalService.open(RefundRequestDeleteComponent, {
            size: 'xl',
            backdrop: 'static',
            scrollable: true
        });
        modalRef.componentInstance.groupId = data.groupId;
        modalRef.result.then((result) => {
            if (result === true) {
                this.getData();
            }
        });
    }

    GenerateQuotation(data) {
        const modalRef = this.modalService.open(RefundQuotationEntryComponent, {
            size: 'xl',
            backdrop: 'static',
            scrollable: true
        });
        modalRef.componentInstance.groupId = data.groupId;
        modalRef.componentInstance.editCount = 0;
        modalRef.result.then((result) => {
            if (result === true) {
                this.search();
            }
        });
    }

    OpenHistory(id) {
        const modalRef = this.modalService.open(RefundRequestListHistoryComponent, {
            size: 'xl',
            backdrop: 'static',
            scrollable: true
        });
        modalRef.componentInstance.ticketId = id;
        modalRef.result.then(() => { });
    }

    openTicket(uniqueTransId) {
        window.open('/reports/search-result/' + uniqueTransId, '_blank');
    }
}

