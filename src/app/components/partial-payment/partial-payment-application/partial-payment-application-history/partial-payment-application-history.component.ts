import {Component, Input, OnInit} from '@angular/core';
import {CommonService} from 'src/app/shared/service/common.service';
import {environment} from 'src/environments/environment';
import {NotificationService} from "../../../../shared/service/notification.service";
import {NgbActiveModal} from "@ng-bootstrap/ng-bootstrap";

@Component({
  selector: 'app-partial-payment-application-history',
  templateUrl: 'partial-payment-application-history.component.html'
})
export class PartialPaymentApplicationHistoryComponent implements OnInit {

  @Input() userId;

  history: any[] = [];
  pageSize = 30;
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
    this.getList();
  }

  getList(pageNo = 1) {
    this.commonService.getData(environment.partialPaymentApplicationHistory + `?userId=${this.userId}&pageSize=${this.pageSize}&currentPageNumber=${pageNo}`)
      .subscribe((res: any) => {
        if (res.isSuccess === true) {
          this.history = res.data.data;
          this.totalRecords = res.data.totalRecords;
          this.pageNo = res.data.currentPageNumber;
          this.pageSize = res.data.pageSize
          if (this.history?.length > 0) {
            this.showingFor = `${this.history[0]?.agentName} (${this.history[0]?.agentCode})`;
          }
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
