import { Component, Input, OnInit } from '@angular/core';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
import { CommonService } from 'src/app/shared/service/common.service';
import { environment } from 'src/environments/environment';

@Component({
  selector: 'app-change-agent-email-log-history',
  templateUrl: './change-agent-email-log-history.component.html',
  styleUrls: ['./change-agent-email-log-history.component.scss']
})
export class ChangeAgentEmailLogHistoryComponent implements OnInit {
  @Input() title: string;
  @Input() btnOkText: string;
  @Input() btnCancelText: string;
  @Input() data: any;
  actionList:any=[];

  constructor(private commonService: CommonService,
    private activeModal: NgbActiveModal,) { }

  ngOnInit(): void {
    this.getActionList(1,30,this.data.id);
  }
  getActionList(pageNo, pageSize, userId)
  {
      console.log(pageNo, pageSize, userId);
      this.commonService.getData(environment.resetB2BEmailLogHistory+`?pageNumber=${pageNo}&pageSize=${pageSize}&userId=${userId}`).subscribe(
        (res: any) => {
          if (res.isSuccess) {
          
            this.actionList= res.data;
            console.log(this.actionList);
            console.log(res);
          }  
        },
        error => {
           
        }
      );
  }
  
  public decline() {
    this.activeModal.close(false);
  }
}
