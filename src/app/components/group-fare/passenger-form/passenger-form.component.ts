import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
import { GroupFareFlight } from '../group-fare-flight.model';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { CommonService } from 'src/app/shared/service/common.service';
import { environment } from 'src/environments/environment';
import { ToastrService } from 'ngx-toastr';
import { GroupFarePassenger } from '../group-fare-passenger.model';

@Component({
  selector: 'app-passenger-form',
  templateUrl: './passenger-form.component.html',
  styleUrls: ['./passenger-form.component.scss'],
})
export class PassengerFormComponent implements OnInit {
  @Input() groupFarePassenger?: GroupFarePassenger;
  @Input() groupFareId?: number;
  @Input() hr?: number;
  @Input() paxCount?: { adultCount: number; childCount: number };
  @Output() closeEvent = new EventEmitter<any>();

  public title: string = 'Add New Passenger';
  public passengerForm: FormGroup;
  public formSubmitted: boolean;
  public countryList = [];
  public agentList = [];
  private isDomesticPassenger: boolean = true;

  constructor(
    public activeModal: NgbActiveModal,
    private formBuilder: FormBuilder,
    private _commonService: CommonService,
    private toastr: ToastrService
  ) {
    this.passengerForm = formBuilder.group({
      agentId: [null, Validators.required],
      title: [null],
      first: [null],
      last: [null],
      dateOfBirth: [null],
      passengerType: [null, Validators.required],
      gender: [null, Validators.required],
      email: [null],
      phone: [null, Validators.required],
      phoneCountryCode: [null],
      cityName: [null],
      documentType: [null],
      documentNumber: [null],
      expireDate: [null],
      frequentFlayerNumber: [null],
      documentIssuingCountry: [null],
      nationality: [null, Validators.required],
      // isLeadPax: [false],
      passportCopy: [null],
      visaCopy: [null],
      isPassportS3: [null],
      isVisaS3: [null],
      isQuickPassenger: [false],
      groupFareId: [null],
      ticketNumber: [null],
      ticketPrice: [null],
      pnr: [null],
    });
  }

  ngOnInit(): void {
    this.formSubmitted = false;
    this.getCountryList();
    this.getAgentList();

    if (this.groupFarePassenger) {
      this.title = 'Update Passenger';
      // console.log(this.groupFarePassenger);
      this.passengerForm.patchValue({
        ...this.groupFarePassenger,
        expireDate: this.groupFarePassenger.expireDate
          ? this.formatDateForInput(
              new Date(this.groupFarePassenger.expireDate)
            )
          : null,
      });
    }

    if (this.groupFareId) {
      this._commonService
        .getData(
          environment.GetIsDomesticPassenger +
            `?groupFareId=${this.groupFareId}`
        )
        .subscribe((res) => {
          this.isDomesticPassenger = res.data;

          console.log(res.data);
          if (this.isDomesticPassenger == false) {
            this.passengerForm.controls.documentNumber.setValidators([
              Validators.required,
            ]);
            this.passengerForm.controls.documentNumber.updateValueAndValidity();
            this.passengerForm.controls.passportCopy.setValidators([
              Validators.required,
            ]);
            this.passengerForm.controls.passportCopy.updateValueAndValidity();
            this.passengerForm.controls.visaCopy.setValidators([
              Validators.required,
            ]);
            this.passengerForm.controls.visaCopy.updateValueAndValidity();
            this.passengerForm.controls.expireDate.setValidators([
              Validators.required,
            ]);
            this.passengerForm.controls.expireDate.updateValueAndValidity();
            this.passengerForm.controls.documentIssuingCountry.setValidators([
              Validators.required,
            ]);
            this.passengerForm.controls.documentIssuingCountry.updateValueAndValidity();
          }
        });
    }
  }

  onPassportPicked(event) {
    const file = (event.target as HTMLInputElement).files[0];

    const formData = new FormData();
    formData.append('file', file);

    this._commonService
      .postFile(
        `${environment.uploadGroupFarePassengerFile}?fileType=passport`,
        formData
      )
      .subscribe((res: any) => {
        if (res.isSuccess) {
          this.passengerForm.patchValue({ passportCopy: res.data });
        } else {
          this.toastr.error("Couldn't upload passport.", 'Error');
        }
      });
  }

  onVisaPicked(event) {
    const file = (event.target as HTMLInputElement).files[0];

    const formData = new FormData();
    formData.append('file', file);

    this._commonService
      .postFile(
        `${environment.uploadGroupFarePassengerFile}?fileType=visa`,
        formData
      )
      .subscribe((res: any) => {
        if (res.isSuccess) {
          this.passengerForm.patchValue({ visaCopy: res.data });
        } else {
          this.toastr.error("Couldn't upload visa.", 'Error');
        }
      });
  }

  onSubmit() {
    const agentId = this.passengerForm.controls.agentId.value ?? '';

    this.formSubmitted = true;

    if (
      this.passengerForm.controls.phoneCountryCode.value &&
      this.passengerForm.controls.phoneCountryCode.value.length > 5
    ) {
      this.toastr.error('Country Code cannot exceed 5 characters', 'Error', {
        positionClass: 'toast-top-right',
      });
      return;
    }

    if (
      this.passengerForm.controls.phone.value &&
      this.passengerForm.controls.phone.value.length > 21
    ) {
      this.toastr.error('Phone cannot exceed 20 characters', 'Error', {
        positionClass: 'toast-top-right',
      });
      return;
    }

    if (!this.passengerForm.valid) {
      return;
    }

    if (!this.groupFarePassenger) {
      // Create
      this.passengerForm.controls.groupFareId.setValue(this.groupFareId);
      this._commonService
        .postData(
          `${environment.CreateGroupFarePassengers}?agentId=${agentId}`,
          {
            farePassengerInfo: this.passengerForm.value,
            hr: this.hr,
          }
        )
        .subscribe(
          (res2: any) => {
            if (res2.isSuccess) {
              this.toastr.success(res2.message, 'Success', {
                positionClass: 'toast-top-right',
              });
            } else {
              this.toastr.error(res2.message, 'Error', {
                positionClass: 'toast-top-right',
              });
            }

            this.closeEvent.emit('Closing Modal');
            this.activeModal.close();
          },
          () => {
            this.toastr.error('An error occurred.', 'Error', {
              positionClass: 'toast-top-right',
            });
          }
        );
    } else {
      // Update
      this._commonService
        .putData(
          `${environment.UpdateGroupFarePassengers}?agentId=${agentId}`,
          {
            id: this.groupFarePassenger.id,
            ...this.passengerForm.value,
          }
        )
        .subscribe((res: any) => {
          if (res.isSuccess) {
            this.toastr.success(res.message, 'Success', {
              positionClass: 'toast-top-right',
            });
          } else {
            this.toastr.error(res.message, 'Error', {
              positionClass: 'toast-top-right',
            });
          }

          this.closeEvent.emit('Closing Modal');
          this.activeModal.close();
        });
    }
  }

  onClose() {
    this.activeModal.close('Modal closed');
  }

  getCountryList() {
    this._commonService.getData(environment.countryDrpodownList).subscribe(
      (res: any) => {
        this.countryList = res;
      },
      (error) => {}
    );
  }

  getAgentList() {
    this._commonService
      .getData(environment.agentinfoDrpodownList)
      .subscribe((res: any) => {
        this.agentList = res;
      });
  }

  formatDateForInput(date) {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0'); // Months are 0-based, so add 1
    const day = String(date.getDate()).padStart(2, '0'); // Ensure 2 digits

    return `${year}-${month}-${day}`;
  }
}
