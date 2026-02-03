import {Component, Input, OnInit} from '@angular/core';
import {CommonService} from 'src/app/shared/service/common.service';
import {environment} from 'src/environments/environment';
import {NotificationService} from "../../../../shared/service/notification.service";
import {NgbActiveModal} from "@ng-bootstrap/ng-bootstrap";

@Component({
  selector: 'app-history-location_required',
  templateUrl: 'history-location_required.component.html'
})
export class HistoryLocationRequiredLogComponent implements OnInit {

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
    this.showingFor = this.data?.apiUserName??this.data?.name??'' + ' [' + this.data?.code??'' + '] ';
    console.log(this.data);
    this.getList();
  }

  getList(pageNo = 1) {
    this.commonService.getData(environment.locationRequiredUserLogHistory + `?userId=${this.data.userId}&pageSize=${this.pageSize}&pageNo=${pageNo}`)
      .subscribe((res: any) => {
        if (res.isSuccess === true) {
          console.log("data dekhte hobe",res)
          this.history = res.data.data;
          this.totalRecords = res.data.totalRecords;
          this.pageNo = res.data.currentPageNumber;
          this.pageSize = res.data.pageSize
          // if(this.history?.length>0){
          //   this.showingFor = this.history[0]?.airline;
          // }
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
