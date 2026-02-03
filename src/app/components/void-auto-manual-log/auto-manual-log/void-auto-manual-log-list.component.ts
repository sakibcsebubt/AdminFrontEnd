import { Component, HostListener, Input, OnInit } from '@angular/core';
import { FormBuilder, FormGroup } from '@angular/forms';
import { CommonService } from 'src/app/shared/service/common.service';
import { NotificationService } from 'src/app/shared/service/notification.service';
import { environment } from 'src/environments/environment';
import { ClientSettings } from 'src/settings/clientSettings';
import { DatePipe } from '@angular/common';

@Component({
    selector: 'void-auto-manual-log',
    templateUrl: 'void-auto-manual-log-list.component.html',
    styleUrls: ['void-auto-manual-log-list.component.scss']
})

export class VoidAutoManualLogListComponent implements OnInit {
    @Input() groupId: any;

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
    maxLengthBeforeWrapping = 380;
    SearchDateOn = 'Quotation';
    stateText = ''

    constructor(
        private datePipe: DatePipe,
        private formBuilder: FormBuilder,
        public commonService: CommonService,
        public notificationService: NotificationService
    ) {
        this.createForm();  
    }
    createForm() {
        this.searchForm = this.formBuilder.group({
            dateFrom: [null],
            dateTo: [null],
            pageSize: [this.pageSize],
            pageNo: [this.pageNo],
            uniqueTransId: [null],
            pnr: [null]
        });
    }

    ngOnInit(): void {
        if (this.groupId === null || this.groupId === undefined) {
            this.setDate(0);
        }
        this.pageSizeList = this.commonService.GetItemPerPage();
        this.onResize();
        this.getData();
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

    getData() {
        this.dataList = [];
        const dataToSend = {
            dateFrom: this.searchForm.controls.dateFrom.value,
            dateTo: this.searchForm.controls.dateTo.value,
            pageSize: this.searchForm.controls.pageSize.value ?? 30,
            pageNo: this.searchForm.controls.pageNo.value ?? 1,
            uniqueTransId: this.searchForm.controls.uniqueTransId.value ?? '',
            pnr: this.searchForm.controls.pnr.value ?? '',
            groupId: this.groupId
        }
        this.commonService.postData(environment.voidAutoManualLog, dataToSend)
            .subscribe((res: any) => {
                if (res.isSuccess === true) {
                    console.log(res);
                    this.dataList = res.data.data;
                    this.dataList.forEach(element => {
                        element.showFullReason = false;
                        element.hasMoreReason = element?.reason?.length > this.maxLengthBeforeWrapping ? true : false;
                        if (element?.reason !== null && element?.reason !== '' && element?.reason !== undefined) {
                            element.shortReason = element?.reason?.length > this.maxLengthBeforeWrapping ? element.reason?.substring(0, this.maxLengthBeforeWrapping) + '...' : element?.reason;
                        }
                    });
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

    openTicket(uniqueTransId) {
        window.open('/reports/search-result/' + uniqueTransId, '_blank');
    }

    setDate(day) {
        this.searchForm.patchValue({
            dateFrom: this.datePipe.transform(new Date().setDate(new Date().getDate() - Number(day)), 'yyyy-MM-dd'),
            dateTo: this.datePipe.transform(new Date(), 'yyyy-MM-dd'),
            pageNo: 1
        });
        this.getData();
    }
    toggleStatusReason(uniqueTransId) {
        console.log(uniqueTransId);
        var target = this.dataList.find(x => x.uniqueTransId === uniqueTransId);
        target.showFullReason = !target.showFullReason;
    }
}

