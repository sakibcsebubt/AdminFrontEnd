import {Component, OnInit} from '@angular/core';
import {ActivatedRoute, Router} from '@angular/router';
import {CommonService} from 'src/app/shared/service/common.service';
import {environment} from 'src/environments/environment';

@Component({
  selector: 'app-chart-seemore',
  templateUrl: './chart-seemore.component.html',
  styleUrls: ['./chart-seemore.component.scss']
})
export class ChartSeemoreComponent implements OnInit {
  public reportList = [];
  public chartType;
  pageNo = 1;
  pageSize = 30;
  totalRecords: number;

  constructor(private router: Router,
              private route: ActivatedRoute,
              private _commonService: CommonService) {
  }

  ngOnInit(): void {
    this.chartType = this.route.snapshot.params.chartType;
    this.getReports();
  }

  pageChangeEvent(pageNo: number) {
    this.pageNo = pageNo;
    this.getReports();
  }

  chartDetails(chartType, code) {
    if (chartType === 'airline') {
      this.router.navigate(['/dashboard/airline-wise-sales-report/' + '/' + code]);
    } else {
      this.router.navigate(['/dashboard/chart-details/' + chartType + '/' + code]);
    }
  }

  getReports() {
    const data = {
      agentId: 0,
      fromDate: '',
      toDate: '',
      isAll: true
    };

    const searchValue = JSON.parse(localStorage.getItem('searchValue'));
    if (searchValue) {
      data.fromDate = searchValue.fromDate;
      data.toDate = searchValue.toDate;
    }

    if (this.chartType === 'airline') {
      this._commonService.postData(environment.dashboardHighestTicktedAirlines + `?pageNumber=${this.pageNo}&pageSize=${this.pageSize}`, data).subscribe(
        (res: any) => {
          this.reportList = res.data;
          this.totalRecords = res.totalRecords;
        },
        (error) => {
          console.log(error);
        }
      );
    }
    if (this.chartType === 'agent') {
      this._commonService.postData(environment.dashboardHighestTicktedAgents + `?pageNumber=${this.pageNo}&pageSize=${this.pageSize}`, data).subscribe(
        (res: any) => {
          this.reportList = res.data;
          this.totalRecords = res.totalRecords;
        },
        (error) => {
          console.log(error);
        }
      );
    }
    if (this.chartType === 'segment') {
      this._commonService.postData(environment.dashboardHighestTicktedSegments + `?pageNumber=${this.pageNo}&pageSize=${this.pageSize}`, data).subscribe(
        (res: any) => {
          this.reportList = res.data;
          this.totalRecords = res.totalRecords;
        },
        (error) => {
          console.log(error);
        }
      );
    }
    if (this.chartType === 'zone') {
      this._commonService.postData(environment.dashboardHighestSellingZones + `?pageNumber=${this.pageNo}&pageSize=${this.pageSize}`, data).subscribe(
        (res: any) => {
          this.reportList = res.data;
          this.totalRecords = res.totalRecords;
        },
        (error) => {
          console.log(error);
        }
      );
    }
    if (this.chartType === 'topup') {
      this._commonService.postData(environment.dashboardHighestTopupAgents + `?pageNumber=${this.pageNo}&pageSize=${this.pageSize}`, data).subscribe(
        (res: any) => {
          this.reportList = res.data;
          this.totalRecords = res.totalRecords;
        },
        (error) => {
          console.log(error);
        }
      );
    }
    if (this.chartType === 'supplier') {
      this._commonService.postData(environment.dashboardHighestTicketedSegmetsApiwise + `?pageNumber=${this.pageNo}&pageSize=${this.pageSize}`, data).subscribe(
        (res: any) => {
          this.reportList = res.data;
          this.totalRecords = res.totalRecords;
        },
        (error) => {
          console.log(error);
        }
      );
    }
  }
}
