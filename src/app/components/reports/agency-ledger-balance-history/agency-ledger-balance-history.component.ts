import { DatePipe } from '@angular/common';
import { Component, HostListener, OnInit } from '@angular/core';
import { FormBuilder, FormGroup } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { CommonService } from 'src/app/shared/service/common.service';
import { NotificationService } from 'src/app/shared/service/notification.service';
import { environment } from 'src/environments/environment';
import { DataValidationService } from 'src/app/shared/service/data-validation.service';

@Component({
    selector: 'app-agency-ledger-balance-history',
    templateUrl: './agency-ledger-balance-history.component.html',
    styleUrls: ['./agency-ledger-balance-history.component.scss']
})
export class AgencyLedgerBalanceHistoryComponent implements OnInit {

    @HostListener('document:keydown.enter')
    public reportForm: FormGroup;
    public reportList = [];
    public debitAmount = 0;
    public creditAmount = 0;
    pageNo = 1;
    pageSize = 30;
    agentId = 0;
    isMismatchOnly = true;
    totalRecords: number;
    searchValueChanged = false;
    pageNoChanged = false;
    public adminLedgerSummaryTotal;

    @HostListener('window:resize', ['$event'])
    onResize(event: any) {
        setTimeout(() => {
            const style = window.getComputedStyle(document.getElementById('main-page-body'));
            const searchElement = document.getElementById('search');
            const targetDiv = document.getElementById('auto-height');
            if (targetDiv) {
                targetDiv.style.maxHeight = searchElement ? `calc(100vh - ${style.marginTop} - ${searchElement.clientHeight}px - 80px)` :
                    `calc(100vh - ${style.marginTop} - 80px`;
            }
        }, .5);
    }

    constructor(
        private datePipe: DatePipe,
        private formBuilder: FormBuilder,
        private commonService: CommonService,
        private route: ActivatedRoute) {
        this.createForm();
    }

    ngOnInit(): void {
        this.reportForm.valueChanges.subscribe(() => {
            this.searchValueChanged = true;
        });
        this.onResize(null);
        this.getReports();
    }

    createForm() {
        this.reportForm = this.formBuilder.group({
            pageSize: [30],
            pageNo: [1],
            agentId: [0],
            isMismatchOnly: [true]
        });
    }
    getDataForReport(isAllData) {
        this.isMismatchOnly = isAllData;
        this.reportForm.controls.pageNo.setValue(1);
        this.getReports();
      }
    getReports() {
        const pageNoToSend = this.searchValueChanged && !this.pageNoChanged ? 1 : this.reportForm.get('pageNo').value ?? 1;
        const pageSizeToSend = this.searchValueChanged ? this.reportForm.get('pageSize').value ?? 30 : this.pageSize;
        this.reportForm.patchValue({
            pageNo: pageNoToSend
        });
        const agentId = this.route.snapshot.paramMap.get('id') ?? "0";
        const isMismatchOnly = this.isMismatchOnly;
        this.commonService.postData(environment.agencyLadgerBalanceHistory + `?pageNumber=${pageNoToSend}&pageSize=${pageSizeToSend}&agentId=${agentId}&isMismatchOnly=${isMismatchOnly}`,
            this.reportForm.value).subscribe(
                (res: any) => {
                    this.reportList = res.ledgerSummary.data;
                    this.adminLedgerSummaryTotal = res.ledgerSummary.grandTotal;
                    this.totalRecords = res.ledgerSummary.totalRecords;
                    this.pageSize = res.ledgerSummary.pageSize;
                    this.pageNo = res.ledgerSummary.currentPageNumber;
                },
            );
        this.pageNoChanged = false;
        this.searchValueChanged = false;
    }

    pageChangeEvent(pageNo: number) {
        this.reportForm.patchValue({
            pageNo
        });
        this.pageNoChanged = true;
        this.getReports();
    }

}
