import { Component, Input, OnInit } from '@angular/core';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
import { CommonService } from 'src/app/shared/service/common.service';
import { NotificationService } from 'src/app/shared/service/notification.service';
import { environment } from 'src/environments/environment';

@Component({
  selector: 'app-subagentpermission-log',
  templateUrl: './subagentpermission-log.component.html',
  styleUrls: ['./subagentpermission-log.component.scss']
})
export class SubAgentPermissionLogComponent implements OnInit {

  @Input() data;

  subAgentPermissionLogHistory: any[] = [];
  pageSize = 30;
  pageNo = 1;
  totalRecords = 0;
  showingFor = '';
  
  constructor(private activeModal: NgbActiveModal,
    public commonService: CommonService,
    public notifyService: NotificationService) { }

  ngOnInit(): void {
    this.showingFor = this.data.fullName + ' [' + this.data.id + '] ';
    console.log(this.data);
    this.getList();
  }

  getList(pageNo = 1) {
    if(this.data){
      this.commonService.getData(environment.subAgentPermissionLogHistory + `?staffId=${this.data.id}&pageSize=${this.pageSize}&currentPageNumber=${pageNo}`)
      .subscribe((res: any) => {
        if (res.isSuccess === true) {
          this.subAgentPermissionLogHistory = res.data.data;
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
