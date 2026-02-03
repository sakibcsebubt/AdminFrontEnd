import { Component, Input, OnInit } from '@angular/core';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
import { CommonService } from 'src/app/shared/service/common.service';
import { environment } from 'src/environments/environment';

@Component({
  selector: 'app-change-name-log-history',
  templateUrl: './change-name-log-history.component.html',
  styleUrls: ['./change-name-log-history.component.scss']
})
export class ChangeNameLogHistoryComponent implements OnInit {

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
  getActionList(pageNo:number, pageSize:number, userId:number)
  {
      const url = environment.resetAccountNameLogHistory+`?pageNumber=${pageNo}&pageSize=${pageSize}&userId=${userId}`;
      this.commonService.getData(environment.resetAccountNameLogHistory+`?pageNumber=${pageNo}&pageSize=${pageSize}&userId=${userId}`).subscribe(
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
