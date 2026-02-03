import { Component, HostListener, OnDestroy, OnInit } from '@angular/core';
import { FormBuilder, FormGroup } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { CommonService } from 'src/app/shared/service/common.service';
import { NotificationService } from 'src/app/shared/service/notification.service';
import { environment } from 'src/environments/environment';
import { ClientSettings } from 'src/settings/clientSettings';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { ConfirmationService } from 'src/app/shared/service/confirmation.service';
import { RefundQuotationViewComponent } from '../refund-quotation-view/refund-quotation-view.component';
import { Subscription } from 'rxjs';
import { RefundRequestListHistoryComponent } from '../../refund-request/refund-request-list-history/refund-request-list-history.component';
import { DatePipe } from '@angular/common';

@Component({
    selector: 'app-refund-quotation-list',
    templateUrl: 'quotation-list.component.html',
    styleUrls: ['quotation-list.component.scss']
})

export class RefundQuotationListComponent implements OnInit, OnDestroy {
    paramsSubscription: Subscription;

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
    dataList = [];
    pageNo = 1;
    pageSize = 30;
    totalRecords: number;
    isCollapsed = false;
    urlStatus: any;
    status: string;
    statusList = [
        { name: 'Quoted', id: 'Quoted' },
        { name: 'Expired', id: 'Expired' },
        { name: 'Rejected By Admin', id: 'Admin_Rejected' },
        { name: 'Rejected By Agent', id: 'Agent_Rejected' },
    ];
    SearchDateOn = 'Quotation';
    stateText = '';
    oldPnr: string = 'oldPnr';

    constructor(
        private datePipe: DatePipe,
        private formBuilder: FormBuilder,
        private router: Router,
        public commonService: CommonService,
        public notificationService: NotificationService,
        private modalService: NgbModal,
        private confirmationService: ConfirmationService,
        private route: ActivatedRoute
    ) {
        this.clientInfo = this.client.getClientInfo();
        this.createForm();
        this.paramsSubscription = this.route.params.subscribe(() => {
            this.clearForm();
            this.urlStatus = this.route.snapshot.params.status;
            this.searchForm.controls.status.setValue('Quoted');
            this.SearchDateOn = this.urlStatus === 'Quoted' ? 'Quotation' :
                this.urlStatus === 'Refunded' ? 'Refund' : 'Payment Adjustment';

            if (this.urlStatus === 'Quoted') {
                this.status = this.searchForm.controls.status.value ?? '';
            } else {
                this.status = this.urlStatus;
                this.SetDate(0);
            }
            this.getData();
        });
    }

    createForm() {
        this.searchForm = this.formBuilder.group({
            dateFrom: [null],
            dateTo: [null],
            agentId: [null],
            pageSize: [this.pageSize],
            pageNo: [this.pageNo],
            status: [null],
            uniqueTransId: [null],
            pnr: [null],
            oldSupplierPnr: [null]
        });
    }

    ngOnInit(): void {
        this.getMenuPermissionList();
        this.pageSizeList = this.commonService.GetItemPerPage();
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
        this.searchForm.controls.status.setValue('Quoted');
    }

    search() {
        this.searchForm.controls.pageNo.setValue(1);
        this.getData();
    }

    getData() {
        if (this.urlStatus === 'Quoted') {
            this.status = this.searchForm.controls.status.value ?? '';
        } 
        this.dataList = [];
        const dataToSend = {
            dateFrom: this.searchForm.controls.dateFrom.value,
            dateTo: this.searchForm.controls.dateTo.value,
            agentId: this.searchForm.controls.agentId.value ?? 0,
            pageSize: this.searchForm.controls.pageSize.value ?? 30,
            pageNo: this.searchForm.controls.pageNo.value ?? 1,
            status: this.status,
            uniqueTransId: this.searchForm.controls.uniqueTransId.value ?? '',
            pnr: this.searchForm.controls.pnr.value ?? '',
            oldSupplierPnr: this.searchForm.controls.oldSupplierPnr.value ?? '',
        }
        this.commonService.postData(environment.flightExchangeGetAllQuotation, dataToSend)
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

        this.stateText = this.getCorrectStatus(this.status);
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

    openTicket(uniqueTransId) {
        window.open('/reports/search-result/' + uniqueTransId, '_blank');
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

    openQuotationView(groupId, editCount) {
        const modalRef = this.modalService.open(RefundQuotationViewComponent, {
            size: 'xl',
            backdrop: 'static',
            scrollable: true
        });
        modalRef.componentInstance.groupId = groupId;
        modalRef.componentInstance.editCount = editCount;
        modalRef.result.then((result) => {
            if (result === true) {
                this.search();
            }
        });
    }

    ngOnDestroy() {
        this.paramsSubscription.unsubscribe();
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

    getCorrectStatus(status: string): string {
        switch (status) {
            case 'Requested':
                return 'Requested';
            case 'Agent_Rejected':
                return 'Rejected by Agent';
            case 'Agent_Accepted':
                return 'Accepted by Agent';
            case 'Admin_Rejected':
                return 'Rejected by Admin';
            case 'Expired':
                return 'Expired';
            case 'Adjusted':
                return 'Completed';
            default:
                return status;
        }
    }

    SetDate(day) {
        this.searchForm.patchValue({
            dateFrom: this.datePipe.transform(new Date().setDate(new Date().getDate() - Number(day)), 'yyyy-MM-dd'),
            dateTo: this.datePipe.transform(new Date(), 'yyyy-MM-dd'),
            pageNo: 1
        });
        this.getData();
    }

}

