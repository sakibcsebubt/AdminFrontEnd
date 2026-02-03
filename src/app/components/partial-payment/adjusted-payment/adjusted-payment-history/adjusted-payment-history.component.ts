import {Component, Input, OnInit} from '@angular/core';
import {CommonService} from 'src/app/shared/service/common.service';
import {environment} from 'src/environments/environment';
import {NotificationService} from "../../../../shared/service/notification.service";
import {NgbActiveModal} from "@ng-bootstrap/ng-bootstrap";

@Component({
  selector: 'app-adjusted-payment-history',
  templateUrl: 'adjusted-payment-history.component.html',
  styleUrls: ['adjusted-payment-history.component.scss']
})
export class AdjustedPaymentHistoryComponent implements OnInit {

  @Input() data;

  history: any[] = [];
  showingFor = '';

  constructor(
    public commonService: CommonService,
    public notifyService: NotificationService,
    private activeModal: NgbActiveModal
  ) {
  }

  ngOnInit(): void {
    console.log(this.data);
    this.getList();
    this.showingFor = `Agent: ${this.data.agentName} (${this.data.airlineCode}) | BookingId: ${this.data.uniqueTransId} | PNR: ${this.data.pnr}`;
  }

  getList() {
    this.commonService.getData(environment.partialPaymentHistory + `?bookingId=${this.data.bookingId}`)
      .subscribe((res: any) => {
        if (res.isSuccess === true) {
          this.history = res.data;
        } else {
          this.notifyService.showError('Something Went Wrong', 'Fail');
        }
      }, () => {
        this.notifyService.showError('Something Went Wrong', 'Error');
      })
  }

  public decline() {
    this.activeModal.close(false);
  }
}
