import { DatePipe } from '@angular/common';
import { Component, HostListener, OnInit } from '@angular/core';
import { FormBuilder, FormGroup } from '@angular/forms';
import { Router } from '@angular/router';
import { CommonService } from 'src/app/shared/service/common.service';
import { NotificationService } from 'src/app/shared/service/notification.service';
import { environment } from 'src/environments/environment';
import { ClientSettings } from 'src/settings/clientSettings';
import { DataValidationService } from 'src/app/shared/service/data-validation.service';

@Component({
    selector: 'app-reprice-fail-list',
    templateUrl: 'reprice-fail-list.component.html',
    styleUrls: ['reprice-fail-list.component.scss']
})

export class RePriceFailListComponent implements OnInit {

    // @HostListener('document:keydown.enter')
    // onDocumentKeydownEnter() {
    //     this.search();
    // }

    client: ClientSettings = new ClientSettings();
    clientInfo: any;
    public reportForm: FormGroup;
    public agentList = [];
    public supplierList = [];
    public airlineList = [];
    public reportList = [];
    public currentDate = '';
    pageNo = 1;
    pageSize = 100;
    totalRecords: number;
    isCollapsed = false;
    maxLengthBeforeWrapping = 380;
    public comment = null;
    public addNoteFor = 0;

    pageSizeList = [];
    searchValueChanged = false;
    pageNoChanged = false;
    public actionPermission_list = [];

    constructor(
        private datePipe: DatePipe,
        private formBuilder: FormBuilder,
        private router: Router,
        private dateValidation: DataValidationService,
        public commonService: CommonService,
        public notificationService: NotificationService,
    ) {
        this.currentDate = this.datePipe.transform(new Date(), 'yyyy-MM-dd');
        this.clientInfo = this.client.getClientInfo();
        this.createForm();
    }

    createForm() {

        this.reportForm = this.formBuilder.group({
            agentId: [null],
            supplierId: [null],
            airlineCode: [null],
            fromDate: [this.currentDate],
            toDate: [this.currentDate],
            uniqueTransId: [''],
            pageSize: [100],
            pageNo: [1]
        });
    }

    ngOnInit(): void {
        const searchValue = JSON.parse(localStorage.getItem('dashboardTicketOrderSearchValue'));
        this.getMenuPermissionList();
        this.pageSizeList = this.commonService.GetItemPerPage();
        this.reportForm.valueChanges.subscribe(() => {
            this.searchValueChanged = true;
        });
        this.onResize();
        this.getAgentList();
        this.getSupplierList();
        this.getAirlineList();
        if (searchValue) {
            this.reportForm.patchValue({
                toDate: searchValue.toDate,
                fromDate: searchValue.fromDate
            });
            localStorage.removeItem("dashboardTicketOrderSearchValue");
        }
        else { this.setDate(0); }
        this.getReport();
    }

    getAgentList() {
        this.commonService.getData(environment.agentinfoDrpodownList).subscribe(
            (res: any) => {
                this.agentList = res;
                console.log(this.agentList);

            });
    }
    getSupplierList() {
        this.commonService.getData(environment.apiDrpodownList).subscribe(
            (res: any) => {
                this.supplierList = res;
                console.log(this.supplierList);

            });
    }
    getAirlineList() {
        this.commonService.getData(environment.airlineListDropdown).subscribe(
            (res: any) => {
                this.airlineList = res;
                console.log(this.supplierList);

            });
    }

    clearForm() {
        this.reportForm.reset();
        this.reportForm.controls.pageSize.setValue(100);
    }

    search() {
        this.getReport();
    }

    getReport() {
        console.log(this.reportForm.value);
        const fromDate = this.reportForm.get('fromDate').value;
        const toDate = this.reportForm.get('toDate').value;
        const agentId = this.reportForm.get('agentId').value;
        const bookingId = this.reportForm.get('uniqueTransId').value;
        const supplierId = this.reportForm.get('supplierId').value;

        const dateDiff = this.dateValidation.DateDifference(fromDate, toDate)

        if (!agentId && !supplierId && !bookingId && !dateDiff) {
            this.dateValidation.InvalidDateError();
            return false;
        }

        const pageNoToSend = this.searchValueChanged && !this.pageNoChanged ? 1 : this.reportForm.get('pageNo').value ?? 1;
        const pageSizeToSend = this.searchValueChanged ? this.reportForm.get('pageSize').value ?? 30 : this.pageSize;
        this.reportForm.patchValue({
            pageNo: pageNoToSend,
            pageSize: pageSizeToSend
        });
        console.log(this.reportForm.value);
        this.commonService.postData(environment.rePriceFailReport, this.reportForm.value)
            .subscribe((res: any) => {
                if (res.isSuccess === true) {
                    this.reportList = res.data.data;
                    console.log("dekhi",this.reportList)
                    this.reportList.forEach(element => {
                        element.showComments = false;
                        element.loadingComments = false;
                        element.comments = [];
                        element.showFullReason = false;
                        element.hasMoreReason = element?.reason?.length > this.maxLengthBeforeWrapping ? true : false;
                        if (element?.reason !== null && element?.reason !== '' && element?.reason !== undefined) {
                            element.shortReason = element?.reason?.length > this.maxLengthBeforeWrapping ? element.reason?.substring(0, this.maxLengthBeforeWrapping) + '...' : element?.reason;
                        }
                    });
                    this.totalRecords = res.data.totalRecords;
                    this.pageSize = res.data.pageSize;
                    this.pageNo = res.data.currentPageNumber;
                }
            });
        this.pageNoChanged = false;
        this.searchValueChanged = false;
    }

