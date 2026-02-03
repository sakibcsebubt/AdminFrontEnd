import { Component, OnDestroy, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import * as moment from 'moment';
import { CommonService } from 'src/app/shared/service/common.service';
import { NotificationService } from 'src/app/shared/service/notification.service';
import { environment } from 'src/environments/environment';
import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';
import { ClientSettings } from '../../../../settings/clientSettings';
import { FormGroup } from '@angular/forms';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { StatusChangeComponent } from '../../modals/status-change/status-change.component';
import { MailInvoiceComponent } from '../../modals/mail-invoice/mail-invoice.component';
import { MailVoucherComponent } from '../../modals/mail-voucher/mail-voucher.component';
import { TicketRefundComponent } from '../../modals/ticket-refund/ticket-refund.component';
import { ProcessTicketComponent } from '../../modals/process-ticket/process-ticket.component';
import { StatusReasonComponent } from '../../modals/ststus-reason/status-reason.component';
import { FirsttripTicketComponent } from '../../modals/b2b-tickets/firsttrip/firsttrip-ticket.component';
import { PartialRefundComponent } from '../../modals/partial-refund/partial-refund.component';
import { SplitPnrComponent } from '../../modals/split-pnr/split-pnr.component';
import { Subscription } from 'rxjs';
import { ProcessTicketDirectComponent } from '../../modals/process-ticket-direct/process-ticket-direct.component';
import { RefundRequestBasicDataComponent } from '../../flight-exchange/refund/refund-request-basic/refund-request-basic.component';
import { VoidRequestBasicDataComponent } from '../../flight-exchange/void/void-request-basic/void-request-basic.component';

export class SegmentGroupData {
  group: string;
  data: any[];
  canceled: boolean;
  refundAmount: number;
}

@Component({
  selector: 'app-ticketdetails',
  templateUrl: './ticketdetails.component.html',
  styleUrls: ['./ticketdetails.component.scss'],
})
export class TicketdetailsComponent implements OnInit, OnDestroy {
  paramsSubscription: Subscription;

  constructor(
    private router: Router,
    private route: ActivatedRoute,
    private commonService: CommonService,
    private modalService: NgbModal,
    private notifyService: NotificationService
  ) {}

  public moment = moment;
  public reportList = [];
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
  urlStatus = '';
  uniqueTransID = '';
  canceledSegmentList = [];
  canceledSegmentRefundAmount = [];
  extraService = [];
  extraServiceExists = false;
  totalExtraServiceCharge = 0;
  partialPaymentInfo: any;
  serviceCharge: any;
  totalServiceCharge = 0;
  reissueHistoryDropdown: any[] = [];
  activeTabId = null;
  showModificationButtons = false;
  passengerPassportInfo: any;
  comboSegmentInfo: any[] = [];

  printCombos: boolean = true;

  public config = {
    printMode: 'template',
    popupProperties:
      'toolbar=yes,scrollbars=yes,resizable=yes,top=0,left=0,fullscreen=yes',
    pageTitle: '',
    stylesheets: [
      {
        rel: 'stylesheet',
        href: 'https://cdn.jsdelivr.net/npm/bootstrap@5.0.2/dist/css/bootstrap.min.css',
      },
    ],
    styles: [''],
  };

  public changeStatusList = [];
  public currentItem;
  public reportForm: FormGroup;
  public mailInvoiceForm: FormGroup;
  public mailVoucharForm: FormGroup;
  public changeStatusForm: FormGroup;
  public refundForm: FormGroup;
  public cancellationServiceCharge = 0;

  ngOnInit(): void {
    this.paramsSubscription = this.route.params.subscribe(() => {
      this.search();
    });
    this.clientInfo = this.client.getClientInfo();
  }

  showHistory(id) {
    this.reportList = [];
    this.ticketInfo = undefined;
    this.segmentInfo = [];
    this.penalty = [];
    this.extraService = [];
    this.partialPaymentInfo = undefined;
    this.serviceCharge = undefined;
    this.breakdownList = [];
    this.showModificationButtons = false;
    const target = this.reissueHistoryDropdown.find((x) => x.tabId === id);
    this.search(
      target.current === true ? -1 : target.reissueNo,
      target.uniqueTransId,
      target.type,
      target.bookingId,
      target.tabId
    );
  }

  openApiInfoStatusLogHistory(content: any) {
    this.commonService
      .getData(environment.passengerDocumentList + '/' + this.uniqueTransID)
      .subscribe(
        (response) => {
          this.passengerPassportInfo = response;
          this.modalService
            .open(content, { size: 'xl', ariaLabelledBy: 'modal-basic-title' })
            .result.then(
              () => {},
              () => {}
            );
        },
        (error) => {
          console.error('API Error:', error);
        }
      );
  }

  search(
    reissueNo = -1,
    uniqueTransID = this.route.snapshot.paramMap.get('id'),
    reissueType = 'Old',
    bookingId = 0,
    tabId = ''
  ) {
    this.uniqueTransID = uniqueTransID;
    this.urlStatus = this.route.snapshot.paramMap.get('urlStatus');
    const statusToSend =
      this.urlStatus === 'Issued'
        ? 'Confirmed'
        : this.urlStatus === 'Cancel'
        ? 'Cancelled'
        : this.urlStatus;
    this.commonService
      .getData(
        environment.airTicketingDetails +
          '/' +
          this.uniqueTransID +
          '/' +
          statusToSend +
          '?ReissueNo=' +
          reissueNo +
          '&ReissueType=' +
          reissueType +
          '&BookingId=' +
          bookingId
      )
      .subscribe(
        (res: any) => {
          if (res.ticketInfo !== undefined) {
            this.reportList = res.passengerInfo;

            console.log('Passenger list', this.reportList);
            this.ticketInfo = res.ticketInfo;
            this.segmentInfo = res.segments;
            this.penalty = res.penalty;
            this.extraService = res.extraServices;
            this.partialPaymentInfo = res.partialPaymentInfo;
            this.serviceCharge = res.serviceCharge;
            this.comboSegmentInfo = res.comboSegmentInfo;
            this.makeTabs(res.reissueHistoryDropdown, reissueNo, tabId);
            this.AnyValidBaggageExists();

            this.GetCanceledSegmentList(this.ticketInfo.uniqueTransID);
            this.breakdownList = res.fareBreakdown;
            this.airlineLogoSrc =
              'https://tbbd-flight.s3.ap-southeast-1.amazonaws.com/airlines-logo/' +
              (this.segmentInfo ? this.segmentInfo[0].operationCarrier : '') +
              '.png';
            this.totalPaxCount = 0;
            this.adtExists =
              this.cnnExists =
              this.infExists =
              this.chdExists =
                false;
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
                data.passengerTypeFull = this.commonService.getPassengerType(
                  data.passengerType,
                  this.cnnExists,
                  this.chdExists
                );

                this.reportList.forEach((item) => {
                  item.passengerTypeFull = this.commonService.getPassengerType(
                    item.passengerType,
                    this.cnnExists,
                    this.chdExists
                  );
                });
              }, 10);

              this.totalServiceCharge = 0;
              this.serviceCharge.forEach((item) => {
                this.totalServiceCharge += item.b2BServiceCharge;
              });
            });
            this.reportList.sort((a, b) => {
              return a.passengerType - b.passengerType;
            });

            this.totalAdditionalPrice = 0;
            this.totalExtraBaggageCharge = 0;
            this.totalPenalty = 0;
            this.TotalPrice = 0;

            this.individualMarkup =
              this.ticketInfo?.ticketType === 'Manual'
                ? this.ticketInfo.markup / this.totalPaxCount
                : 0;
            this.breakdownList.forEach((data) => {
              this.TotalPrice +=
                (data?.passengerCount ?? 0) *
                ((data?.basePrice ?? 0) +
                  (data?.tax ?? 0) +
                  (data?.ait ?? 0) +
                  (data?.agentAdditionalPrice ?? 0) +
                  (data?.totalTaxCommission ?? 0) +
                  this.individualMarkup +
                  (data?.discount ?? 0));

              this.totalAdditionalPrice +=
                (data?.reissueCharge ?? 0) * (data?.passengerCount ?? 0);
              this.totalExtraBaggageCharge +=
                (data?.extraBaggageCharge ?? 0) * (data?.passengerCount ?? 0);
            });

            if (this.penalty && this.penalty.length > 0) {
              this.penalty.forEach((item) => {
                this.totalAdditionalPrice += item.reissueCharge;
              });
              this.totalPenalty += this.penalty[0]?.panalty;
            }
            this.SegmentByGroup();

            if (this.ticketInfo.agentId > 0) {
              this.agentInfo(this.ticketInfo.agentId);
            }
          } else {
            this.notifyService.showError(
              res.error !== undefined && res.error !== null && res.error !== ''
                ? res.error
                : 'No ticket found with ' + this.uniqueTransID,
              'Please Try again!'
            );
          }

          console.log(this.comboSegmentInfo);
          console.log(this.segmentInfo);
          console.log(res);
        },
        () => {
          this.notifyService.showError(
            'No ticket found with ' + this.uniqueTransID,
            'Please Try again!'
          );
        }
      );
  }

  agentInfo(agentId) {
    if (!(this.agent !== undefined && this.agent !== null)) {
      this.commonService
        .getData(environment.agentInfo + '/' + agentId)
        .subscribe((res: any) => {
          this.agent = res;
        });
    }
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
      PDF.addImage(
        FILEURI,
        'PNG',
        0,
        position,
        fileWidth,
        fileHeight,
        '',
        'FAST'
      );
      PDF.save('Ticket Details.pdf');
    });
  }

  getJsonFromString(str, type) {
    return this.commonService.GetBaggageForTicketFromString(str, type);
  }

  print() {
    this.printCombos = false;
    setTimeout(() => {
      document.body.innerHTML = document.getElementById('ui-view').innerHTML;
      window.print();
      location.reload();
    }, 100);
  }

  ImageLoadFailed() {
    (document.getElementById('agent-logo') as HTMLImageElement).src =
      this.clientInfo?.logoName;
  }

  GetAirlineLogoSrc(code) {
    return 'https://tbbd-flight.s3.ap-southeast-1.amazonaws.com/airlines-logo/'
      + code + '.png';
  }

  convertToISO(dateString: string | null | undefined): string | null {
    if (!dateString) return null;
    const parts = dateString.split(/[/\s:]+/);
    if (parts.length < 5) return null;
  
    const [day, month, year, hours, minutes] = parts;
    return `${year}-${month.padStart(2, '0')}-${day.padStart(2, '0')}T${hours.padStart(2, '0')}:${minutes.padStart(2, '0')}`;
  }
  

  onLastTicketingTimeChange() {

    const val = document.getElementById('cltt') as HTMLDataElement;
    const inputDateTime = new Date(val.value);
    const currentDateTime = new Date();
    if(inputDateTime < currentDateTime){
      this.notifyService.showError("Last Ticketing Time must be greater or equal to Booking Date.", "Date Update Failed");
    }
    else{
      
      const uniqueTransID = this.route.snapshot.paramMap.get('id');
      this.commonService.putData(environment.changeLastTicketingTime + '/' + uniqueTransID + '/' + val.value, null).subscribe(
        (res: any) => {
          if (res.isSuccess) {
            this.notifyService.showSuccess(res.message, 'Success');
            this.search();
          }
          else{
            this.notifyService.showError(res.message, "Date Update Failed");      
          }
        });
    }
  }


  openChangeStatusModal(type) {
    const modalRef = this.modalService.open(StatusChangeComponent, {
      size: 'md',
      backdrop: 'static',
      scrollable: true,
    });
    modalRef.componentInstance.title = type + ' Status Change';
    modalRef.componentInstance.btnOkText = 'Save';
    modalRef.componentInstance.btnCancelText = 'Abort';
    modalRef.componentInstance.data = this.ticketInfo;
    modalRef.componentInstance.passengerInfos = this.reportList;
    modalRef.componentInstance.segmentInfos = this.segmentInfo;
    modalRef.result.then((result) => {
      if (result) {
        this.search();
      }
    });
  }

  openMailInvoiceModal() {
    const modalRef = this.modalService.open(MailInvoiceComponent, {
      size: 'md',
      backdrop: 'static',
      scrollable: true,
    });
    modalRef.componentInstance.title = 'Mail Invoice';
    modalRef.componentInstance.btnOkText = 'Send';
    modalRef.componentInstance.btnCancelText = 'Abort';
    modalRef.componentInstance.agentInfo = this.agent;
    modalRef.componentInstance.data = this.ticketInfo;
    modalRef.componentInstance.segmentInfos = this.segmentInfo;
    modalRef.componentInstance.passengerInfos = this.reportList;

    modalRef.result.then((result) => {
      if (result) {
      }
    });
  }

  openMailVoucherModal() {
    const modalRef = this.modalService.open(MailVoucherComponent, {
      size: 'md',
      backdrop: 'static',
      scrollable: true,
    });
    modalRef.componentInstance.title = 'Mail Voucher';
    modalRef.componentInstance.btnOkText = 'Send';
    modalRef.componentInstance.btnCancelText = 'Abort';
    modalRef.componentInstance.agentInfo = this.agent;
    modalRef.componentInstance.data = this.ticketInfo;
    modalRef.componentInstance.segmentInfos = this.segmentInfo;
    modalRef.componentInstance.passengerInfos = this.reportList;

    modalRef.result.then((result) => {
      if (result) {
      }
    });
  }

  openRefund() {
    const modalRef = this.modalService.open(TicketRefundComponent, {
      size: 'xl',
      backdrop: 'static',
      scrollable: true,
    });
    modalRef.componentInstance.title = 'Refund Adjustment';
    modalRef.componentInstance.btnOkText = 'Refund';
    modalRef.componentInstance.btnCancelText = 'Abort';
    modalRef.componentInstance.agentInfo = this.agent;
    modalRef.componentInstance.data = this.ticketInfo;
    modalRef.componentInstance.segmentInfos = this.segmentInfo;
    modalRef.componentInstance.passengerInfos = this.reportList;

    modalRef.result.then((result) => {
      if (result) {
        this.search();
      }
    });
  }

  openProcessTicket() {
    let modalRef: any;
    if (
      this.ticketInfo?.pnr === null ||
      this.ticketInfo?.pnr === undefined ||
      this.ticketInfo?.pnr.trim() === ''
    ) {
      modalRef = this.modalService.open(ProcessTicketDirectComponent, {
        size: 'lg',
        backdrop: 'static',
        scrollable: true,
      });
    } else {
      modalRef = this.modalService.open(ProcessTicketComponent, {
        size: 'lg',
        backdrop: 'static',
        scrollable: true,
      });
    }
    modalRef.componentInstance.title = 'Process Ticket';
    modalRef.componentInstance.btnOkText = 'Submit';
    modalRef.componentInstance.btnCancelText = 'Abort';
    modalRef.componentInstance.passengerList = this.reportList;
    modalRef.componentInstance.pnr = this.ticketInfo.pnr;
    modalRef.componentInstance.isPaid = this.ticketInfo.isPaid;
    modalRef.result.then((result) => {
      if (result) {
        this.search();
      }
    });
  }

  openStatusReason() {
    const modalRef = this.modalService.open(StatusReasonComponent, {
      size: 'md',
      backdrop: 'static',
      scrollable: true,
    });
    modalRef.componentInstance.title = `Reason Of Failure For ${this.ticketInfo.uniqueTransID}`;
    modalRef.componentInstance.btnOkText = 'Ok';
    modalRef.componentInstance.reason = this.ticketInfo?.statusReason;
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
        window.open(
          '/tickets/ticket-details-editable/' +
            this.uniqueTransID +
            '/' +
            this.urlStatus,
          '_blank'
        );
        break;
    }
  }

  OpenB2BTicket() {
    const modalRef = this.modalService.open(FirsttripTicketComponent, {
      size: 'xl',
      backdrop: 'static',
      scrollable: true,
    });
    modalRef.componentInstance.title = 'B2B Ticket View';
    modalRef.componentInstance.ticketInfo = this.ticketInfo;
    modalRef.componentInstance.segmentByGroup = this.segmentByGroup;
    modalRef.componentInstance.reportList = this.reportList;
    modalRef.componentInstance.breakdownList = this.breakdownList;
    modalRef.componentInstance.clientInfo = this.clientInfo;
    modalRef.componentInstance.segmentInfo = this.segmentInfo;
    modalRef.componentInstance.adtExists = this.adtExists;
    modalRef.componentInstance.infExists = this.infExists;
    modalRef.componentInstance.cnnExists = this.cnnExists;
    modalRef.componentInstance.chdExists = this.chdExists;
    modalRef.componentInstance.individualMarkup = this.individualMarkup;
    modalRef.componentInstance.penalty = this.penalty;
    modalRef.componentInstance.totalPenalty = this.totalPenalty;
    modalRef.componentInstance.TotalPrice = this.TotalPrice;
    modalRef.componentInstance.totalAdditionalPrice = this.totalAdditionalPrice;
    modalRef.componentInstance.extraService = this.extraService;
    modalRef.componentInstance.extraServiceExists = this.extraServiceExists;
    modalRef.componentInstance.totalExtraServiceCharge =
      this.totalExtraServiceCharge;
    modalRef.componentInstance.totalServiceCharge = this.totalServiceCharge;
    modalRef.result.then(() => {});
  }

  OpenPartialRefund() {
    const modalRef = this.modalService.open(PartialRefundComponent, {
      size: 'xl',
      backdrop: 'static',
      scrollable: true,
    });
    modalRef.componentInstance.btnOkText = 'Submit';
    modalRef.componentInstance.btnCancelText = 'Abort';
    modalRef.componentInstance.ticketInfo = this.ticketInfo;
    modalRef.componentInstance.segmentByGroup = this.segmentByGroup;
    modalRef.componentInstance.passengerInfo = this.reportList;
    modalRef.componentInstance.breakdownList = this.breakdownList;
    modalRef.componentInstance.clientInfo = this.clientInfo;
    modalRef.componentInstance.segmentInfo = this.segmentInfo;
    modalRef.componentInstance.adtExists = this.adtExists;
    modalRef.componentInstance.infExists = this.infExists;
    modalRef.componentInstance.cnnExists = this.cnnExists;
    modalRef.componentInstance.chdExists = this.chdExists;
    modalRef.componentInstance.individualMarkup = this.individualMarkup;
    modalRef.componentInstance.penalty = this.penalty;
    modalRef.componentInstance.totalPenalty = this.totalPenalty;
    modalRef.componentInstance.TotalPrice = this.TotalPrice;
    modalRef.componentInstance.totalAdditionalPrice = this.totalAdditionalPrice;
    modalRef.componentInstance.canceledSegmentList = this.canceledSegmentList;
    modalRef.result.then((res) => {
      if (res === true) {
        this.GetCanceledSegmentList(this.ticketInfo.uniqueTransID);
      }
    });
  }

  OpenSplitPNR() {
    const modalRef = this.modalService.open(SplitPnrComponent, {
      size: 'xl',
      backdrop: 'static',
      scrollable: true,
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

  GetCanceledSegmentList(uniqueTransId) {
    // this.commonService.getData(environment.canceledSegmentList + '?uniqueTransId=' + uniqueTransId)
    //   .subscribe((res: any) => {
    //     if (res.isSuccess === true) {
    //       this.canceledSegmentList = res.data.detailsByTicket;
    //       this.canceledSegmentRefundAmount = res.data.refundedAmount;
    //       this.SegmentByGroup();
    //     } else {
    //       this.notifyService.showError(res.message, 'Fail');
    //     }
    //   });
  }

  SegmentByGroup() {
    this.segmentByGroup = [];
    this.segmentInfo.forEach((data) => {
      // console.log(data, 'segment')
      if (data.arrival?.includes('1900')) {
        data.arrival = null;
        data.departure = null;
      }
      const currentGroup: SegmentGroupData = this.segmentByGroup.find(
        (x) => x.group === data.groupName
      );
      if (currentGroup) {
        currentGroup.data.push(data);
      } else {
        const x: SegmentGroupData = new SegmentGroupData();
        x.group = data.groupName;
        x.data = [];
        x.data.push(data);
        x.canceled =
          this.canceledSegmentList.find(
            (x) => x.groupName === data.groupName
          ) !== undefined;
        x.refundAmount = this.canceledSegmentRefundAmount.find(
          (x) => x.groupName === data.groupName
        )?.refundAmount;
        this.segmentByGroup.push(x);
      }
    });

    if (this.segmentByGroup && this.segmentByGroup.length > 0) {
      this.segmentByGroup.sort((a, b) =>
        a.group.toString().localeCompare(b.group.toString())
      );
    }
  }

  AnyValidBaggageExists() {
    this.extraServiceExists = false;
    this.totalExtraServiceCharge = 0;
    if (this.extraService !== undefined && this.extraService !== null) {
      this.extraService.forEach((item) => {
        const target = this.reportList.find((x) => x.paxId === item.fK_PaxId);
        if (target !== null && target !== undefined) {
          item.paxName = target.fullName;
          item.valid = true;
          this.totalExtraServiceCharge += item.price;
          this.extraServiceExists = true;
        }
      });
    }
  }

  makeTabs(reissueHistoryDropdown, reissueNo, tabId) {
    if (
      this.reissueHistoryDropdown === undefined ||
      this.reissueHistoryDropdown === null ||
      this.reissueHistoryDropdown.length === 0
    ) {
      this.reissueHistoryDropdown = reissueHistoryDropdown;
      this.reissueHistoryDropdown.forEach((item) => {
        item.tabId = item.reissueNo + '_' + item.bookingId;
        if (item.nowVisible === true) {
          this.activeTabId = item.tabId;
          if (item.current === true) {
            this.showModificationButtons = true;
          }
        }
      });
    } else {
      this.reissueHistoryDropdown.forEach((item) => {
        if (item.tabId === tabId || reissueNo === -1) {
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

  openRefundData() {
    const modalRef = this.modalService.open(RefundRequestBasicDataComponent, {
      size: 'xl',
      backdrop: 'static',
      scrollable: true,
    });
    modalRef.componentInstance.uniqueTransID = this.uniqueTransID;
  }

  openVoidData() {
    const modalRef = this.modalService.open(VoidRequestBasicDataComponent, {
      size: 'xl',
      backdrop: 'static',
      scrollable: true,
    });
    modalRef.componentInstance.uniqueTransID = this.uniqueTransID;
  }

  ngOnDestroy() {
    this.paramsSubscription.unsubscribe();
  }

  getBookingStatus(data: number): string {
    switch (data) {
      case 1:
        return 'Co';
      case 2:
        return 'Booked';
      case 3:
        return 'Pending';
      case 4:
        return 'Canceled';
      case 5:
        return 'Not Issued';
      default:
        return 'Unknown status';
    }
  }

  comboTicket(data: string) {
    this.router.navigate([`/reports/ticketdetails`, data, 'Confirmed']);
    //window.location.href = `/reports/ticketdetails/${data}/Confirmed`;
  }
}
