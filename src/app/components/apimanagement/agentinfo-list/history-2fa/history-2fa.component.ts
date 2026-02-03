import {Component, Input, OnInit} from '@angular/core';
import {CommonService} from 'src/app/shared/service/common.service';
import {environment} from 'src/environments/environment';
import {NotificationService} from "../../../../shared/service/notification.service";
import {NgbActiveModal} from "@ng-bootstrap/ng-bootstrap";

@Component({
  selector: 'app-history-2fa-agent',
  templateUrl: 'history-2fa.component.html'
})
export class History2faComponent implements OnInit {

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
    this.showingFor = `Agent: [${this.data?.name??this.data?.apiUserName??''} (${this.data?.code??''})]`;
    console.log(this.data);
    this.getList();
  }

  getList(pageNo = 1) {
    this.commonService.getData(environment.history2Fa + `?userId=${this.data.userId}&pageSize=${this.pageSize}&pageNo=${pageNo}`)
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
