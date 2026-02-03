import { Component, Input, OnInit } from '@angular/core';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
import { DatePipe } from '@angular/common';
import { CommonService } from '../../../../shared/service/common.service';
// import { FormGroup } from '@angular/forms';
import moment from 'moment';
import { ClientSettings } from 'src/settings/clientSettings';
import { SegmentGroupData } from 'src/app/components/reports/ticketdetails/ticketdetails.component';

@Component({
  selector: 'app-firsttrip-ticket',
  templateUrl: 'reissue-old-ticket-view.component.html',
  styleUrls: ['reissue-old-ticket-view.component.scss']
})
export class ReissueOldTicketViewComponent implements OnInit {


  public moment = moment;
    // public ticketInfo = [];
    // public pnrInfo = [];
    // public passengerInfo = [];
    // public segments = [];
    // public fareBreakdown = [];
    // public penalty = [];
    // public extraServices = [];
    // public partialPaymentInfo = [];
    // public serviceCharge = [];
    // public reissueHistoryDropdown = [];



    ticketInfo: any;
    pnrInfo: any;
    passengerInfo: any;
    segments: any;
    fareBreakdown: any;
    penalty: any;
    extraServices: any;
    partialPaymentInfo: any;
    serviceCharge: any;
    reissueHistoryDropdown: any;

    public reportList = [];
    public breakdownList = [];
    public agent;
    public TotalPrice = 0;
    segmentInfo = [];
    // penalty = [];
    clientInfo: any;
    client: ClientSettings = new ClientSettings();
    airlineLogoSrc = '';
    // hideFare = false;
    segmentByGroup: SegmentGroupData[] = [];
    totalPaxCount = 0;
    individualMarkup = 0;
    adtExists = false;
    infExists = false;
    cnnExists = false;
    chdExists = false;
    totalAdditionalPrice = 0;
    totalExtraBaggageCharge = 0;
    totalPenalty = 0;
    urlStatus = '';
    uniqueTransID = '';
    canceledSegmentList = [];
    canceledSegmentRefundAmount = [];
    extraService = [];
    extraServiceExists = false;
    totalExtraServiceCharge = 0;
    // partialPaymentInfo: any;
    // serviceCharge: any;
    totalServiceCharge = 0;
    // reissueHistoryDropdown: any[] = [];
    activeTabId = null;
    showModificationButtons = false;
    passengerPassportInfo: any;
  
    public config = {
      printMode: 'template',
      popupProperties: 'toolbar=yes,scrollbars=yes,resizable=yes,top=0,left=0,fullscreen=yes',
      pageTitle: '',
      stylesheets: [{ rel: 'stylesheet', href: 'https://cdn.jsdelivr.net/npm/bootstrap@5.0.2/dist/css/bootstrap.min.css' }],
      styles: ['']
    };
  
    // public changeStatusList = [];
    // public currentItem;
    // public reportForm: FormGroup;
    // public mailInvoiceForm: FormGroup;
    // public mailVoucharForm: FormGroup;
    // public changeStatusForm: FormGroup;
    // public refundForm: FormGroup;
    // public cancellationServiceCharge = 0;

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
    console.log('extraServiceExists', this.extraServiceExists);
    console.log('passengerInfo', this.passengerInfo);    
    this.SegmentByGroup();
    this.totalDiscount = 0;
    this.clientInfo = this.client.getClientInfo();
    this.fareBreakdown.forEach(item => {
      console.log(item);
      this.totalDiscount += (item.discount * item.passengerCount);
    });
    this.fareBreakdown.forEach((data) => {
      this.totalPaxCount += data.passengerCount;
      if (data.passengerType === 'ADT') {
        this.adtExists = true;
      }
      if (data.passengerType === 'CNN') {
        this.cnnExists = true;
      }
      if (data.passengerType === 'INF') {
        this.infExists = true;
      }
      if (data.passengerType === 'CHD') {
        this.chdExists = true;
      }
      // setTimeout(() => {
      //   data.passengerTypeFull = this.commonService.getPassengerType(data.passengerType, this.cnnExists, this.chdExists);

      //   this.reportList.forEach(item => {
      //     item.passengerTypeFull = this.commonService.getPassengerType(item.passengerType, this.cnnExists, this.chdExists);
      //   })
      // }, 10);
      
      // data.passengerTypeFull = this.commonService.getPassengerType(data.passengerType, this.cnnExists, this.chdExists);

      
      // this.totalServiceCharge = 0;
      // this.serviceCharge.forEach(item => {
      //   this.totalServiceCharge += item.b2BServiceCharge;
      // });
    });

    this.fareBreakdown.forEach((data) => {      
      data.passengerTypeFull = this.commonService.getPassengerType(data.passengerType, this.cnnExists, this.chdExists);
    });

    this.passengerInfo.forEach(item => {
      item.passengerTypeFull = this.commonService.getPassengerType(item.passengerType, this.cnnExists, this.chdExists);
    })

    this.totalAdditionalPrice = 0;
          this.totalExtraBaggageCharge = 0;
          this.totalPenalty = 0;
          this.TotalPrice = 0;

          this.individualMarkup = this.ticketInfo?.ticketType === 'Manual' ? (this.ticketInfo.markup / this.totalPaxCount) : 0;
          this.fareBreakdown.forEach((data) => {
            this.TotalPrice += (data?.passengerCount ?? 0) *
              ((data?.basePrice ?? 0) + (data?.tax ?? 0) + (data?.ait ?? 0) + (data?.agentAdditionalPrice ?? 0) + (data?.totalTaxCommission ?? 0)
                + this.individualMarkup + (data?.discount ?? 0));

            this.totalAdditionalPrice += ((data?.reissueCharge ?? 0) * (data?.passengerCount ?? 0));
            this.totalExtraBaggageCharge += ((data?.extraBaggageCharge ?? 0) * (data?.passengerCount ?? 0));
          });

          if (this.penalty && this.penalty.length > 0) {
            this.penalty.forEach(item => {
              this.totalAdditionalPrice += item.reissueCharge;
            });
            this.totalPenalty += this.penalty[0]?.panalty;
          }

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

  SegmentByGroup() {
    this.segmentByGroup = [];
    this.segments.forEach(data => {
      // console.log(data, 'segment')
      if (data.arrival?.includes('1900')) {
        data.arrival = null;
        data.departure = null;
      }
      const currentGroup: SegmentGroupData = this.segmentByGroup.find(x => x.group === data.groupName);
      if (currentGroup) {
        currentGroup.data.push(data);
      } else {
        const x: SegmentGroupData = new SegmentGroupData();
        x.group = data.groupName;
        x.data = [];
        x.data.push(data);
        x.canceled = this.canceledSegmentList.find(x => x.groupName === data.groupName) !== undefined;
        x.refundAmount = this.canceledSegmentRefundAmount.find(x => x.groupName === data.groupName)?.refundAmount;
        this.segmentByGroup.push(x);
      }
    });

    if (this.segmentByGroup && this.segmentByGroup.length > 0) {
      this.segmentByGroup.sort((a, b) => a.group.toString().localeCompare(b.group.toString()));
    }
  }
}
