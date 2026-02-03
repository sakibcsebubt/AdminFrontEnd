import { DatePipe } from '@angular/common';
import { Component, HostListener, OnInit } from '@angular/core';
import { FormBuilder, FormGroup } from '@angular/forms';
import { Router } from '@angular/router';
import { CommonService } from 'src/app/shared/service/common.service';
import { DataValidationService } from 'src/app/shared/service/data-validation.service';
import { NotificationService } from 'src/app/shared/service/notification.service';
import { environment } from 'src/environments/environment';
import { ClientSettings } from 'src/settings/clientSettings';

@Component({
    selector: 'app-flight-exchange-reissue-report-list',
    templateUrl: 'reissue-report-list.component.html',
    styleUrls: [ 'reissue-report-list.component.scss' ]
})

export class FlightExchangeReissueReportComponent implements OnInit {

    @HostListener('window:resize', [ '$event' ])
    onResize() {
        setTimeout(() => {
            const style = window.getComputedStyle(document.getElementById('main-page-body'));
            const searchElement = document.getElementById('search');
            const targetDiv = document.getElementById('auto-height');
            if (targetDiv) {
                targetDiv.style.maxHeight = searchElement ? `calc(100vh - ${style.marginTop} - ${searchElement.clientHeight}px - 90px)` :
                    `calc(100vh - ${style.marginTop} - 90px`;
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
    oldFromDate = '';
    oldToDate = '';
    oldAgentId = null;
    oldPnr = '';
    oldBookingId = '';
    gTotalInfo: any;
    totalBasePrice: number = 0;
    totalTax: number = 0;
    totalAit: number = 0;
    totalDiscount: number = 0;
    totalAirlineFee: number = 0;
    totalServiceCharge: number = 0;
    totalReissueAmount: number = 0;
    totalGross: number = 0;
    totalNet: number = 0;
    totalTotal: number = 0;

    constructor(
        private datePipe: DatePipe,
        private formBuilder: FormBuilder,
        private router: Router,
        public commonService: CommonService,
        public notificationService: NotificationService,
        private dateValidation: DataValidationService
    ) {
        this.clientInfo = this.client.getClientInfo();
        this.createForm();
    }

    createForm() {
        this.searchForm = this.formBuilder.group({
            dateFrom: [ null ],
            dateTo: [ null ],
            agentId: [ null ],
            pageSize: [ this.pageSize ],
            pageNo: [ this.pageNo ],
            status: [ null ],
            uniqueTransId: [ null ],
            pnr: [ null ]
        });
    }

    ngOnInit(): void {
        this.SetDate(0);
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
        this.dataList = [];
        const dataToSend = {
            dateFrom: this.searchForm.controls.dateFrom.value,
            dateTo: this.searchForm.controls.dateTo.value,
            agentId: this.searchForm.controls.agentId.value ?? 0,
            pageSize: this.searchForm.controls.pageSize.value ?? 30,
            pageNo: this.searchForm.controls.pageNo.value ?? 1,
            uniqueTransId: this.searchForm.controls.uniqueTransId.value ?? '',
            pnr: this.searchForm.controls.pnr.value ?? '',
        }

        this.oldFromDate = dataToSend.dateFrom;
        this.oldToDate = dataToSend.dateTo;
        this.oldAgentId = dataToSend.agentId;
        this.oldPnr = dataToSend.pnr;
        this.oldBookingId = dataToSend.uniqueTransId;

        const dateDiff = this.dateValidation.DateDifference(this.oldFromDate, this.oldToDate)

        if(!this.oldAgentId && !this.oldPnr && !this.oldBookingId  && !dateDiff ){
            this.dateValidation.InvalidDateError();
            return false;
          }

        this.commonService.postData(environment.flightExchangeReissueReport, dataToSend)
            .subscribe((res: any) => {
                if (res.isSuccess === true) {
                    this.dataList = res.data.data;
                    this.totalRecords = res.data.totalRecords;
                    this.pageNo = res.data.currentPageNumber;
                    this.pageSize = res.data.pageSize;
                    this.gTotalInfo = res.data.grandTotal;
                    console.log(this.gTotalInfo);

                    this.totalBasePrice = 0;
                    this.totalTax = 0;
                    this.totalAit = 0;
                    this.totalDiscount = 0;
                    this.totalAirlineFee = 0;
                    this.totalServiceCharge = 0;
                    this.totalReissueAmount = 0;
                    this.totalGross = 0;
                    this.totalNet = 0;
                    this.totalTotal = 0;

                    this.dataList.forEach((element: any) => {
                        this.totalBasePrice += element.basePrice;
                        this.totalTax += element.tax;
                        this.totalAit += element.ait;
                        this.totalDiscount += element.discount;
                        this.totalAirlineFee += element.airlineFee;
                        this.totalServiceCharge += element.serviceCharge;
                        this.totalReissueAmount += element.reissueAmount;
                        this.totalGross += element.gross;
                        this.totalNet += element.net;
                        this.totalTotal += element.total;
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
            dateFrom: this.searchForm.controls.dateFrom.value,
            dateTo: this.searchForm.controls.dateTo.value,
            agentId: this.searchForm.controls.agentId.value ?? 0,
            uniqueTransId: this.searchForm.controls.uniqueTransId.value ?? '',
            pnr: this.searchForm.controls.pnr.value ?? '',
        }
        let url = environment.flightExchangeReissueReportDownload + `?type=${fileType}`;
        if (obj.dateFrom !== null && obj.dateFrom !== undefined && obj.dateFrom.trim() !== '') {
            url += `&dateFrom=${obj.dateFrom}`;
        }
        if (obj.dateTo !== null && obj.dateTo !== undefined && obj.dateTo.trim() !== '') {
            url += `&dateTo=${obj.dateTo}`;
        }
        if (obj.uniqueTransId !== null && obj.uniqueTransId !== undefined && obj.uniqueTransId.trim() !== '') {
            url += `&uniqueTransId=${obj.uniqueTransId}`;
        }
        if (obj.pnr !== null && obj.pnr !== undefined && obj.pnr.trim() !== '') {
            url += `&pnr=${obj.pnr}`;
        }
        if (obj.agentId !== null && obj.agentId !== undefined && obj.agentId !== 0) {
            url += `&agentId=${obj.agentId}`;
        }
        this.commonService.nativeDownload(url)
    }

    getAgentName() {
        return this.agentList.find(x => x.id === this.oldAgentId)?.name;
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

