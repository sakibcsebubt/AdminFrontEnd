import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { CommonService } from 'src/app/shared/service/common.service';
import { NotificationService } from 'src/app/shared/service/notification.service';
import { environment } from 'src/environments/environment';
import * as moment from 'moment';

@Component({
  selector: 'app-pnrdetails',
  templateUrl: './pnrdetails.component.html',
  styleUrls: ['./pnrdetails.component.scss']
})
export class PnrdetailsComponent implements OnInit {
  public moment=moment;
  public reportList=[];
  public passengerList=[];
  public agent;
  constructor( private router: Router, private route: ActivatedRoute, private commonSevice: CommonService, private notifyService: NotificationService) { }

  ngOnInit(): void {
    this.search();
  }
  search() {
    let uniqueTransID=this.route.snapshot.paramMap.get('id');
    this.commonSevice.getData(environment.airTicketingDetails+"/"+uniqueTransID).subscribe(
      (res: any) => {
        this.reportList = res.data;
        console.log(this.reportList);
        console.log(this.reportList[0].passengerIds)
        this.passengerInfos(res.data[0].passengerIds,uniqueTransID);
        this.agentInfo(res.data[0].agentId);
      },
      error => {
        // this.notifyService.showError("Data Not Found.", "Please Try again!");
      }
    );
  }
  agentInfo(agentId){
    this.commonSevice.getData(environment.agentInfo+"/"+agentId).subscribe(
      (res: any) => {
        this.agent = res;
        console.log(this.agent)
      },
      error => {
        // this.notifyService.showError("Data Not Found.", "Please Try again!");
      }
    );
  }
  passengerInfos(ids,uniqueTransID) {
    this.commonSevice.getData(environment.passengerListByIds+"/"+ids+"/"+uniqueTransID).subscribe(
      (res: any) => {
        this.passengerList = res.passengers;
        console.log(this.passengerList)
      },
      error => {
        // this.notifyService.showError("Data Not Found.", "Please Try again!");
      }
    );
  }
  backToList() {
    this.router.navigate(['/reports/airbooking']);
  }
  calcDifferential(from, to) {
    console.log(from)
    console.log(to)
    const fromTime = this.moment(from)
    const toTime = this.moment(to)
    const ms = toTime.diff(fromTime)
    const d = this.moment.duration(ms)
    console.log(d)
    return d
  }
}
