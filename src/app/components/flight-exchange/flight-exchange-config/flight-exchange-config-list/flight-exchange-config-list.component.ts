import { Component, HostListener, OnInit } from '@angular/core';
import { FormBuilder, FormGroup } from '@angular/forms';
import { Router } from '@angular/router';
import { CommonService } from 'src/app/shared/service/common.service';
import { NotificationService } from 'src/app/shared/service/notification.service';
import { environment } from 'src/environments/environment';
import { ClientSettings } from 'src/settings/clientSettings';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { FlightExchangeRulesEntryComponent } from '../flight-exchange-config-entry/flight-exchange-config-entry.component';
import { ConfirmationService } from 'src/app/shared/service/confirmation.service';
import { FlightExchangeConfigListHistoryComponent } from './flight-exchange-config-list-history/flight-exchange-config-list-history.component';

@Component({
    selector: 'app-flight-exchange-config-list',
    templateUrl: 'flight-exchange-config-list.component.html',
    styleUrls: ['flight-exchange-config-list.component.scss']
})

export class FlightExchangeRulesComponent implements OnInit {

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
    supplierList = [];
    countryList = [];
    airlineList = [];
    agentList = [];
    dataList = [];
    pageNo = 1;
    pageSize = 30;
    totalRecords: number;
    isCollapsed = false;
    statusList = [
        //{ name: 'All',  id: null },
        { name: 'Active', id: true },
        { name: 'Inactive', id: false },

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
            supplierId: [null],
            airlineCode: [null],
            status: [null],
            agentId: [null],
            pageSize: [this.pageSize],
            pageNo: [this.pageNo]
        });
    }

    ngOnInit(): void {
        this.getMenuPermissionList();
        this.pageSizeList = this.commonService.GetItemPerPage();
        this.onResize();
        this.getSupplierList();
        this.getCountryList();
        this.getAirlineList();
        this.getAgentList();
    }

    getSupplierList() {
        this.commonService.getData(environment.apiDrpodownList).subscribe(
            (res: any) => {
                this.supplierList = res;
            }, () => {
                this.notificationService.showError('Something went wrong retrieving supplier list', 'Error');
            });
    }

    clearForm() {
        this.searchForm.reset();
        this.searchForm.controls.pageSize.setValue(30);
        this.searchForm.controls.pageNo.setValue(1);
    }

    search() {
        this.searchForm.controls.pageNo.setValue(1);
        this.getData();
    }

    getCountryList() {
        this.commonService.getData(environment.countryDrpodownList).subscribe(
            (res: any) => {
                this.countryList = res;
                this.getData();
            }
        );
    }

    getAirlineList() {
        this.commonService.getData(environment.airlineListDropdown)
            .subscribe((res: any) => {
                this.airlineList = res;
            });
    }

    getAgentList() {
        this.commonService.getData(environment.agentinfoDrpodownList)
            .subscribe((res: any) => {
                this.agentList = res;
            });
    }

    getData() {
        this.dataList = [];
        let url = environment.flightExchangeRuleList +
            `?supplierId=${this.searchForm.controls.supplierId?.value ?? 0}` +
            `&airlineCode=${this.searchForm.controls.airlineCode?.value ?? '0'}` +
            `&agentId=${this.searchForm.controls.agentId?.value ?? 0}` +
            `&pageNo=${this.searchForm.controls.pageNo?.value ?? 1}` +
            `&pageSize=${this.searchForm.controls.pageSize?.value ?? 30}`;

        if (this.searchForm.controls.status?.value != null) {
            url += `&status=${this.searchForm.controls.status?.value}`;
        }
        this.commonService.getData(url)
            .subscribe((res: any) => {
                if (res.isSuccess === true) {
                    console.log(res);
                    this.dataList = res.data.data;
                    this.totalRecords = res.data.totalRecords;
                    this.pageNo = res.data.currentPageNumber;
                    this.pageSize = res.data.pageSize;

                    this.dataList.forEach((element: any) => {
                        element.originCountryToShow = element.originCountryCode;
                        element.destinationCountryToShow = element.destinationCountryCode;
                        element.originToShow = element.origin.join(',');
                        element.destinationToShow = element.destination.join(',');
                        console.log(element.originToShow);
                    });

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

    OpenEntry(rowData) {
        const modalRef = this.modalService.open(FlightExchangeRulesEntryComponent, {
            size: 'xl',
            backdrop: 'static',
            scrollable: true
        });
        modalRef.componentInstance.countryList = this.countryList;
        modalRef.componentInstance.supplierList = this.supplierList;
        modalRef.componentInstance.rowData = rowData;
        modalRef.componentInstance.agentList = this.agentList;
        modalRef.result.then((result) => {
            if (result === true) {
                this.search();
            }
        });
    }

    toggle(isActive, id) {
        this.confirmationService.confirm('md', 'Confirmation', `You are about to make this rule ${isActive === true ? 'inactive' : 'active'}. Do you want to proceed?`,
            'Proceed', 'Cancel', isActive === true ? 'red' : 'green')
            .then((confirmed) => {
                if (confirmed === true) {
                    this.commonService.getData(environment.flightExchangeRuleToggle + `?id=${id}&status=${isActive}`)
                        .subscribe((res: any) => {
                            if (res.isSuccess === true) {
                                this.notificationService.showSuccess(res.message, 'Success');
                                this.getData();
                            } else {
                                this.notificationService.showError(res.message, 'Fail');
                            }
                        }, () => {
                            this.notificationService.showError('Something went wrong', 'Error');
                        });
                }
            })
    }

    Delete(id: number) {
        this.confirmationService.confirm('md', 'Confirmation', `You are about to DELETE this rule'. Press DELETE to proceed?`,
            'Delete', 'Cancel', 'red')
            .then((confirmed) => {
                if (confirmed === true) {
                    this.commonService.getData(environment.flightExchangeRulesDelete + `?id=${id}`)
                        .subscribe((res: any) => {
                            if (res.isSuccess === true) {
                                this.notificationService.showSuccess(res.message, 'Success');
                                this.getData();
                            } else {
                                this.notificationService.showError(res.message, 'Fail');
                            }
                        }, () => {
                            this.notificationService.showError('Something went wrong', 'Error');
                        });
                }
            })
    }

    OpenHistory(id) {
        const modalRef = this.modalService.open(FlightExchangeConfigListHistoryComponent, {
            size: 'xl',
            backdrop: 'static',
            scrollable: true
        });
        modalRef.componentInstance.id = id;
        modalRef.result.then(() => { });
    }
}

