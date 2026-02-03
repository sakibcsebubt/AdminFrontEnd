import { Component, OnInit } from "@angular/core";

@Component({
  selector: 'app-reconciliation-report-summary',
  templateUrl: 'reconciliation-report-summary.component.html',
  styleUrls: ['reconciliation-report-summary.component.scss'],
})

export class ReconciliationReportSummaryComponent implements OnInit {
  public combinedList: any[] = [];
  pageNo: number = 1;
  pageSize: number = 30;
  totalRecords: number;

  ngOnInit(): void {
  }

  pageChangeEvent(pageNo: number) {
    this.pageNo = pageNo;
  }
}