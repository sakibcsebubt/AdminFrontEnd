import { Component, Input, OnInit } from '@angular/core';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
import { CommonService } from 'src/app/shared/service/common.service';
import { NotificationService } from 'src/app/shared/service/notification.service';
import { environment } from 'src/environments/environment';

@Component({
  selector: 'app-itemLogHistory',
  templateUrl: 'itemLogHistory.component.html',
  styleUrls: ['itemLogHistory.component.scss']
})
export class ItemLogHistoryComponent implements OnInit {

  @Input() itemId;
  @Input() itemName;

  logHistory: any[] = [];
  pageSize = 10;
  pageNo = 1;
  totalRecords = 0;
  showingFor = '';
  
  constructor(private activeModal: NgbActiveModal,
    public commonService: CommonService,
    public notifyService: NotificationService) {}

  ngOnInit(): void {
    this.showingFor = this.itemName;
    this.getList();
  }

  getList(pageNo = 1){
    if(this.itemId){    
        console.log('item modal', this.itemId);
        const obj = {
          itemId: this.itemId,
          pageSize: this.pageSize,
          currentPageNumber: pageNo,
          }

          console.log('Get List: ', obj);
      
        this.commonService.postData(environment.getItemLogHistoryById, obj)
        .subscribe((res: any) => {
            if (res.isSuccess === true) {
            this.logHistory = res.data.data;
            this.totalRecords = res.data.totalRecords;
            this.pageNo = res.data.currentPageNumber;
            this.pageSize = res.data.pageSize;
            this.itemId = res.data.id;
            } else {
            this.notifyService.showError('Something Went Wrong', 'Fail');
            }
        }, () => {
            this.notifyService.showError('Something Went Wrong', 'Fail');
        });
      }
  }

  public close() {
    this.activeModal.close(false);
  }

  pageChangeEvent(pageNo: number) {
    this.getList(pageNo);
  }
}