import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import * as moment from 'moment';
import { CommonService } from 'src/app/shared/service/common.service';
import { NotificationService } from 'src/app/shared/service/notification.service';
import { environment } from 'src/environments/environment';
import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';
import { NgxSpinnerService } from 'ngx-spinner';
import { ClientSettings } from '../../../../settings/clientSettings';
import { NgbCalendar } from '@ng-bootstrap/ng-bootstrap';
import { DatePipe } from '@angular/common';
import { ConfirmationService } from 'src/app/shared/service/confirmation.service';

export class SegmentGroupData {
  group: string;
  data: any[];
  canceled: boolean
  refundAmount: number;
}

export class TicketInfo {
  id: number;
  ticketNumber: string;
  bookingId: string;
  status: string;
}

export class SegmentInfo {
  id: number;
  rbd: string;
  arrivalTime: string;
  departureTime: string;
  flightTime: string;
  bagPerPerson: string;
  adultAmount: string;
  childAmount: string;
  infantAmount: string;
  flightNumber: string;
}

export class AdditionalCollection {
  ticketId: number;
  bookingId: number;
  passengerType: string;
  reissueCharge: number;
}
export class PNRInfo {
  uniqueTransID: string;
  pnr: string;
  airLinesPNR: string;
}
export class Data {
  ticketList: TicketInfo[];
  segmentList: SegmentInfo[];
  additionalPrice: number;
  penalty: number;
  additionalCollectionList: AdditionalCollection[];
  pnrInfo: PNRInfo
}



@Component({
  selector: 'app-ticket-details-editable',
  templateUrl: './ticketDetailsEditable.component.html',
  styleUrls: ['./ticketDetailsEditable.component.scss']
})

export class TicketDetailsEditableComponent implements OnInit {

  public moment = moment;
  public reportList = [];
  public passengerList = [];
  public breakdownList = [];
  public agent;
  public TotalPrice = 0;
  ticketInfo: any;
  segmentInfo = [];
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
  dataToSendToServer: Data;
  InvalidBackgroundColor = '#FCBECD';
  public urlStatus = '';
  totalAdditionalPrice = 0;
  totalPenalty = 0;
  penalty = [];
  newAdditionalPrice = 0;
  today = this.datePipe.transform(new Date(), 'yyyy-MM-dd');
  canceledSegmentList = [];
  canceledSegmentRefundAmount = [];
  extraService = [];
  extraServiceExists = false;
  totalExtraServiceCharge = 0;
  totalExtraBaggageCharge = 0;
  serviceCharge: any;
  totalServiceCharge = 0;
  pnrInfo: PNRInfo;
  public unitesType = [
    { id: 'Kg', name: 'Kg' },
    { id: 'Pcs', name: 'Pcs' },
  ];

  constructor(private ngSpinner: NgxSpinnerService,
    private router: Router,
    private route: ActivatedRoute,
    public commonService: CommonService,
    private notifyService: NotificationService,
    private calendar: NgbCalendar,
    private confirmationService: ConfirmationService,
    private datePipe: DatePipe) {
    console.log(this.route.snapshot.paramMap.get('status'));
    this.urlStatus = this.route.snapshot.paramMap.get('status')
  }

  ngOnInit(): void {
    this.search();
    this.clientInfo = this.client.getClientInfo();
    this.dataToSendToServer = {
      ticketList: [],
      segmentList: [],
      additionalPrice: 0,
      penalty: 0,
      additionalCollectionList: [],
      pnrInfo: null
    };
  }

