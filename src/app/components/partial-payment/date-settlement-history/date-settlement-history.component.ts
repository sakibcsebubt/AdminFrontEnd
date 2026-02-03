import { Component, Input, OnInit } from '@angular/core';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
import { CommonService } from 'src/app/shared/service/common.service';
import { NotificationService } from 'src/app/shared/service/notification.service';
import { environment } from 'src/environments/environment';

@Component({
  selector: 'app-date-settlement-history',
  templateUrl: './date-settlement-history.component.html',
  styleUrls: ['./date-settlement-history.component.scss']
})
export class DateSettlementHistoryComponent implements OnInit {

 
  @Input() data;

  history: any[] = [];
  pageSize = 10;
  pageNo = 1;
  totalRecords = 0;
  showingFor = '';

  constructor(
    public commonService: CommonService,
    public notifyService: NotificationService,
    private activeModal: NgbActiveModal
  ) {
  }

  ngOnInit(): void {
    this.showingFor = this.data.uniqueTransId ; 
    this.getList();
  }

  getList(pageNo = 1) {
    this.commonService.getData(environment.datesettlementhistory + `?bookingId=${this.data.bookingId}&pageSize=${this.pageSize}&pageNo=${pageNo}`)
      .subscribe((res: any) => {
        if (res.isSuccess === true) {
          this.history = res.data.data;
          this.totalRecords = res.data.totalRecords;
          this.pageNo = res.data.currentPageNumber;
          this.pageSize = res.data.pageSize 
        } else {
          this.notifyService.showError('Something Went Wrong', 'Fail');
        }
      }, () => {
        this.notifyService.showError('Something Went Wrong', 'Error');
      })
  }

  pageChangeEvent(pageNo: number) {
    this.getList(pageNo);
  }

  public decline() {
    this.activeModal.close(false);
  }
}
