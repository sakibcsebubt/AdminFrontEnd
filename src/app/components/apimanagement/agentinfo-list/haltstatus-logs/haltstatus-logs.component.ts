import { Component, Input, OnInit } from '@angular/core';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
import { CommonService } from 'src/app/shared/service/common.service';
import { NotificationService } from 'src/app/shared/service/notification.service';
import { environment } from 'src/environments/environment';

@Component({
  selector: 'app-haltstatus-logs',
  templateUrl: './haltstatus-logs.component.html',
  styleUrls: []
})
export class HaltStatusLogsComponent implements OnInit {

  @Input() data;

  logHistory: any[] = [];
  pageSize = 10;
  pageNo = 1;
  totalRecords = 0;
  showingFor = '';
  
  constructor(private activeModal: NgbActiveModal,
    public commonService: CommonService,
    public notifyService: NotificationService) {}

  ngOnInit(): void {
    this.showingFor = this.data.apiUserName + ' [' + this.data.code + '] ';
    console.log(this.data);
    this.getList();
  }

  getList(pageNo = 1) {
    if(this.data){
      this.commonService.getData(environment.haltStatusLogHistory + `?agentId=${this.data.id}&pageSize=${this.pageSize}&currentPageNumber=${pageNo}`)
      .subscribe((res: any) => {
        if (res.isSuccess === true) {
          this.logHistory = res.data.data;
          this.totalRecords = res.data.totalRecords;
          this.pageNo = res.data.currentPageNumber;
          this.pageSize = res.data.pageSize;
        } else {
          this.notifyService.showError('Something Went Wrong', 'Fail');
        }
      }, () => {
        this.notifyService.showError('Something Went Wrong', 'Error');
      });
    }
  }

  pageChangeEvent(pageNo: number) {
    this.getList(pageNo);
  }

  public close() {
    this.activeModal.close(false);
  }
}
