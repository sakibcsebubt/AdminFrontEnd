import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { NgbActiveModal, NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { CommonService } from 'src/app/shared/service/common.service';
import { environment } from 'src/environments/environment';
import { ToastrService } from 'ngx-toastr';
import { PassengerFormComponent } from '../passenger-form/passenger-form.component';

@Component({
  selector: 'app-booking-form',
  templateUrl: './booking-form.component.html',
  styleUrls: ['./booking-form.component.scss'],
})
export class BookingFormComponent implements OnInit {
  @Input() booking?: any;
  @Output() closeEvent = new EventEmitter<any>();

  public bookingForm: FormGroup;
  public statusList = [
    { id: 0, name: 'Booked' },
    { id: 1, name: 'Booking Cancelled' },
    { id: 2, name: 'Ticket Confirmed' },
    { id: 3, name: 'Booked (Partially Paid)' },
  ];

  public isAdminPinCorrect = false;

  constructor(
    public activeModal: NgbActiveModal,
    private formBuilder: FormBuilder,
    private _commonService: CommonService,
    private toastr: ToastrService,
    public modalService: NgbModal
  ) {
    this.bookingForm = formBuilder.group({
      bookingId: [null],
      pnr: [null, Validators.required],
      status: [null, Validators.required],
      adminPin: [null, Validators.required],
    });

    this.bookingForm.controls.adminPin.valueChanges.subscribe((pin) => {
      if (pin && pin.length >= 4) {
        this.checkAdminPin(pin);
      }
    });
  }

  ngOnInit(): void {
    this.bookingForm.patchValue({
      bookingId: this.booking.bookingId,
      pnr: this.booking.pnr,
      status: this.booking.status,
    });
  }

  onClose() {
    this.activeModal.close('Modal closed');
  }

  onSubmit() {
    this._commonService
      .postData(environment.updateGroupFareBooking, this.bookingForm.value)
      .subscribe((res: any) => {
        if (res.isSuccess) {
          this.toastr.success(res.message, 'Success');
          this.activeModal.dismiss();
          this.closeEvent.emit();
        } else {
          this.toastr.error(res.message, 'Error');
        }
      });
  }

  openPassengerForm(groupFarePassenger) {
    const modalRef = this.modalService.open(PassengerFormComponent, {
      size: 'xl',
      ariaLabelledBy: 'modal-basic-title',
    });
    modalRef.componentInstance.groupFarePassenger = groupFarePassenger;
    modalRef.componentInstance.groupFareId = this.booking.groupFareId;

    modalRef.componentInstance.closeEvent.subscribe(() => {
      this.closeEvent.emit();
      this.modalService.dismissAll();
    });
  }

  checkAdminPin(pin: string) {
    this._commonService
      .postData(environment.adminPinCheck, {
        adminPin: pin,
      })
      .subscribe((res) => {
        if (res) {
          this.isAdminPinCorrect = res.data;

          if (res.data == false) {
            this.toastr.error('The admin pin is incorrect', 'Error');
          }
        }
      });
  }

  getStatusList() {
    if (this.booking && this.booking.status != 3) {
      return this.statusList.filter((s) => s.id != 3);
    }

    return this.statusList;
  }

  onClickPassengerDownload() {
    let url = `${environment.getGroupFareBookingWisePassengerExcel}?bookingId=${this.booking.bookingId}`;

    this._commonService.nativeDownload(url);
  }
}
