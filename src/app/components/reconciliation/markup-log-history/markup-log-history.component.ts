import { Component, Input, OnInit } from '@angular/core';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
import { CommonService } from 'src/app/shared/service/common.service';
import { NotificationService } from 'src/app/shared/service/notification.service';
import { environment } from 'src/environments/environment';

@Component({
  selector: 'app-markup-log-history',
  templateUrl: './markup-log-history.component.html',
  styleUrls: ['./markup-log-history.component.scss']
})
export class MarkupLogHistoryComponent implements OnInit {

  @Input() data: any;
  pageNo = 1;
  pageSize = 30;
  logHistory: any[] = [];
  ruleId: number;
  ruleType: string;
  bookingDate: string;
  totalRecords = 0;

  constructor(private activeModal: NgbActiveModal,
    public commonService: CommonService,
    public notifyService: NotificationService) { }

  ngOnInit(): void {
    console.log("new Data = ", this.data);
    this.getMarkupLogHistory(this.data);
  }

  pageChangeEvent(pageNo: number): void {
    this.pageNo = pageNo;
    this.getMarkupLogHistory();
  }

  getMarkupLogHistory(pageNo = 1) {
    if (this.data) {
      const obj = {
        ruleId: this.data.ruleId,
        ruleType: this.data.ruleType,
        bookingDate: this.data.bookingDate,
        pageSize: this.pageSize,
        currentPageNumber: pageNo,
      }

      this.commonService.postData(environment.reconciliationMarkupLogHistory, obj)
        .subscribe((res: any) => {
          if (res.isSuccess == true) {
            this.logHistory = res.data.data;
            this.totalRecords = res.data.totalRecords;
            this.pageNo = res.data.currentPageNumber;
            this.pageSize = res.data.pageSize;
            this.ruleId = res.data.ruleId;
            this.ruleType = res.data.ruleType;
            this.bookingDate = res.data.bookingDate
          } else {
            this.notifyService.showError('1Something Went Wrong', 'Fail');
          }
        }, () => {
          this.notifyService.showError('2Something Went Wrong', 'Error');
        });
    }
  }
}
