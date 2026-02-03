import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { CommonService } from 'src/app/shared/service/common.service';
import { NotificationService } from 'src/app/shared/service/notification.service';
import { environment } from 'src/environments/environment';

@Component({
  selector: 'app-agentinfo',
  templateUrl: './agentinfo.component.html',
  styleUrls: ['./agentinfo.component.scss']
})
export class AgentinfoComponent implements OnInit {
  public reportList=[];
  constructor( private router: Router, private route: ActivatedRoute, private commonSevice: CommonService, private notifyService: NotificationService) { }

  ngOnInit(): void {
    this.search();
  }
  search() {
    let sendObj={BookingId:this.route.snapshot.paramMap.get('id')??"0"};
    this.commonSevice.postData(environment.airbookingreportList, sendObj).subscribe(
      (res: any) => {
        this.reportList = res;
        console.log(this.reportList)
      },
      error => {
        // this.notifyService.showError("Data Not Found.", "Please Try again!");
      }
    );
  }
  backToList() {
    this.router.navigate(['/reports/airbooking']);
  }
}
