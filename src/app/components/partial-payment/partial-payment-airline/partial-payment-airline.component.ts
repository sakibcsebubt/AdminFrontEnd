import { CommonService } from 'src/app/shared/service/common.service';
import { NotificationService } from 'src/app/shared/service/notification.service';
import { environment } from 'src/environments/environment';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { isNumber } from '../../../shared/service/NgbDateCustomParserFormatter';
import { Component, HostListener, OnInit } from '@angular/core';
import { PartialPaymentAirlineHistoryComponent } from './partial-payment-airline-history/partial-payment-airline-history.component';
import { ConfirmationService } from 'src/app/shared/service/confirmation.service';

@Component({
  selector: 'app-partial-payment-airline',
  templateUrl: 'partial-payment-airline.component.html',
  styleUrls: ['partial-payment-airline.component.scss'],
})
export class PartialPaymentAirlineComponent implements OnInit {
  airlines: any[] = [];
  allowedAirlines: any[] = [];
  selectedAirlineId: number;
  percentage: number;
  entryListActive: boolean = false;
  pageSize = 30;
  pageNo = 1;
  totalRecords = 0;
  currentActiveUpdateBtnId;
  nowUpdating = null;
  updatePercentage = null;
  selectedAirlineIdForSearch = null;

  // Group Fare (GF) variables (￢‿￢ )
  nowUpdatingGF = null;
  updatePercentageGF = null;
  currentActiveGFUpdateBtnId;

  constructor(
    public commonService: CommonService,
    private notifyService: NotificationService,
    private modalService: NgbModal,
    private confirmationAlertService: ConfirmationService
  ) {}

  @HostListener('window:resize', ['$event'])
  onResize() {
    setTimeout(() => {
      const style = window.getComputedStyle(
        document.getElementById('main-page-body')
      );
      const searchElement = document.getElementById('search');
      const targetDiv = document.getElementById('auto-height');
      if (targetDiv) {
        targetDiv.style.maxHeight = searchElement
          ? `calc(100vh - ${style.marginTop} - ${searchElement.clientHeight}px - 110px)`
          : `calc(100vh - ${style.marginTop} - 220px`;
      }
    }, 0.5);
  }

  ngOnInit(): void {
    this.GetAirlineDropdown();
    this.getList();
  }

  GetAirlineDropdown() {
    this.commonService.getData(environment.airlineListDropdown).subscribe(
      (res: any) => {
        this.airlines = res;
      },
      () => {
        this.notifyService.showError('Something Went Wrong', 'Error');
      }
    );
  }

  addToList() {
    if (
      this.selectedAirlineId !== null &&
      this.selectedAirlineId !== undefined
    ) {
      if (this.percentage !== null && this.percentage !== undefined) {
        if (isNumber(this.percentage)) {
          this.commonService
            .getData(
              environment.partialPaymentAirlineAdd +
                '?airlineId=' +
                this.selectedAirlineId +
                '&percentage=' +
                this.percentage
            )
            .subscribe(
              (res: any) => {
                if (res.isSuccess === true) {
                  this.notifyService.showSuccess(res.message, 'Success');
                  this.getList();
                  this.CancelEntry();
                } else {
                  this.notifyService.showError(res.message, 'Fail');
                }
              },
              () => {
                this.notifyService.showError('Something Went Wrong', 'Error');
                this.CancelEntry();
              }
            );
        } else {
          this.notifyService.showError(
            'Insert a valid percentage',
            'Invalid Data'
          );
        }
      }
    }
  }

  getList(pageNo = 1) {
    this.commonService
      .getData(
        environment.PartialPaymentAirlineList +
          `?pageSize=${this.pageSize}&pageNo=${pageNo}` +
          '&airlineId=' +
          (this.selectedAirlineIdForSearch ?? 0)
      )
      .subscribe(
        (res: any) => {
          if (res.isSuccess === true) {
            this.allowedAirlines = res.data.data;
            this.totalRecords = res.data.totalRecords;
            this.pageNo = res.data.currentPageNumber;
            this.pageSize = res.data.pageSize;
          } else {
            this.notifyService.showError('Something Went Wrong', 'Fail');
          }
        },
        () => {
          this.notifyService.showError('Something Went Wrong', 'Error');
        }
      );
  }

  CancelEntry() {
    this.selectedAirlineId = null;
    this.entryListActive = false;
    this.percentage = null;
  }

  pageChangeEvent(pageNo: number) {
    this.getList(pageNo);
  }

  toggle(target) {
    console.log(target);
    this.confirmationAlertService
      .confirm(
        'lg',
        'Confirm Change',
        `You are about to change the status of "${target.name} (${
          target.code
        })" to ${
          target.activeForPartialPayment === true ? '"IN-ACTIVE"' : '"ACTIVE"'
        }.`,
        'Change',
        'Cancel',
        target.activeForPartialPayment === true ? 'red' : 'green'
      )
      .then((confirmed) => {
        if (confirmed === true) {
          if (target !== null && target !== undefined) {
            this.commonService
              .getData(
                environment.toggleAirlineForPartialPayment +
                  `?id=${target.id}&state=${target.activeForPartialPayment}`
              )
              .subscribe(
                (res: any) => {
                  if (res.isSuccess === true) {
                    this.notifyService.showSuccess(res.message, 'Success');
                    this.getList();
                  } else {
                    this.notifyService.showError(res.message, 'Fail');
                  }
                },
                () => {
                  this.notifyService.showError('Something Went Wrong', 'Error');
                }
              );
          } else {
            this.notifyService.showError('Could Not Identify Data', 'Error');
          }
        }
      });
  }