  search() {
    const statusToSend =
      this.urlStatus === 'Issued' ? 'Confirmed' :
        this.urlStatus === 'Cancel' ? 'Cancelled' :
          this.urlStatus;
    const uniqueTransID = this.route.snapshot.paramMap.get('id');

    this.commonService.getData(this.urlStatus === 'Cancelled' ? environment.airTicketingDetailsCancel + '/' + uniqueTransID :
      environment.airTicketingDetails + '/' + uniqueTransID + '/' + statusToSend).subscribe(
        (res: any) => {

          if (res.ticketInfo !== undefined) {
            this.reportList = res.passengerInfo;
            this.dataToSendToServer.ticketList = [];
            this.dataToSendToServer.additionalCollectionList = [];
            this.dataToSendToServer.segmentList = [];
            this.dataToSendToServer.pnrInfo = null;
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

            this.reportList.sort((a, b) => {
              return a.passengerType - b.passengerType;
            });

            this.reportList.forEach((item) => {
              this.dataToSendToServer.ticketList.push({
                id: item.ticketId,
                bookingId: item.uniqueTransID,
                ticketNumber: item.ticketNumbers,
                status: this.urlStatus
              });

              this.dataToSendToServer.additionalCollectionList.push({
                bookingId: item.bookingId,
                ticketId: item.ticketId,
                passengerType: item.passengerType,
                reissueCharge: 0
              });
            });
            this.ticketInfo = res.ticketInfo;
            this.pnrInfo = res.pnrInfo;
            console.log(this.pnrInfo);
            // console.log('this.ticketInfo', this.ticketInfo);
            this.segmentInfo = res.segments;
            this.penalty = res.penalty;
            this.extraService = res.extraServices;
            this.serviceCharge = res.serviceCharge;

            this.AnyValidBaggageExists();
            this.GetCanceledSegmentList(this.ticketInfo.uniqueTransID);
            this.segmentInfo.forEach((item) => {
              if (item.departure.includes('1900')) {
                item.departure = null;
                item.arrival = null;
              }
              let unitToInsert = '';
              let bagJson = [];
              if (item?.baggageInfo === null) {

              } else {
                bagJson = this.commonService.GetBagageJsonForTicketFromString(item?.baggageInfo);
              }
              bagJson?.forEach((data) => {
                // console.log('data from json', data);
                if (!this.unitesType.find(x => x.id === data.Units)) {
                  this.unitesType.push({
                    id: data.Units,
                    name: data.Units
                  });
                }

                if (data.Units) {
                  unitToInsert = data.Units;
                }
              });

              this.totalServiceCharge = 0;
              this.serviceCharge.forEach(item => {
                this.totalServiceCharge += item.b2BServiceCharge;
              });

              let bagInfo = `[`;
              if (this.adtExists) {
                bagInfo += `{"Units":"${unitToInsert}", "Amount":${bagJson?.find(x => x.PassengerTypeCode === 'ADT')?.Amount ?? null},"PassengerTypeCode":"ADT"}`;
              }
              if (this.cnnExists || this.chdExists) {
                if (this.adtExists) {
                  bagInfo += `,`;
                }
                bagInfo += `{"Units":"${unitToInsert}", "Amount":${bagJson?.find(x => x.PassengerTypeCode === 'CNN' || x.PassengerTypeCode === 'CHD')?.Amount ?? null},"PassengerTypeCode":"CNN"}`;
              }
              if (this.infExists) {
                if (this.cnnExists || this.chdExists || this.adtExists) {
                  bagInfo += `,`;
                }
                bagInfo += `{"Units":"${unitToInsert}", "Amount":${bagJson?.find(x => x.PassengerTypeCode === 'INF')?.Amount ?? null},"PassengerTypeCode":"INF"}`;
              }
              bagInfo += `]`;

              this.dataToSendToServer.segmentList.push({
                id: item.id,
                arrivalTime: item.arrival,
                departureTime: item.departure,
                flightTime: item.travelTime,
                rbd: item.bookingCode,
                bagPerPerson: bagInfo,
                adultAmount: bagJson?.find(x => x.PassengerTypeCode === 'ADT')?.Amount ?? null,
                childAmount: bagJson?.find(x => x.PassengerTypeCode === 'CNN' || x.PassengerTypeCode === 'CHD')?.Amount ?? null,
                infantAmount: bagJson?.find(x => x.PassengerTypeCode === 'INF')?.Amount ?? null,
                flightNumber: item.flightNumber
              });
            });

            this.airlineLogoSrc = 'https://tbbd-flight.s3.ap-southeast-1.amazonaws.com/airlines-logo/'
              + (this.segmentInfo ? this.segmentInfo[0].operationCarrier : '') + '.png';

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
                this.totalPenalty += item.panalty;
              });
            }
            this.SegmentByGroup();
            if (this.ticketInfo.agentId > 0) {
              this.agentInfo(this.ticketInfo.agentId);
            }
            console.log("Data bind : ", this.dataToSendToServer);
          } else {
            this.notifyService.showError(res.error !== undefined && res.error !== null && res.error !== '' ? res.error
              : 'No ticket found with ' + uniqueTransID, 'Please Try again!');
          }
        },
        () => {
          this.notifyService.showError('No ticket found with ' + uniqueTransID, 'Please Try again!');
        });
  }

  agentInfo(agentId) {
    this.commonService.getData(environment.agentInfo + '/' + agentId).subscribe(
      (res: any) => {
        this.agent = res;
      },
      () => {
        this.notifyService.showError('No ticket found', 'Please Try again!');
      }
    );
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
      PDF.save('Invoice.pdf');
    });
  }

  getJsonFromString(str, type) {
    if (str !== null) {
      return this.commonService.GetBaggageForTicketFromString(str, type);
    } else {
      return '';
    }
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

  ChangeTicketNumber(ticketId, event) {
    const ticket = this.dataToSendToServer?.ticketList?.find(x => x.id === ticketId);
    if (ticket) {
      ticket.ticketNumber = event.target.value;
    }
    if (!event.target.value || event.target.value.trim() === '') {
      document.getElementById('ticket' + ticketId).style.background = this.InvalidBackgroundColor;
    } else {
      document.getElementById('ticket' + ticketId).style.background = 'white';
    }
  }
  ChangePnrNumber(pnrType, event) {
    console.log(pnrType);
    if (pnrType == "PNR")
      this.pnrInfo.pnr = event.target.value;
    else
      this.pnrInfo.airLinesPNR = event.target.value;
  }
  DateChanged(event, id, departureOrArrival, group) {
    const date = this.dataToSendToServer?.segmentList?.find(x => x.id === id);
    if (departureOrArrival) {
      if (date) {
        if (date.departureTime !== null) {
          const date1 = date.departureTime.toString();
          const datePartsT = (date1.split('T')[1]).split(':');
          const hour = Number(datePartsT[0]);
          const min = Number(datePartsT[1]);
          date.departureTime = `${event.year.toString().padStart(2, '0')}-${event.month.toString().padStart(2, '0')}-${event.day.toString().padStart(2, '0')}T${hour.toString().padStart(2, '0')}:${min.toString().padStart(2, '0')}:00`;
        } else {
          date.departureTime = `${event.year.toString().padStart(2, '0')}-${event.month.toString().padStart(2, '0')}-${event.day.toString().padStart(2, '0')}`;
        }
        if ((new Date(date.departureTime?.toString())).toString() === 'Invalid Date') {
          document.getElementById('departureDate' + id).style.background = this.InvalidBackgroundColor;
        } else {
          document.getElementById('departureDate' + id).style.background = 'white';
        }
      }
    } else {
      if (date) {
        if (date.arrivalTime !== null) {
          const date1 = date.arrivalTime.toString();
          const datePartsT = (date1.split('T')[1]).split(':');
          const hour = Number(datePartsT[0]);
          const min = Number(datePartsT[1]);
          date.arrivalTime = `${event.year.toString().padStart(2, '0')}-${event.month.toString().padStart(2, '0')}-${event.day.toString().padStart(2, '0')}T${hour.toString().padStart(2, '0')}:${min.toString().padStart(2, '0')}:00`;
        } else {
          date.arrivalTime = `${event.year.toString().padStart(2, '0')}-${event.month.toString().padStart(2, '0')}-${event.day.toString().padStart(2, '0')}`;
        }
        if ((new Date(date.departureTime?.toString())).toString() === 'Invalid Date') {
          document.getElementById('arrivalDate' + id).style.background = this.InvalidBackgroundColor;
        } else {
          document.getElementById('arrivalDate' + id).style.background = 'white';
        }
      }
    }
    this.DateTimeColorChange(date, id, group);
  }

  DateTimeColorChange(date, id, group) {
    let valid = true;
    if (date.departureTime >= date.arrivalTime) {
      document.getElementById('arrivalDate' + id).style.background = this.InvalidBackgroundColor;
      valid = false;
    } else {
      document.getElementById('arrivalDate' + id).style.background = 'white';
    }
    if (date.departureTime >= date.arrivalTime) {
      document.getElementById('arrivalTime' + id).style.background = this.InvalidBackgroundColor;
      valid = false;
    } else {
      document.getElementById('arrivalTime' + id).style.background = 'white';
    }

    if (valid) {
      const ms = new Date(date.arrivalTime).getTime() - new Date(date.departureTime).getTime();
      const h = Math.floor(ms / 3600000);
      const m = Math.round((ms % 3600000) / 60000);
      const assign = ((h > 0 ? `${h}h ` : '') + (m > 0 ? `${m}m` : '')).trim();
      date.flightTime = assign;
      const segmentGroup = this.segmentByGroup.find(x => x.group === group);
      const data1 = segmentGroup.data.find(x => x.id === id);
      data1.travelTime = assign;
    }
  }

  TimeChanged(event, id, departureOrArrival, group) {
    const date = this.dataToSendToServer?.segmentList?.find(x => x.id === id);
    if (departureOrArrival) {
      if (date) {
        if (date.departureTime !== null) {
          const date1 = date.departureTime.toString();
          const datePartsT = date1.split('-');
          const year = Number(datePartsT[0]);
          const month = Number(datePartsT[1]);
          const day = Number(datePartsT[2].split('T')[0]);
          const hour = Number(event.target.value.split(':')[0]);
          const min = Number(event.target.value.split(':')[1]);
          date.departureTime = `${year.toString().padStart(2, '0')}-${month.toString().padStart(2, '0')}-${day.toString().padStart(2, '0')}T${hour.toString().padStart(2, '0')}:${min.toString().padStart(2, '0')}:00`;
        }
        if ((new Date(date.departureTime?.toString())).toString() === 'Invalid Date') {
          document.getElementById('departureTime' + id).style.background = this.InvalidBackgroundColor;
        } else {
          document.getElementById('departureTime' + id).style.background = 'white';
        }
      }
    } else {
      if (date) {
        if (date.arrivalTime !== null) {
          const date1 = date.arrivalTime.toString();
          const datePartsT = date1.split('-');
          const year = Number(datePartsT[0]);
          const month = Number(datePartsT[1]);
          const day = Number(datePartsT[2].split('T')[0]);
          const hour = Number(event.target.value.split(':')[0]);
          const min = Number(event.target.value.split(':')[1]);
          date.arrivalTime = `${year.toString().padStart(2, '0')}-${month.toString().padStart(2, '0')}-${day.toString().padStart(2, '0')}T${hour.toString().padStart(2, '0')}:${min.toString().padStart(2, '0')}:00`;
        }
        if ((new Date(date.arrivalTime?.toString())).toString() === 'Invalid Date') {
          document.getElementById('arrivalTime' + id).style.background = this.InvalidBackgroundColor;
        } else {
          document.getElementById('arrivalTime' + id).style.background = 'white';
        }
      }
    }
    this.DateTimeColorChange(date, id, group);
  }

  RbdChanged(event, id, group) {
    const value = event.target.value;
    if (!value || value.length < 1 || value.length > 2) {
      document.getElementById('cabin' + id).style.background = this.InvalidBackgroundColor;
    } else {
      document.getElementById('cabin' + id).style.background = 'white';
    }
    const data = this.dataToSendToServer?.segmentList?.find(x => x.id === id);
    data.rbd = value.toUpperCase();
    const segmentGroup = this.segmentByGroup.find(x => x.group === group);
    const data1 = segmentGroup.data.find(x => x.id === id);
    data1.bookingCode = value.toUpperCase();
  }

  FlightNumberChanged(event, id, group) {
    const value = event.target.value;
    if (!value || value.length < 1) {
      document.getElementById('flight' + id).style.background = this.InvalidBackgroundColor;
    } else {
      document.getElementById('flight' + id).style.background = 'white';
    }
    const data = this.dataToSendToServer?.segmentList?.find(x => x.id === id);
    data.flightNumber = value;
    const segmentGroup = this.segmentByGroup.find(x => x.group === group);
    const data1 = segmentGroup.data.find(x => x.id === id);
    data1.flightNumber = value;
  }

  isAgentHaultStatus() {
    this.commonService.getData(environment.checkHaultStatusAgentinfo + '/' + this.agent.apiUserId).subscribe(
      (res: any) => {
        console.log(res);
        if (res.isHaultStatus) {
          this.confirmationService.confirm('md', 'Warning', 'This Agent Account is on Halt.', 'Proceed', 'Cancel', '#ffe6e6')
            .then((confirmed) => {
              if (confirmed) {
                this.ReIssueTicket();
              }
            })
        } else {
          this.ReIssueTicket();
        }
      },
      (error) => {
        console.log(error);
        this.notifyService.showWarning('Agent not Checked..', 'Fail!');
      }
    );
  }

  ReIssueTicket() {
    if (this.reportList.length < 2 && this.reportList[0].passengerType === 'INF') {
      this.notifyService.showError('Sorry this ticket can not be re-issued', 'Not Possible');
    } else {
      const invalidRBDList: number[] = [];
      const invalidArrivalTime: number[] = [];
      const invalidDepartureTime: number[] = [];
      const invalidTicketList: number[] = [];

      // checking ticketInfo
      this.dataToSendToServer.ticketList.forEach((item) => {
        if (!item.ticketNumber || item.ticketNumber.trim() === '') {
          invalidTicketList.push(item.id);
        }
      });

      // checking segment
      this.dataToSendToServer.segmentList.forEach((item) => {
        const arrivalTime = new Date(item.arrivalTime);
        if (arrivalTime.toString() === 'Invalid Date') {
          invalidArrivalTime.push(item.id);
        }
        const departureTime = new Date(item.departureTime);
        if (departureTime.toString() === 'Invalid Date') {
          invalidDepartureTime.push(item.id);
          console.log('could not convert', item.departureTime);
        }
        if (item.departureTime >= item.arrivalTime) {
          invalidDepartureTime.push(item.id);
          console.log('d time', item.departureTime, 'a time', item.arrivalTime);
        }
        if (!item.rbd || item.rbd.length < 1 || item.rbd.length > 2) {
          invalidRBDList.push(item.id);
        }
      });
      this.dataToSendToServer.pnrInfo = this.pnrInfo;
      console.log("datato send to server checking: ", this.dataToSendToServer);
      if (invalidRBDList.length > 0 || invalidArrivalTime.length > 0 || invalidDepartureTime.length > 0 || invalidTicketList.length > 0) {
        this.notifyService.showError('Invalid Data Found. Look For Red Marking', 'Invalid Data');
        console.log('invalidRBDList', invalidRBDList);
        console.log('invalidArrivalTime', invalidArrivalTime);
        console.log('invalidDepartureTime', invalidDepartureTime);
        console.log('invalidTicketList', invalidTicketList);
      } else {
        this.commonService.postData(environment.reIssueTicket, this.dataToSendToServer).subscribe((res: any) => {
          if (res.isSuccess) {
            this.notifyService.showInfo(res.message ?? 'Ticket Re-Issued', 'Success');
            this.router.navigate(['/reports/ticketdetails/' + this.dataToSendToServer.ticketList[0].bookingId + '/Confirmed']);
          } else {
            this.notifyService.showError(res.message ?? 'Ticket Re-Issue Failed', 'Error');
          }
        }, () => {
          this.notifyService.showError('Something Went Wrong', 'Error');
        });
      }
    }
  }

  PenaltyChanged() {
    if (!this.dataToSendToServer.penalty) {
      (document.getElementById('penalty') as HTMLInputElement).value = '0';
      this.dataToSendToServer.penalty = 0;
    } else if (this.dataToSendToServer.penalty < 0) {
      (document.getElementById('penalty') as HTMLInputElement).value = String(0 - this.dataToSendToServer.penalty);
    } else {
      (document.getElementById('penalty') as HTMLInputElement).value = Number(this.dataToSendToServer.penalty).toString();
    }
  }

  StringToNumber(str) {
    return !isNaN(Number(str)) ? Number(str) : 0;
  }

  BagUnitChange(segmentId, event, gIndex, sIndex) {
    const unitToSet = event;
    const serverDataElementToTarget = this.dataToSendToServer.segmentList.find(x => x.id === segmentId);
    const group1 = this.segmentByGroup[gIndex];
    const segment = group1.data[sIndex];
    let bagInfo
    const bagJson = this.commonService.GetBagageJsonForTicketFromString(this.dataToSendToServer.segmentList
      .find(x => x.id === segment.id).bagPerPerson);

    bagInfo = `[`;
    if (this.adtExists) {
      bagInfo += `{"Units":"${unitToSet}", "Amount":${bagJson?.find(x => x.PassengerTypeCode === 'ADT')?.Amount ?? null},"PassengerTypeCode":"ADT"}`;
    }
    if (this.cnnExists || this.chdExists) {
      if (this.adtExists) {
        bagInfo += `,`;
      }
      bagInfo += `{"Units":"${unitToSet}", "Amount":${bagJson?.find(x => x.PassengerTypeCode === 'CNN' || x.PassengerTypeCode === 'CHD')?.Amount ?? null},"PassengerTypeCode":"CNN"}`;
    }
    if (this.infExists) {
      if (this.cnnExists || this.chdExists || this.adtExists) {
        bagInfo += `,`;
      }
      bagInfo += `{"Units":"${unitToSet}", "Amount":${bagJson?.find(x => x.PassengerTypeCode === 'INF')?.Amount ?? null},"PassengerTypeCode":"INF"}`;
    }
    bagInfo += `]`;
    console.log('new bag info', bagInfo);
    serverDataElementToTarget.bagPerPerson = bagInfo;
    this.segmentByGroup[gIndex].data[sIndex].baggageInfo = bagInfo;
  }

  BagAmountChange(segmentId, event, gIndex, sIndex, aIndex) {
    const amountToSet = event.target.value === null || event.target.value === '' ? 0 : Number(event.target.value);
    console.log(event);
    const serverDataElementToTarget = this.dataToSendToServer.segmentList.find(x => x.id === segmentId);
    const group1 = this.segmentByGroup[gIndex];
    const segment = group1.data[sIndex];
    let bagInfo

    const bagJson = this.commonService.GetBagageJsonForTicketFromString(this.dataToSendToServer.segmentList
      .find(x => x.id === segment.id).bagPerPerson);
    const unitToSet = bagJson[0]?.Units;

    bagInfo = `[`;
    if (this.adtExists) {
      bagInfo += `{"Units":"${unitToSet}", "Amount":${aIndex === 0 ? amountToSet : bagJson?.find(x => x.PassengerTypeCode === 'ADT')?.Amount ?? null},"PassengerTypeCode":"ADT"}`;
    }
    if (this.cnnExists || this.chdExists) {
      if (this.adtExists) {
        bagInfo += `,`;
      }
      bagInfo += `{"Units":"${unitToSet}", "Amount":${aIndex === 1 ? amountToSet : bagJson?.find(x => x.PassengerTypeCode === 'CNN' || x.PassengerTypeCode === 'CHD')?.Amount ?? null},"PassengerTypeCode":"CNN"}`;
    }
    if (this.infExists) {
      if (this.cnnExists || this.chdExists || this.adtExists) {
        bagInfo += `,`;
      }
      bagInfo += `{"Units":"${unitToSet}", "Amount":${aIndex === 2 ? amountToSet : bagJson?.find(x => x.PassengerTypeCode === 'INF')?.Amount ?? null},"PassengerTypeCode":"INF"}`;
    }
    bagInfo += `]`;
    console.log('new bag info', bagInfo);
    serverDataElementToTarget.bagPerPerson = bagInfo;
    this.segmentByGroup[gIndex].data[sIndex].baggageInfo = bagInfo;
  }

  AdditionalCollectionChanged(type, event, id) {
    let changeInput = false;
    let valueToAssign = event.target.value.trim() === '' ? 0 : event.target.value.trim();
    if (valueToAssign < 0) {
      valueToAssign = 0 - valueToAssign;
      changeInput = true;
    }
    const collection = this.dataToSendToServer.additionalCollectionList.filter(x => x.passengerType === type);
    collection.forEach(item => {
      item.reissueCharge = Number(valueToAssign);
    });
    this.newAdditionalPrice = 0;
    this.dataToSendToServer.additionalCollectionList.forEach(data => {
      this.newAdditionalPrice += data.reissueCharge;
    });

    if (changeInput) {
      (document.getElementById(id) as HTMLInputElement).value = String(valueToAssign);
    }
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
    this.segmentInfo.forEach(data => {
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

  GetPreviousTicketNumbers(bookingId, PaxName, ticketId) {
    const target = this.reportList.find(x => x.ticketId === ticketId);
    target.showPTN = target.showPTN !== true;
    if (target?.prevoiusTicketNUmbers === undefined) {
      this.commonService.getData(`${environment.previousTicketNumbersForReissuedTicket}?BookingId=${bookingId}&PassengerName=${PaxName.trim()}`)
        .subscribe((res: any) => {
          if (res.isSuccess) {
            target.prevoiusTicketNUmbers = res.data;
          }
        }, () => {
          this.notifyService.showError('Something Went Wrong', 'Error');
        })
    }
  }

}
