import {Component, OnInit} from '@angular/core';
import {ActivatedRoute} from '@angular/router';
import {CommonService} from 'src/app/shared/service/common.service';
import {environment} from 'src/environments/environment';

@Component({
  selector: 'app-chart-details',
  templateUrl: './chart-details.component.html',
  styleUrls: ['./chart-details.component.scss']
})
export class ChartDetailsComponent implements OnInit {

  public chartType;
  public code;
  public reportList = [];
  pageNo = 1;
  pageSize = 30;
  totalRecords: number;

  constructor(private route: ActivatedRoute, private _commonService: CommonService) {
  }

  ngOnInit(): void {
    this.chartType = this.route.snapshot.params.chartType;
    this.code = this.route.snapshot.params.code;
    this.getReports();

  }

  getReports() {
    const data = {
      fromDate: '',
      toDate: '',
      chartType: this.chartType,
      code: this.code
    };
    const searchValue = JSON.parse(localStorage.getItem('searchValue'));
    if (searchValue) {
      data.fromDate = searchValue.fromDate;
      data.toDate = searchValue.toDate;
    }

    this._commonService.postData(environment.dashboardChartDetails + `?chartType=${this.chartType}&code=${this.code}&pageNumber=${this.pageNo}&pageSize=${this.pageSize}`, data).subscribe(
      (res: any) => {
        this.reportList = res.data;
        this.totalRecords = res.totalRecords;
        console.log(this.reportList);
      },
      (error) => {
        console.log(error);
      }
    );
  }

  pageChangeEvent(pageNo: number) {
    this.pageNo = pageNo;
    this.getReports();
  }

  customEvent(e, flag, data) {
    switch (flag) {
      case 1:
        window.open('/reports/agentinfo/' + data.bookingId, '_blank');
        break;

      case 2:
      case 3:
        window.open('/reports/ticketdetails/' + data.uniqueTransID+'/Confirmed', '_blank');
        break;

      case 4:
        window.open('/reports/invoice/' + data.uniqueTransID, '_blank');
        break;

      case 5:
        window.open('/reports/mailinvoice/' + data.uniqueTransID, '_blank');
        break;

      case 6:
        window.open('/reports/voucher/' + data.uniqueTransID, '_blank');
        break;

      case 7:
        window.open('/reports/mailvoucher/' + data.uniqueTransID, '_blank');
        break;

      case 8:
        window.open('/reports/bookingcancel/' + data.uniqueTransID, '_blank');
        break;
    }
  }
}
