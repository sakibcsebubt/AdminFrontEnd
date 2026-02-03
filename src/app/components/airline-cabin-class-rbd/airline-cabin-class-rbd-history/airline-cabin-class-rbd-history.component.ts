import {Component, Input, OnInit} from '@angular/core';
import {CommonService} from 'src/app/shared/service/common.service';
import {environment} from 'src/environments/environment';
import {NgbActiveModal} from "@ng-bootstrap/ng-bootstrap";
import { NotificationService } from 'src/app/shared/service/notification.service';

@Component({
  selector: 'app-airline-cabin-class-rbd-history',
  templateUrl: 'airline-cabin-class-rbd-history.component.html'
})
export class AirlineCabinClassRbdHistoryComponent implements OnInit {

  @Input() rbdId;

  history: any[] = [];

  constructor(
    public commonService: CommonService,
    public notifyService: NotificationService,
    private activeModal: NgbActiveModal
  ) {
  }

  ngOnInit(): void {
    this.getList();
  }

  getList() {
    this.commonService.getData(environment.airline_cabin_class_rbd_history + `?id=${this.rbdId}`)
      .subscribe((res: any) => {
        if (res.isSuccess === true) {
          this.history = res.data;
        } else {
          this.notifyService.showError(res.message, 'Fail');
        }
      }, () => {
        this.notifyService.showError('Something Went Wrong', 'Error');
      })
  }

  public decline() {
    this.activeModal.close(false);
  }
}
