import { Injectable } from '@angular/core';
import { max } from 'rxjs/operators';
import {NotificationService} from 'src/app/shared/service/notification.service';

@Injectable({
  providedIn: 'root'
})
export class DataValidationService {

  constructor(
    private notifyService: NotificationService,
  ) { }

  private maxDateFilter = 95;

  InvalidDateError(){
    this.notifyService.showWarning('Date range can not greater than '+this.maxDateFilter+' days.', 'Error!');
  }

  DateDifference(startDate, endDate): boolean {
    const fromDate: Date = new Date(startDate);
    const toDate: Date = new Date(endDate);
    const differenceInMilliseconds = toDate.getTime() - fromDate.getTime();
    const differenceInDays = Math.floor(differenceInMilliseconds / (1000 * 60 * 60 * 24));

    if(differenceInDays > this.maxDateFilter || !startDate || !endDate){
      return false;
    }
      
    return true;
  }

}
