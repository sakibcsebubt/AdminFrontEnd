import { Component, Input, OnInit } from '@angular/core';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
import { CommonService } from 'src/app/shared/service/common.service';
import { environment } from 'src/environments/environment';
import {NotificationService} from "../../../shared/service/notification.service";

@Component({
  selector: 'app-change-agent-pass-log-history',
  templateUrl: './change-agent-pass-log-history.component.html',
  styleUrls: ['./change-agent-pass-log-history.component.scss']
})
export class ChangeAgentPassLogHistoryComponent implements OnInit {
  @Input() title: string;
  @Input() btnOkText: string;
  @Input() btnCancelText: string;
  @Input() data: any;
  actionList:any=[];
  pageSize = 10;
  pageNo = 1;
  totalRecords = 0;
  constructor(private commonService: CommonService,
    private activeModal: NgbActiveModal,
    private notifyService:NotificationService ) { }
  ngOnInit(): void {
    this.getActionList(1,10,this.data.id);
  }
  getActionList(pageNo, pageSize, userId)
  {
      console.log(pageNo, pageSize,userId);
      console.log(pageNo, pageSize, userId);
      this.commonService.getData(environment.setForcePasswordChangeLogHistory+`?pageNumber=${pageNo}&pageSize=${pageSize}&userId=${userId}`).subscribe(
        (res: any) => {
          if (res.isSuccess) {
          
            this.actionList= res.data.data;
            this.totalRecords = res.data.totalRecords;
          this.pageNo = res.data.currentPageNumber;
          this.pageSize = res.data.pageSize
            console.log(this.actionList);
            console.log(res);
          }  
        },
        error => {
          this.notifyService.showError('Something Went Wrong', 'Error');
        }
      );
  }
  
  public decline() {
    this.activeModal.close(false);
  }
  pageChangeEvent(pageNo: number) {
    this.getActionList(pageNo,10,this.data.id);
  }

}
