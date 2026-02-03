import {DatePipe} from '@angular/common';
import {Component, OnInit} from '@angular/core';
import {FormBuilder} from '@angular/forms';
import {ActivatedRoute, Router} from '@angular/router';
import {NgbModal} from '@ng-bootstrap/ng-bootstrap';
import {CommonService} from 'src/app/shared/service/common.service';
import {environment} from 'src/environments/environment';

@Component({
  selector: 'app-refundlogstatus-history',
  templateUrl: './refundlogstatus-history.component.html',
  styleUrls: ['./refundlogstatus-history.component.scss']
})
export class RefundlogstatusHistoryComponent implements OnInit {

  constructor(
    private modalService: NgbModal,
    private datePipe: DatePipe,
    private formBuilder: FormBuilder,
    private router: Router,
    private route: ActivatedRoute,
    private commonSevice: CommonService,
  ) {
    this.historyData = JSON.parse(localStorage.getItem('refundLogHistory'));
    console.log('local history :', this.historyData);
  }

  pageNo = 1;
  pageSize = 30;
  data = '';
  totalRecords = 0;
  logHistory = [];
  public historyData;

  ngOnInit(): void {
    this.data = this.route.snapshot.params.id;
    this.getAdminRefundStatusLogHistory(this.data)
  }

  getAdminRefundStatusLogHistory(id) {
    this.commonSevice.getData(environment.refundStatusLogHistory + "/" + id + '/' + this.pageNo + '/' + this.pageSize).subscribe(
      (res: any) => {
        console.log(res)
        this.logHistory = res.data;
        this.totalRecords = res.totalRecords;
        console.log(this.logHistory)

      });
  }

  pageChangeEvent(pageNo: number) {
    this.pageNo = pageNo
    this.getAdminRefundStatusLogHistory(this.data);
  }
}
