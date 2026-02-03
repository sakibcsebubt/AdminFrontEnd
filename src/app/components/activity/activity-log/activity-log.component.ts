import { Component, OnInit } from '@angular/core';
import { CommonService } from 'src/app/shared/service/common.service';
import { environment } from 'src/environments/environment';
import { ActivityLog } from '../models/activity-log.model';
import moment from 'moment';
import { FormControl, FormGroup } from '@angular/forms';
import { DatePipe } from '@angular/common';
import {
  animate,
  state,
  style,
  transition,
  trigger,
} from '@angular/animations';

@Component({
  selector: 'app-activity-log',
  templateUrl: './activity-log.component.html',
  styleUrls: ['./activity-log.component.scss'],
  animations: [
    trigger('enterAnimation', [
      transition(':enter', [
        style({ transform: 'scaleY(0)', opacity: 0 }),
        animate('400ms', style({ transform: 'scaleY(1)', opacity: 1 })),
      ]),
      transition(':leave', [
        style({ transform: 'scaleY(1)', opacity: 1 }),
        animate('400ms', style({ transform: 'scaleY(0)', opacity: 0 })),
      ]),
    ]),
  ],
})
export class ActivityLogComponent implements OnInit {
  public activityLogs: ActivityLog[] = [];
  public userList = [];
  public isActivityLogVisible: boolean[];
  public adminEmails = ['techadmin@email.com', 'technonextota@gmail.com'];

  public searchForm = new FormGroup({
    userId: new FormControl(null),
    fromDate: new FormControl(null),
    toDate: new FormControl(null),
  });

  constructor(
    private commonService: CommonService,
    private datePipe: DatePipe
  ) {}

  ngOnInit(): void {
    this.getAgentList();

    // Initally load 30 days of data
    this.setDate(29);
    this.getActivityLogs();
  }

  getActivityLogs(): void {
    this.commonService
      .getDataUsingModel(environment.getActivityLogs, this.searchForm.value)
      .subscribe((res: any) => {
        if (res && res.isSuccess) {
          this.activityLogs = res.data;
          this.isActivityLogVisible = new Array(this.activityLogs.length).fill(
            true
          );
        }
      });
  }

  getAgentList(): void {
    const userEmail = JSON.parse(localStorage.getItem('authModel'))?.email;

    if(userEmail) {
    this.commonService
      .getData(environment.activityLogUserDropdown)
      .subscribe((res: any) => {
        if(this.adminEmails.includes(userEmail)) {
          this.userList = res;
        } else {
          this.userList = res.filter(u => !this.adminEmails.includes(u.email));
        }
      });
    }
  }

  setDate(day): void {
    this.searchForm.patchValue({
      fromDate: this.datePipe.transform(
        new Date().setDate(new Date().getDate() - Number(day)),
        'yyyy-MM-dd'
      ),
      toDate: this.datePipe.transform(new Date(), 'yyyy-MM-dd'),
    });

    this.getActivityLogs();
  }

  clearForm(): void {
    this.searchForm.reset();
  }

  search(): void {
    this.getActivityLogs();
  }

  toggleEventVisibility(eventIndex: number): void {
    this.isActivityLogVisible[eventIndex] =
      !this.isActivityLogVisible[eventIndex];
  }

  isToday(date: Date): boolean {
    // Required for dates fetched from the API
    date = new Date(date);

    const today = new Date();

    return (
      date.getDate() === today.getDate() &&
      date.getMonth() === today.getMonth() &&
      date.getFullYear() === today.getFullYear()
    );
  }

  getTimeFromDate(date: Date): string {
    date = new Date(date);

    return moment(date).format('hh:mm:ss A');
  }
}
