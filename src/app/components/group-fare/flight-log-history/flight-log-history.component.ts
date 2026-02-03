import { Component, Input, OnInit } from '@angular/core';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
import { CommonService } from 'src/app/shared/service/common.service';
import { NotificationService } from 'src/app/shared/service/notification.service';
import { environment } from 'src/environments/environment';

@Component({
  selector: 'app-flight-log-history',
  templateUrl: './flight-log-history.component.html',
  styleUrls: ['./flight-log-history.component.scss']
})
export class FlightLogHistoryComponent implements OnInit {
  @Input() data;

  logHistory: any[] = [];
  pageSize = 10;
  pageNo = 1;
  totalRecords = 0;
  showingFor = '';
  GroupFareId: number;
  
  constructor(private activeModal: NgbActiveModal,
    public commonService: CommonService,
    public notifyService: NotificationService) {}

  ngOnInit(): void {
    // console.log('Data:', this.data);
    this.showingFor = this.data.id;
    this.getList();
  }

  getList(pageNo = 1) {
    if(this.data){ 
        this.commonService.getData(`${environment.GetGroupFareFlightLog}?groupFareId=${this.data.groupFareFlight.id}&currentPage=${pageNo}`)
        .subscribe((res: any) => {
            if (res.isSuccess === true) {
            this.logHistory = res.data.data;
            this.totalRecords = res.data.totalRows;
            this.pageNo = res.data.currentPageNumber;
            this.pageSize = res.data.pageSize;
            this.GroupFareId = res.data.groupFareId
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