  toggleGF(target) {
    this.confirmationAlertService
      .confirm(
        'lg',
        'Confirm Change',
        `You are about to change the status of "${target.name} (${
          target.code
        })" to ${
          target.activeForGroupFarePartialPayment === true
            ? '"IN-ACTIVE"'
            : '"ACTIVE"'
        }.`,
        'Change',
        'Cancel',
        target.activeForGroupFarePartialPayment === true ? 'red' : 'green'
      )
      .then((confirmed) => {
        if (confirmed === true) {
          if (target !== null && target !== undefined) {
            this.commonService
              .getData(
                environment.toggleAirlineForPartialPayment +
                  `?id=${target.id}&state=${target.activeForGroupFarePartialPayment}&isGroupFare=true`
              )
              .subscribe(
                (res: any) => {
                  if (res.isSuccess === true) {
                    this.notifyService.showSuccess(res.message, 'Success');
                    this.getList();
                  } else {
                    this.notifyService.showError(res.message, 'Fail');
                  }
                },
                () => {
                  this.notifyService.showError('Something Went Wrong', 'Error');
                }
              );
          } else {
            this.notifyService.showError('Could Not Identify Data', 'Error');
          }
        }
      });
  }

  openHistory(id) {
    const modalRef = this.modalService.open(
      PartialPaymentAirlineHistoryComponent,
      {
        size: 'xl',
        backdrop: 'static',
        scrollable: true,
      }
    );
    modalRef.componentInstance.airlines = this.airlines;
    modalRef.componentInstance.airlineId = id;

    modalRef.result.then((result) => {});
  }

  showUpdate(id) {
    if (this.nowUpdating === null) {
      this.currentActiveUpdateBtnId = id;
    }
  }

  showUpdateGF(id) {
    if (this.nowUpdatingGF === null) {
      this.currentActiveGFUpdateBtnId = id;
    }
  }

  hideUpdate(id) {
    if (this.nowUpdating === null) {
      this.currentActiveUpdateBtnId = null;
    }
  }

  hideUpdateGF(id) {
    if (this.nowUpdatingGF === null) {
      this.currentActiveGFUpdateBtnId = null;
    }
  }

  Update(id, value) {
    this.nowUpdating = id;
    this.updatePercentage = value;
  }

  UpdateGF(id, value) {
    this.nowUpdatingGF = id;
    this.updatePercentageGF = value;
  }

  cancelUpdate() {
    this.nowUpdating = null;
    this.updatePercentage = null;
  }

  cancelUpdateGF() {
    this.nowUpdatingGF = null;
    this.updatePercentageGF = null;
  }

  submitUpdate(id) {
    if (id !== null && id !== undefined) {
      if (
        this.updatePercentage !== null &&
        this.updatePercentage !== undefined
      ) {
        if (isNumber(this.updatePercentage)) {
          this.commonService
            .getData(
              environment.partialPaymentAirlineUpdate +
                '?airlineId=' +
                id +
                '&percentage=' +
                this.updatePercentage
            )
            .subscribe(
              (res: any) => {
                if (res.isSuccess === true) {
                  this.notifyService.showSuccess(res.message, 'Success');
                  this.getList();
                } else {
                  this.notifyService.showError(res.message, 'Fail');
                }
                this.cancelUpdate();
              },
              () => {
                this.notifyService.showError('Something Went Wrong', 'Error');
                this.cancelUpdate();
              }
            );
        } else {
          this.notifyService.showError(
            'Insert a valid percentage',
            'Invalid Data'
          );
        }
      }
    }
  }

  submitUpdateGF(id) {
    if (id !== null && id !== undefined) {
      if (
        this.updatePercentageGF !== null &&
        this.updatePercentageGF !== undefined
      ) {
        if (isNumber(this.updatePercentageGF)) {
          this.commonService
            .getData(
              environment.partialPaymentAirlineUpdate +
                '?airlineId=' +
                id +
                '&percentage=' +
                this.updatePercentageGF +
                '&isGroupFare=true'
            )
            .subscribe(
              (res: any) => {
                if (res.isSuccess === true) {
                  this.notifyService.showSuccess(res.message, 'Success');
                  this.getList();
                } else {
                  this.notifyService.showError(res.message, 'Fail');
                }
                this.cancelUpdateGF();
              },
              () => {
                this.notifyService.showError('Something Went Wrong', 'Error');
                this.cancelUpdateGF();
              }
            );
        } else {
          this.notifyService.showError(
            'Insert a valid percentage',
            'Invalid Data'
          );
        }
      }
    }
  }
}