    toggleStatusReason(bookingId) {
        var target = this.reportList.find(x => x.bookingID === bookingId);
        target.showFullReason = !target.showFullReason;
    }

    openTicket(uniqueTransId) {
        window.open('/reports/search-result/' + uniqueTransId, '_blank');
    }

    GetHistory(bookingId, uniqueTransId) {
        window.open('/tickets/unique-id-history/' + bookingId + '/' + uniqueTransId, '_blank');
    }

    pageChangeEvent(pageNo: number) {
        this.reportForm.patchValue({
            pageNo
        });
        this.pageNoChanged = true;
        this.getReport();
    }

    searchCollapse() {
        this.isCollapsed = !this.isCollapsed;
        this.onResize();
    }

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

    setDate(day) {
        const tempFromDate = this.datePipe.transform(new Date().setDate(new Date().getDate() - Number(day)), 'yyyy-MM-dd');
        const tempToDate = this.datePipe.transform(new Date(), 'yyyy-MM-dd');
        if (tempFromDate !== this.reportForm.controls.fromDate.value || tempToDate !== this.reportForm.controls.toDate.value) {
            this.reportForm.patchValue({
                fromDate: this.datePipe.transform(new Date().setDate(new Date().getDate() - Number(day)), 'yyyy-MM-dd'),
                toDate: this.datePipe.transform(new Date(), 'yyyy-MM-dd')
            });
        }
        this.reportForm.controls.pageNo.setValue(1);
        this.getReport();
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
            agentId: this.reportForm.controls.agentId?.value ?? 0,
            supplierId: this.reportForm.controls.supplierId?.value ?? 0,
            fromDate: this.reportForm.controls.fromDate?.value,
            toDate: this.reportForm.controls.toDate?.value,
            pnr: this.reportForm.controls.pnr?.value,
            uniqueTransId: this.reportForm.controls.uniqueTransId?.value
        };
        let url = environment.ticketFailReportExcel + `?type=${fileType}&agentId=${obj.agentId}&supplierId=${obj.supplierId}&fromDate=${obj.fromDate}&toDate=${obj.toDate}`
        if (obj.pnr?.trim() !== '' && obj.pnr !== null && obj.pnr !== undefined) {
            url += `&pnr=${obj?.pnr}`;
        }
        if (obj.uniqueTransId?.trim() !== '' && obj.uniqueTransId !== null && obj.uniqueTransId !== undefined) {
            url += `&uniqueTransId=${obj.uniqueTransId}`;
        }
        this.commonService.nativeDownload(url)
    }

    showComment(bookingId, refresh = false) {
        var target = this.reportList.find(x => x.bookingID === bookingId);
        if (refresh !== true) {
            target.showComment = !target.showComment;
            if (target.showComment === true) {
                if (target.comments.length < 1) {
                    this.getNote(bookingId);
                }
            }
        } else {
            this.getNote(bookingId);
        }
    }

    setAddNoteFor(bookingId) {
        if (bookingId === 0) {
            this.comment = null;
            this.addNoteFor = 0;
        }
        else
            this.addNoteFor = bookingId;
    }

    addNote(bookingId) {
        const obj = {
            bookingId,
            comment: this.comment
        }
        this.commonService.postData(environment.addTicketFailureComment, obj)
            .subscribe((res: any) => {
                if (res.isSuccess === true) {
                    this.notificationService.showSuccess(res.message, 'Success');
                    this.comment = null;
                    this.setAddNoteFor(0);
                    this.getNote(bookingId)
                } else {
                    this.notificationService.showError(res.message, 'Fail');
                }
            }, () => {
                this.notificationService.showError('Something went wrong', 'Error');
            });
    }

    getNote(bookingId) {
        var target = this.reportList.find(x => x.bookingID === bookingId);
        target.loadingComments = true;
        this.commonService.getData(environment.getTicketFailureComment + '?bookingId=' + bookingId)
            .subscribe((res: any) => {
                if (res.isSuccess === true) {
                    target.comments = res.data;
                } else {
                    this.notificationService.showError('Could Not Retrieve Note(s)', 'Fail');
                }
                target.loadingComments = false;
            }, () => {
                target.loadingComments = false;
                this.notificationService.showError('Something went wrong', 'Error');
            });
    }
}

