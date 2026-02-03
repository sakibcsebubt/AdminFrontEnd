import {Component, Input, OnInit} from '@angular/core';
import {CommonService} from "../../../shared/service/common.service";
import {NgbActiveModal} from "@ng-bootstrap/ng-bootstrap";
import {NotificationService} from "../../../shared/service/notification.service";
import {environment} from "../../../../environments/environment";

@Component({
  selector: 'app-split-pnr',
  templateUrl: './split-pnr.component.html',
  styleUrls: ['./split-pnr.component.scss']
})
export class SplitPnrComponent implements OnInit {

  @Input() btnOkText: string;
  @Input() btnCancelText: string;
  @Input() ticketInfo: any;
  @Input() passengerInfo: any;
  @Input() cnnExists: any;
  @Input() chdExists: any;

  selectedTickets: any[] = [];
  newAirlinePnr = '';
  newSupplierPnr = '';
  adminPin = '';
  adminPinWarning = false;
  invalidAirlinePNR = false;
  invalidSupplierPNR = false;

  constructor(
    private commonService: CommonService,
    private activeModal: NgbActiveModal,
    private notifyService: NotificationService,
  ) {
  }

  ngOnInit(): void {
  }

  SelectTicket(id) {
    if (this.passengerInfo.length > 1) {
      const target = this.selectedTickets.find(x => x.id === id);
      if (target === undefined) {
        const toPush = this.passengerInfo.find(x => x.ticketId === id);
        this.selectedTickets.push({
          title: toPush.title,
          first: toPush.first,
          last: toPush.last,
          passengerType: toPush.passengerType,
          ticketNumbers: toPush.ticketNumbers,
          uniqueTransID: toPush.uniqueTransID,
          id: toPush.ticketId
        });
      } else {
        this.selectedTickets = this.selectedTickets.filter(x => x.id !== id);
      }
    } else {
      this.notifyService.showInfo('Can\'t split single ticket', 'Warning')
    }
  }

  TicketSelected(id) {
    return this.selectedTickets.find(x => x.id === id) !== undefined;
  }

  getPassengerType(type): string {
    return this.commonService.getPassengerType(type, this.cnnExists, this.chdExists);
  }

  public decline() {
    this.activeModal.close(false);
  }

  IfPnrAlreadyExists(flag: 1 | 2) {
    if (flag === 1) {
      this.newAirlinePnr = this.newAirlinePnr.toUpperCase().trim();
      if (this.newAirlinePnr.trim().length >= 6) {
        this.commonService.getData(environment.ifPnrAlreadyExists + '/' + this.newAirlinePnr.trim())
          .subscribe((res: any) => {
            if (res.isSuccess) {
              this.invalidAirlinePNR = res.data;
            }
          });
      }
    } else {
      this.newSupplierPnr = this.newSupplierPnr.toUpperCase().trim();
      if (this.newSupplierPnr.trim().length >= 6) {
        this.commonService.getData(environment.ifPnrAlreadyExists + '/' + this.newSupplierPnr.trim())
          .subscribe((res: any) => {
            if (res.isSuccess) {
              this.invalidSupplierPNR = res.data;
            }
          });
      }
    }
  }

  submit() {
    if (this.selectedTickets.length < 1) {
      this.notifyService.showWarning('Please Select At Least One Ticket', 'No ticket Selected');
    } else {
      if (this.newAirlinePnr.trim().length < 6) {
        this.notifyService.showWarning('Please Insert a Valid Airline PNR', 'Invalid PNR');
      } else {
        if (this.newSupplierPnr.trim().length < 6) {
          this.notifyService.showWarning('Please Insert a Valid Supplier PNR', 'Invalid PNR');
        } else {
          if (this.adminPin.trim() === '') {
            this.notifyService.showWarning('Invalid Admin PIN', 'Invalid PIN');
            this.adminPinWarning = true;
          } else {
            const backendData = {
              selectedTickets: this.selectedTickets,
              newAirlinePnr: this.newAirlinePnr,
              newSupplierPnr: this.newSupplierPnr,
              adminPin: this.adminPin
            }
            this.commonService.postData(environment.splitPnr, backendData).subscribe((res: any) => {
              if (res.isSuccess === true) {
                this.notifyService.showSuccess(res.message, 'Success');
                this.activeModal.close(true);
              } else {
                this.notifyService.showError(res.message, 'Fail');
              }
            }, () => {
              this.notifyService.showError('Something Went Wrong', 'Error');
            })

          }
        }
      }
    }
  }
}
