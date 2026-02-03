import {Component, OnInit} from '@angular/core';
import {SignalrService} from '../../../shared/service/signalR.Service';
import {CommonService} from '../../../shared/service/common.service';
import {environment} from '../../../../environments/environment';
import {DatePipe} from '@angular/common';

@Component({
  selector: 'app-b2b-users-activity-summery',
  templateUrl: './b2b-users-activity-summery.component.html',
  styleUrls: ['./b2b-users-activity-summery.component.scss']
})
export class B2bUsersActivitySummeryComponent implements OnInit {

  public totalRecordLoggedInB2BAgent = 0;
  public currentPageLoggedInB2BAgent = 1;
  public pageSize = 50;
  public loggedInB2BAgentList = [];
  isCollapsed = true;
  public fromDate = this.datePipe.transform(new Date(), 'yyyy-MM-dd');
  public toDate = this.datePipe.transform(new Date(), 'yyyy-MM-dd');

  PageSizeList = [{id: 5, name: 5},
    {id: 10, name: 10},
    {id: 25, name: 25},
    {id: 50, name: 50}];

  constructor(public signalRService: SignalrService,
              public commonService: CommonService,
              private datePipe: DatePipe) {
  }

  ngOnInit() {
    this.signalRService.startB2bActivityMonitoringConnection();
    this.signalRService.B2BActivityListener();
    this.GetAgentLoginActivity();
  }

  GetAgentLoginActivity() {
    const DataModel = {
      fromDate: this.fromDate,
      toDate: this.toDate,
      currentPage: this.currentPageLoggedInB2BAgent,
      pageSize: this.pageSize
    };
    this.commonService.postData(environment.agentLoginActivity, DataModel).subscribe((res) => {
      console.log(res);
      this.loggedInB2BAgentList = res.data.data;
      this.totalRecordLoggedInB2BAgent = res.data.totalRecords;
      // this.pageSize = res.data.pageSize;
      this.currentPageLoggedInB2BAgent = res.data.currentPageNumber;
    });
  }

  Search() {
    this.GetAgentLoginActivity();
  }

  clearForm() {
    this.fromDate = this.datePipe.transform(new Date(), 'yyyy-MM-dd');
    this.toDate = this.datePipe.transform(new Date(), 'yyyy-MM-dd');
  }

  LoggedInB2BAgentPageChange(event) {
    this.currentPageLoggedInB2BAgent = event;
    this.Search();
  }

  ResetPageNumber() {
    this.pageSize = this.pageSize ?? 5;
    this.currentPageLoggedInB2BAgent = 1;
    this.Search();
  }
}
