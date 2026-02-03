import {Component, Input, OnInit} from '@angular/core';
import {CommonService} from 'src/app/shared/service/common.service';
import {environment} from 'src/environments/environment';
import {NgbActiveModal} from "@ng-bootstrap/ng-bootstrap";
import { NotificationService } from 'src/app/shared/service/notification.service';

@Component({
  selector: 'app-flight-wise-markup-discount-history',
  templateUrl: 'flight-wise-markup-discount-history.component.html'
})
export class FlightWiseMarkupDiscountHistoryComponent implements OnInit {

  @Input() configId;

  history: any[] = [];
  pageSize = 30;
  pageNo = 1;
  totalRecords = 0;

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
    this.commonService.getData(environment.flightNumberWiseMarkupComissionConfigHistoryList + `?configId=${this.configId}&pageSize=${this.pageSize}&pageNo=${pageNo}`)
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
