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
  selector: 'app-agency-ledger-balance',
  templateUrl: './agency-ledger-balance.component.html',
  styleUrls: ['./agency-ledger-balance.component.scss']
})
export class AgencyLedgerBalanceComponent implements OnInit {

  @HostListener('document:keydown.enter')
  public reportForm: FormGroup;
  public reportList = [];
  public agentList = [];
  public debitAmount = 0;
  public creditAmount = 0;
  pageNo = 1;
  pageSize = 30;
  totalRecords: number;
  searchValueChanged = false;
  pageNoChanged = false;
  public adminLedgerSummaryTotal;
  agentId = null;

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
    private commonService: CommonService) {
    this.createForm();
  }

  ngOnInit(): void {
    this.reportForm.valueChanges.subscribe(() => {
      this.searchValueChanged = true;
    });
    this.onResize(null);
    this.getReports();
    this.getAgentList();
  }

  createForm() {
    this.reportForm = this.formBuilder.group({
      pageSize: [30],
      pageNo: [1],
      agentId: [null]
    });
  }

  getReports() {

    const pageNoToSend = this.searchValueChanged && !this.pageNoChanged ? 1 : this.reportForm.get('pageNo').value ?? 1;
    const pageSizeToSend = this.searchValueChanged ? this.reportForm.get('pageSize').value ?? 30 : this.pageSize;
    const agentId = this.reportForm.get('agentId').value ?? -1;

    this.reportForm.patchValue({
      pageNo: pageNoToSend
    });
    this.commonService.postData(environment.agencyLadgerBalance + `?pageNumber=${pageNoToSend}&pageSize=${pageSizeToSend}&agentId=${agentId}`,
      this.reportForm.value).subscribe(
        (res: any) => {
          this.reportList = res.ledgerSummary.data;
          this.adminLedgerSummaryTotal = res.ledgerSummary.grandTotal;
          this.totalRecords = res.ledgerSummary.totalRecords;
          this.pageSize = res.ledgerSummary.pageSize;
          this.pageNo = res.ledgerSummary.currentPageNumber;

          this.debitAmount = 0;
          this.creditAmount = 0;
          if (this.reportList) {
            this.reportList.forEach((item, index) => {
              this.debitAmount += Number(item.debitAmount);
              this.creditAmount += Number(item.creditAmount);
            });
          }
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

  customEvent(e, data) {
    window.open('/reports/agency-ledger-balance-history/' + data.agentId, '_blank');
  }

  search() {
    this.BoundMethods();
  }

  BoundMethods() {
    this.getReports();
  }

  getAgentList() {
    this.commonService.getData(environment.agentinfoDrpodownList).subscribe(
      (res: any) => {
        this.agentList = res;
        console.log(this.agentList);
      },
    );
  }
}
