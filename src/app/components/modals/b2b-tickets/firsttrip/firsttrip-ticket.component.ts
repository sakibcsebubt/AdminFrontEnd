import { Component, Input, OnInit } from '@angular/core';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
import { DatePipe } from '@angular/common';
import { CommonService } from '../../../../shared/service/common.service';

@Component({
  selector: 'app-firsttrip-ticket',
  templateUrl: 'firsttrip-ticket.component.html',
  styleUrls: ['firsttrip-ticket.component.scss']
})
export class FirsttripTicketComponent implements OnInit {

  @Input() title: string;
  @Input() ticketInfo: any;
  @Input() segmentByGroup: any;
  @Input() segmentInfo: any;
  @Input() reportList: any;
  @Input() breakdownList: any;
  @Input() clientInfo: any;
  @Input() adtExists: any;
  @Input() infExists: any;
  @Input() cnnExists: any;
  @Input() chdExists: any;
  @Input() individualMarkup: any;
  @Input() penalty: any;
  @Input() totalPenalty: any;
  @Input() TotalPrice: any;
  @Input() totalAdditionalPrice: any;
  @Input() extraService: any;
  @Input() extraServiceExists: any;
  @Input() totalExtraServiceCharge: any;
  @Input() totalServiceCharge: any;

  hideFare = false;
  invoiceFare = false;
  totalDiscount = 0;

  constructor(
    private activeModal: NgbActiveModal,
    private datePipe: DatePipe,
    private commonService: CommonService
  ) {
  }

  ngOnInit(): void {
    console.log('extraServiceExists', this.extraServiceExists)
    this.totalDiscount = 0;
    this.breakdownList.forEach(item => {
      console.log(item);
      this.totalDiscount += (item.discount * item.passengerCount);
    });
    console.log('totalDiscount', this.totalDiscount);
  }

  public decline() {
    this.activeModal.close(false);
  }

  print() {
    document.body.innerHTML = document.getElementById('ui-view-popup').innerHTML;
    window.print();
    location.reload();
  }

  ImageLoadFailed() {
    (document.getElementById('agent-logo') as HTMLImageElement).src = this.clientInfo?.logoName;
  }

  GetAirlineLogoSrc(code) {
    return 'https://tbbd-flight.s3.ap-southeast-1.amazonaws.com/airlines-logo/'
      + code + '.png';
  }

  getJsonFromString(str, type) {
    return this.commonService.GetBaggageForTicketFromString(str, type);
  }
}
