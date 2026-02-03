import {DatePipe} from '@angular/common';
import {Component, OnInit} from '@angular/core';
import {FormBuilder} from '@angular/forms';
import {ActivatedRoute, Router} from '@angular/router';
import {NgbModal} from '@ng-bootstrap/ng-bootstrap';
import {CommonService} from 'src/app/shared/service/common.service';
import {environment} from 'src/environments/environment';

@Component({
  selector: 'app-topupstatuslog-history',
  templateUrl: './topupstatuslog-history.component.html',
  styleUrls: ['./topupstatuslog-history.component.scss']
})

export class TopupstatuslogHistoryComponent implements OnInit {
  pageNo = 1;
  pageSize = 30;
  data = '';
  totalRecords = 0;
  status = 0;
  logHistory = [];
  public historyData;

  constructor(
    private modalService: NgbModal,
    private datePipe: DatePipe,
    private formBuilder: FormBuilder,
    private router: Router,
    private route: ActivatedRoute,
    private commonService: CommonService,
  ) {
    this.historyData = JSON.parse(localStorage.getItem('topUpLogHistory'));
    this.status = this.historyData.status;
  }

  ngOnInit(): void {
    this.getAdminTopupStatusLogHistory(this.historyData.tnxNumber)
  }

  getAdminTopupStatusLogHistory(tnxNumber) {
    console.log('Tnx Number 3 : ', tnxNumber)
    this.commonService.getData(environment.adminTopupStatusLogHistory + "/" + tnxNumber + '/' + this.status + '/' + this.pageNo + '/' + this.pageSize)
      .subscribe((res: any) => {
          console.log(res)
          this.logHistory = res.data;
          this.totalRecords = res.totalRecords;
          console.log(this.logHistory)

        },
        (error) => {
          console.log(error)
        }
      );
  }

  pageChangeEvent(pageNo: number) {
    this.pageNo = pageNo
    this.getAdminTopupStatusLogHistory(this.data);
  }
}
