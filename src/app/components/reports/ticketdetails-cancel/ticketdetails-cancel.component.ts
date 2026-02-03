import { Component, OnDestroy, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import * as moment from 'moment';
import { CommonService } from 'src/app/shared/service/common.service';
import { NotificationService } from 'src/app/shared/service/notification.service';
import { environment } from 'src/environments/environment';
import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';
import { NgxSpinnerService } from 'ngx-spinner';
import { ClientSettings } from '../../../../settings/clientSettings';
import { MailInvoiceComponent } from '../../modals/mail-invoice/mail-invoice.component';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { StatusChangeComponent } from '../../modals/status-change/status-change.component';
import { MailVoucherComponent } from '../../modals/mail-voucher/mail-voucher.component';
import { TicketRefundComponent } from '../../modals/ticket-refund/ticket-refund.component';
import { Subscription } from "rxjs";
import { SplitPnrComponent } from '../../modals/split-pnr/split-pnr.component';
import { RefundRequestBasicDataComponent } from '../../flight-exchange/refund/refund-request-basic/refund-request-basic.component';
import { VoidRequestBasicDataComponent } from '../../flight-exchange/void/void-request-basic/void-request-basic.component';

export class SegmentGroupData {
  group: string;
  data: any[];
}

@Component({
  selector: 'app-ticketdetails-cancel',
  templateUrl: './ticketdetails-cancel.component.html',
  styleUrls: ['./ticketdetails-cancel.component.scss']
})

export class TicketdetailsCancelComponent implements OnInit, OnDestroy {
  paramsSubscription: Subscription;

  constructor(private ngSpinner: NgxSpinnerService,
    private router: Router,
    private route: ActivatedRoute,
    private commonService: CommonService,
    private modalService: NgbModal,
    private notifyService: NotificationService) {
    this.paramsSubscription = this.route.params.subscribe(() => {
      this.search();
    });
  }

  public moment = moment;
  public reportList = [];
  public passengerList = [];
  public breakdownList = [];
  public agent;
  public TotalPrice = 0;
  ticketInfo: any;
  segmentInfo = [];
  penalty = [];
  fareBreakdown: any;
  clientInfo: any;
  client: ClientSettings = new ClientSettings();
  airlineLogoSrc = '';
  hideFare = false;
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
  uniqueTransID = '';
  urlStatus = '';
  canceledSegmentList = [];
  extraService = [];
  extraServiceExists = false;
  totalExtraServiceCharge = 0;
  serviceCharge: any;
  totalServiceCharge = 0;
  reissueHistoryDropdown: any[] = [];
  activeTabId = null;
  showModificationButtons = false;
  refundData: any;

  public config = {
    printMode: 'template',
    popupProperties: 'toolbar=yes,scrollbars=yes,resizable=yes,top=0,left=0,fullscreen=yes',
    pageTitle: '',
    stylesheets: [{ rel: 'stylesheet', href: 'https://cdn.jsdelivr.net/npm/bootstrap@5.0.2/dist/css/bootstrap.min.css' }],
    styles: ['']
  };

  ngOnInit(): void {
    this.search();
    this.clientInfo = this.client.getClientInfo();
  }

  showHistory(id) {
    this.reportList = [];
    this.ticketInfo = undefined;
    this.segmentInfo = [];
    this.penalty = [];
    this.extraService = [];
    this.serviceCharge = undefined;
    this.breakdownList = [];
    this.showModificationButtons = false;
    const target = this.reissueHistoryDropdown.find(x => x.tabId === id);
    this.search(target.current === true ? -1 : target.reissueNo, target.uniqueTransId, target.type, target.bookingId, target.tabId);
  }

  search(reissueNo = -1, uniqueTransID = this.route.snapshot.paramMap.get('id'), reissueType = 'Old', bookingId = 0, tabId = '') {
    this.uniqueTransID = uniqueTransID;
    this.urlStatus = this.route.snapshot.paramMap.get('urlStatus');
    this.commonService.getData(environment.airTicketingDetailsCancel + '/' + this.uniqueTransID + '?ReissueNo=' + reissueNo
      + '&ReissueType=' + reissueType + '&BookingId=' + bookingId)
      .subscribe((res: any) => {
        if (res.ticketInfo !== undefined) {
          this.reportList = res.passengerInfo;
          this.ticketInfo = res.ticketInfo;
          this.segmentInfo = res.segments;
          this.penalty = res.penalty;
          this.extraService = res.extraServices;
          this.serviceCharge = res.serviceCharge;
          this.makeTabs(res.reissueHistoryDropdown, reissueNo, tabId);
          this.AnyValidBaggageExists();
          this.airlineLogoSrc = 'https://tbbd-flight.s3.ap-southeast-1.amazonaws.com/airlines-logo/'
            + (this.segmentInfo ? this.segmentInfo[0].operationCarrier : '') + '.png';
          this.breakdownList = res.fareBreakdown;
          this.totalPaxCount = 0;
          this.adtExists = this.cnnExists = this.infExists = false;
          this.breakdownList.forEach((data) => {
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
            setTimeout(() => {
              data.passengerTypeFull = this.commonService.getPassengerType(data.passengerType, this.cnnExists, this.chdExists);

              this.reportList.forEach(item => {
                item.passengerTypeFull = this.commonService.getPassengerType(item.passengerType, this.cnnExists, this.chdExists);
              })
            }, 10);
          });
          this.totalServiceCharge = 0;
          this.serviceCharge.forEach(item => {
            this.totalServiceCharge += item.b2BServiceCharge;
          });
          this.reportList.sort((a, b) => {
            return a.passengerType - b.passengerType;
          });

          this.totalAdditionalPrice = 0;
          this.totalExtraBaggageCharge = 0;
          this.totalPenalty = 0;
          this.TotalPrice = 0;

          this.individualMarkup = this.ticketInfo?.ticketType === 'Manual' ? (this.ticketInfo.markup / this.totalPaxCount) : 0;
          this.breakdownList.forEach((data) => {
            console.log('data', data);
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

          this.segmentByGroup = [];
          this.segmentInfo.forEach(data => {
            const currentGroup: SegmentGroupData = this.segmentByGroup.find(x => x.group === data.groupName);
            if (currentGroup) {
              currentGroup.data.push(data);
            } else {
              const x: SegmentGroupData = new SegmentGroupData();
              x.group = data.groupName;
              x.data = [];
              x.data.push(data);
              this.segmentByGroup.push(x);
            }
          });

          if (this.segmentByGroup && this.segmentByGroup.length > 0) {
            this.segmentByGroup.sort((a, b) => a.group.toString().localeCompare(b.group.toString()));
          }
          console.log('Segment Group', this.segmentByGroup);
          console.log('Report passengerInfo list :', this.reportList);
          console.log('Report ticketInfo----- :', this.ticketInfo);
          console.log('Report segments list :', this.segmentInfo);
          if (this.ticketInfo?.agentId > 0) {
            this.agentInfo(this.ticketInfo.agentId);
          }
        } else {
          this.notifyService.showError(res.error !== undefined && res.error !== null && res.error !== '' ? res.error
            : 'No ticket found with ' + this.uniqueTransID, 'Please Try again!');
        }
      },
        () => {
          this.notifyService.showError('No ticket found with ' + this.uniqueTransID, 'Please Try again!');
        });
  }

  agentInfo(agentId) {
    this.commonService.getData(environment.agentInfo + '/' + agentId).subscribe(
      (res: any) => {
        this.agent = res;
        console.log('agent info :', this.agent);
      });
  }

  backToList() {
    this.router.navigate(['/reports/airbooking']);
  }

  public openPDF(): void {
    const DATA: any = document.getElementById('ui-view');
    html2canvas(DATA).then((canvas) => {
      const fileWidth = 208;
      const fileHeight = (canvas.height * fileWidth) / canvas.width;
      const FILEURI = canvas.toDataURL('image/png');
      const PDF = new jsPDF('p', 'mm', 'a4');
      const position = 0;
      PDF.addImage(FILEURI, 'PNG', 0, position, fileWidth, fileHeight, '', 'FAST');
      PDF.save('Ticket Details.pdf');
    });
  }

  getJsonFromString(str, type) {
    return this.commonService.GetBaggageForTicketFromString(str, type);
  }

  print() {
    document.body.innerHTML = document.getElementById('ui-view').innerHTML;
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

  onLastTicketingTimeChange() {
    const val = document.getElementById('cltt') as HTMLDataElement;
    const uniqueTransID = this.route.snapshot.paramMap.get('id');
    this.commonService.putData(environment.changeLastTicketingTime + '/' + uniqueTransID + '/' + val.value, null).subscribe(
      (res: any) => {
        if (res.isSuccess) {
          this.notifyService.showSuccess('Last Ticketing Date Updated', 'Success');
          this.search();
        }
      });
  }

  customEvent(e, flag) {
    switch (flag) {
      case 4:
        window.open('/reports/invoice/' + this.uniqueTransID, '_blank');
        break;
      case 6:
        window.open('/reports/voucher/' + this.uniqueTransID, '_blank');
        break;
      case 10: // Re-Issue
        window.open('/tickets/ticket-details-editable/' + this.uniqueTransID + '/' + 'Cancel', '_blank');
        break;
    }
  }

  openChangeStatusModal(type) {
    const modalRef = this.modalService.open(StatusChangeComponent, { size: 'md', backdrop: 'static', scrollable: true });
    modalRef.componentInstance.title = type + ' Status Change';
    modalRef.componentInstance.btnOkText = 'Save';
    modalRef.componentInstance.btnCancelText = 'Abort';
    modalRef.componentInstance.data = this.ticketInfo;
    modalRef.componentInstance.passengerInfos = this.reportList;
    modalRef.componentInstance.segmentInfos = this.segmentInfo;
    modalRef.componentInstance.urlStatus = this.urlStatus;
    modalRef.result.then(result => {
      if (result) {
        this.search();
      }
    });
  }

  openMailInvoiceModal() {
    const modalRef = this.modalService.open(MailInvoiceComponent, { size: 'md', backdrop: 'static', scrollable: true });
    modalRef.componentInstance.title = 'Mail Invoice';
    modalRef.componentInstance.btnOkText = 'Send';
    modalRef.componentInstance.btnCancelText = 'Abort';
    modalRef.componentInstance.agentInfo = this.agent;
    modalRef.componentInstance.data = this.ticketInfo;
    modalRef.componentInstance.segmentInfos = this.segmentInfo;
    modalRef.componentInstance.passengerInfos = this.reportList;

    modalRef.result.then(result => {
    });
  }

  openMailVoucherModal() {
    const modalRef = this.modalService.open(MailVoucherComponent, { size: 'md', backdrop: 'static', scrollable: true });
    modalRef.componentInstance.title = 'Mail Voucher';
    modalRef.componentInstance.btnOkText = 'Send';
    modalRef.componentInstance.btnCancelText = 'Abort';
    modalRef.componentInstance.agentInfo = this.agent;
    modalRef.componentInstance.data = this.ticketInfo;
    modalRef.componentInstance.segmentInfos = this.segmentInfo;
    modalRef.componentInstance.passengerInfos = this.reportList;

    modalRef.result.then(() => {
    });
  }

  openRefund() {
    console.log('agent when opening refund', this.agent);

    const modalRef = this.modalService.open(TicketRefundComponent, { size: 'xl', backdrop: 'static', scrollable: true });
    modalRef.componentInstance.title = 'Refund Adjustment';
    modalRef.componentInstance.btnOkText = 'Refund';
    modalRef.componentInstance.btnCancelText = 'Abort';
    modalRef.componentInstance.agentInfo = this.agent;
    modalRef.componentInstance.data = this.ticketInfo;
    modalRef.componentInstance.segmentInfos = this.segmentInfo;
    modalRef.componentInstance.passengerInfos = this.reportList;

    modalRef.result.then(result => {
      if (result) {
        this.search();
      }
    });
  }

  AnyValidBaggageExists() {
    this.extraServiceExists = false;
    this.totalExtraServiceCharge = 0;
    if (this.extraService !== undefined && this.extraService !== null) {
      this.extraService.forEach(item => {
        const target = this.reportList.find(x => x.paxId === item.fK_PaxId);
        if (target !== null && target !== undefined) {
          item.paxName = target.fullName;
          item.valid = true;
          this.totalExtraServiceCharge += item.price
          this.extraServiceExists = true;
        }
      })
    }
  }

  makeTabs(reissueHistoryDropdown, reissueNo, tabId) {
    if (this.reissueHistoryDropdown === undefined || this.reissueHistoryDropdown === null || this.reissueHistoryDropdown.length === 0) {
      this.reissueHistoryDropdown = reissueHistoryDropdown;
      this.reissueHistoryDropdown.forEach(item => {
        item.tabId = item.reissueNo + '_' + item.bookingId;
        if (item.nowVisible === true) {
          this.activeTabId = item.tabId;
          if (item.current === true) {
            this.showModificationButtons = true;
          }
        }
      });
    } else {
      this.reissueHistoryDropdown.forEach(item => {
        if ((item.tabId === tabId) || reissueNo === -1) {
          this.activeTabId = item.tabId;
          item.nowVisible = true;
          if (item.current === true) {
            this.showModificationButtons = true;
          } else {
            this.showModificationButtons = false;
          }
        } else {
          item.nowVisible = false;
        }
      });
    }
  }


  OpenSplitPNR() {
    const modalRef = this.modalService.open(SplitPnrComponent, {
      size: 'xl',
      backdrop: 'static',
      scrollable: true
    });
    modalRef.componentInstance.btnOkText = 'Submit';
    modalRef.componentInstance.btnCancelText = 'Abort';
    modalRef.componentInstance.ticketInfo = this.ticketInfo;
    modalRef.componentInstance.passengerInfo = this.reportList;
    modalRef.componentInstance.cnnExists = this.cnnExists;
    modalRef.componentInstance.chdExists = this.chdExists;
    modalRef.result.then((result) => {
      if (result) {
        this.search();
      }
    });
  }

  openRefundData() {
    const modalRef = this.modalService.open(RefundRequestBasicDataComponent, {
      size: 'xl',
      backdrop: 'static',
      scrollable: true
    });
    modalRef.componentInstance.uniqueTransID = this.uniqueTransID;
  }
  openVoidData() {
    const modalRef = this.modalService.open(VoidRequestBasicDataComponent, {
      size: 'xl',
      backdrop: 'static',
      scrollable: true
    });
    modalRef.componentInstance.uniqueTransID = this.uniqueTransID;
  }


  ngOnDestroy() {
    this.paramsSubscription.unsubscribe();
  }
}
