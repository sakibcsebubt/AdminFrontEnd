import { Component, OnInit } from "@angular/core";
import { NgbModal } from "@ng-bootstrap/ng-bootstrap";
import { CommonService } from "src/app/shared/service/common.service";
import { NotificationService } from "src/app/shared/service/notification.service";
import { environment } from "src/environments/environment";
import { UnlockTicketModalComponent } from "./unlock-ticket-modal/unlock-ticket-modal.component";
import { UnlockTicketLockModal } from "./unlock-ticket-lock-modal/unlock-ticket-lock-modal.component";
import { ConfirmationService } from "src/app/shared/service/confirmation.service";

@Component({
    selector: 'app-locked-tickets',
    templateUrl: './locked-tickets.component.html',
    styleUrls: ['./locked-tickets.component.scss']
})

export class LockedTicketListComponent implements OnInit {
    pageNo = 1;
    pageSize = 30;
    totalRecords: number;
    isPageLoading = false;
    isCollapsed = false;

    uniqueTransId: string = '';
    lockFlag: number;

    public ticketList: any[] = [];

    constructor(
        public commonService: CommonService,
        private notifyService: NotificationService,
        private modalService: NgbModal,
        private confirmationService: ConfirmationService) { }

    ngOnInit(): void {
        this.isCollapsed = false;
        this.uniqueTransId = '';
        this.lockFlag = 3;
        this.getTicketList();
    }

    searchCollapse() {
        this.isCollapsed = !this.isCollapsed;
    }

    clearForm() {
        this.uniqueTransId = '';
        this.lockFlag = 3;
    }

    getTicketList(pageNo: number = 1) {
        this.commonService.getData(environment.getOtpLockedTickets +
            `?pageNo=${this.pageNo}&pageSize=${this.pageSize}&bookingId=${this.uniqueTransId}&lockFlag=${this.lockFlag}`)
            .subscribe(
                (res: any) => {
                    if (res.isSuccess === true) {
                        this.ticketList = res.data.data;
                        this.totalRecords = res.data.totalRecords;
                        this.pageNo = res.data.currentPageNumber;
                        this.pageSize = res.data.pageSize
                    } else {
                        this.ticketList = [];
                    }
                }, () => {
                    this.notifyService.showError('Something Went Wrong', 'Error');
                })
    }

    openTicket(data) {
        window.open('/reports/search-result/' + data.bookingId, '_blank');
    }

    pageChangeEvent(pageNo: number) {
        this.pageNo = pageNo;
        this.getTicketList();
    }

    unlockTicketOtp(data: any) {
        const modalRef = this.modalService.open(UnlockTicketModalComponent, {
            size: 'xl',
            backdrop: 'static',
            scrollable: true
        });
        modalRef.componentInstance.data = data;

        modalRef.result.then(() => {
        });
    }

    openTicketOtpUnlockHistoryModal(ticketUnlockOtpId: number, bookingId: string) {
        const modalRef = this.modalService.open(UnlockTicketLockModal, {
            size: 'xl',
            backdrop: 'static',
            scrollable: true
        });
        modalRef.componentInstance.ticketUnlockOtpId = ticketUnlockOtpId;
        modalRef.componentInstance.bookingId = bookingId;

        modalRef.result.then(() => {
        });
    }

    ticketUnlockModal(data: any) {
        const activeBit = data.isVerified === true ? 0 : 1;
        console.log(data);
        this.confirmationService
          .confirm('lg', 'Confirm to proceed',
            `Are you sure you want to ${activeBit == 0 ? 'activate' : 'unlock'} ticket OTP for BookingId: [${data.bookingId}]?`,
            'Confirm', 'Cancel', `${activeBit == 0 ? 'green' : 'red'}`
          )
          .then((confirmed) => {
            if (confirmed) {
              const obj = {
                bookingId: data.bookingId,
                ticketUnlockOtpId: data.id
              }
    
              this.commonService.putData(environment.unlockOtpLockedTicket, obj)
                .subscribe(
                  (res: any) => {
                    if (res.isSuccess) {
                      this.notifyService.showSuccess(res.message, 'Success');
                      this.getTicketList();
                    } else {
                      this.notifyService.showError(res.message, 'Fail');
                    }
                  }, () => {
                    this.notifyService.showError('Something Went Wrong', 'Error');
                  }
                );
            }
          })
          .catch(() => { });
      }
}