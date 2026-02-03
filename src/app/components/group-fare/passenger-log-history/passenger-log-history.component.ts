import { Component, Input, OnInit } from '@angular/core';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
import { CommonService } from 'src/app/shared/service/common.service';
import { NotificationService } from 'src/app/shared/service/notification.service';
import { environment } from 'src/environments/environment';

@Component({
  selector: 'app-passenger-log-history',
  templateUrl: './passenger-log-history.component.html',
  styleUrls: ['./passenger-log-history.component.scss']
})
export class PassengerLogHistoryComponent implements OnInit {

  @Input() data;

  logHistory: any[] = [];
  pageSize = 10;
  pageNo = 1;
  totalRecords = 0;
  showingFor = '';
  GroupFarePaxInfoId: number;
  
  constructor(private activeModal: NgbActiveModal,
    public commonService: CommonService,
    public notifyService: NotificationService) {}

  ngOnInit(): void {

    console.log('Data:', this.data);
    this.showingFor = this.data.id;
    this.getList();
  }

  getList(pageNo = 1) {
    if(this.data){ 
      const obj = {
            GroupFarePaxInfoId: this.data.id,
            pageSize: this.pageSize,
            currentPageNumber: this.pageNo,
          }
      
        this.commonService.postData(environment.getPassengerLogHistoryById, obj)
        .subscribe((res: any) => {
            if (res.isSuccess === true) {
            this.logHistory = res.data.data;
            this.totalRecords = res.data.totalRecords;
            this.pageNo = res.data.currentPageNumber;
            this.pageSize = res.data.pageSize;
            this.GroupFarePaxInfoId = res.data.paxId
            } else {
            this.notifyService.showError('Something Went Wrong', 'Fail');
            }
        }, () => {
            this.notifyService.showError('Something Went Wrong', 'Error');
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
