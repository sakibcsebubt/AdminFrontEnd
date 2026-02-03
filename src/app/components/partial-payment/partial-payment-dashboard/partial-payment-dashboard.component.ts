import {Component, Input, OnInit} from '@angular/core';
import {CommonService} from "../../../shared/service/common.service";
import {NotificationService} from "../../../shared/service/notification.service";
import {environment} from "../../../../environments/environment";
import {Router} from "@angular/router";

@Component({
  selector: 'app-partial-payment-dashboard',
  templateUrl: 'partial-payment-dashboard.component.html',
  styleUrls: ['partial-payment-dashboard.component.scss']
})
export class PartialPaymentDashboardComponent implements OnInit {

  isCollapsed = true;
  upcomingDayRange = 3;
  basicInfo: any;
  dueTodayAmount = null;
  dueTodayBAmount = null;
  dueUpcomingAmount = null;
  dueUpcomingBAmount = null;
  dueExpiredAmount = null;
  dueExpiredBAmount = null;
  totalUnpaidAmount = null;
  totalUnpaidAmountB = null;
  agentId = null;
  agentList = [];
  oldAgentId;
  OldUpcomingDayRange;

  constructor(
    private commonService: CommonService,
    private notifyService: NotificationService,
    private router: Router
  ) {
    this.getAgentList();
  }

  ngOnInit(): void {
    this.search();
  }

  getDashboardInfo() {
    let url = environment.partialPaymentDashboardInfo + '?upcomingDayCount=' + this.upcomingDayRange;
    if (this.agentId !== null) {
      url += '&agentId=' + this.agentId;
    }
    this.commonService.getData(url)
      .subscribe((res: any) => {
        if (res.isSuccess === true) {
          this.basicInfo = res.data;
          this.dueTodayAmount = this.GetSomething(this.basicInfo.paymentDueTodayAmount, 1);
          this.dueTodayBAmount = this.GetSomething(this.basicInfo.paymentDueTodayAmount, 2);
          this.dueUpcomingAmount = this.GetSomething(this.basicInfo.paymentDueUpcomingAmount, 1);
          this.dueUpcomingBAmount = this.GetSomething(this.basicInfo.paymentDueUpcomingAmount, 2);
          this.dueExpiredAmount = this.GetSomething(this.basicInfo.paymentDueExpiredAmount, 1);
          this.dueExpiredBAmount = this.GetSomething(this.basicInfo.paymentDueExpiredAmount, 2);
          this.totalUnpaidAmount = this.GetSomething(this.basicInfo.totalUnpaidAmount, 1);
          this.totalUnpaidAmountB = this.GetSomething(this.basicInfo.totalUnpaidAmount, 2);
          this.oldAgentId = this.agentId;
          this.OldUpcomingDayRange = this.upcomingDayRange;
        } else {
          this.notifyService.showError(res.message, 'Fail');
        }
      }, () => {
        this.notifyService.showError('Something Went Wrong', 'Error');
      });
  }

  setUpComingDay(day) {
    this.upcomingDayRange = day;
  }

  clear() {
    this.upcomingDayRange = 3;
    this.agentId = null;
  }

  search() {
    this.getDashboardInfo();
  }

  GetSomething(a, flag: 1 | 2) {
    const val = this.commonService.manageShortNumberTransform(a).replace(',', '');
    if (isNaN(val.substring(val.length - 1, val.length))) {
      return flag === 1 ? (Number(val.substring(0, val.length - 1))) : (val.substring(val.length - 1, val.length));
    } else {
      return flag === 1 ? Number(val) : '';
    }
  }

  goToDuePayment(status) {
    this.router.navigate(['/partial-payment/due-payment', status, this.agentId ?? 0, this.upcomingDayRange])
  }

  goToApproveList() {
    this.router.navigate(['/partial-payment/application', 'Approved'])
  }

  getAgentList() {
    this.commonService.getData(environment.agentinfoDrpodownList).subscribe(
      (res: any) => {
        this.agentList = res;
      },
    );
  }

  getAgentName() {
    return this.agentList.find(x => x.id === this.oldAgentId)?.name;
  }
}
