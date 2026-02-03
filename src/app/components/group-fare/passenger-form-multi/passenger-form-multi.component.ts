import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
import { GroupFareFlight } from '../group-fare-flight.model';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { CommonService } from 'src/app/shared/service/common.service';
import { environment } from 'src/environments/environment';
import { ToastrService } from 'ngx-toastr';
import { GroupFarePassenger } from '../group-fare-passenger.model';

@Component({
  selector: 'app-passenger-form-multi',
  templateUrl: './passenger-form-multi.component.html',
  styleUrls: ['./passenger-form-multi.component.scss'],
})
export class PassengerFormMultiComponent implements OnInit {
  @Input() groupFareId?: number;
  @Input() hr?: number;
  @Input() paxCount?: { adultCount: number; childCount: number };
  @Output() closeEvent = new EventEmitter<any>();

  public title: string = 'Add New Passenger(s)';
  public passengerForm: FormGroup;
  public formSubmitted: boolean;
  public countryList = [];
  public agentList = [];
  private isDomesticPassenger: boolean = true;
  public isFormCollapsed: boolean[] = [];
  public totalPaxCount = 0;
  public partialPaymentEligibility: any = null;

  constructor(
    public activeModal: NgbActiveModal,
    private formBuilder: FormBuilder,
    private _commonService: CommonService,
    private toastr: ToastrService
  ) {
    this.passengerForm = formBuilder.group({
      agentId: [null, Validators.required],
      groupFareId: [null, Validators.required],
      agentRemarks: [null],
      isPartialPayment: [0, Validators.required],
      hr: [null, Validators.required],
      farePassengerInfo: formBuilder.array([]),
    });
  }

  ngOnInit(): void {
    this.formSubmitted = false;
    this.totalPaxCount =
      (this.paxCount?.adultCount ?? 0) + (this.paxCount?.childCount ?? 0);
    this.getCountryList();
    this.getAgentList();

    this.passengerForm.controls.agentId.valueChanges.subscribe((id) => {
      this.getPartialPaymentEligibility();
    });

    if (this.groupFareId) {
      this._commonService
        .getData(
          environment.GetIsDomesticPassenger +
            `?groupFareId=${this.groupFareId}`
        )
        .subscribe((res) => {
          this.isDomesticPassenger = res.data;

          this.constructPassengerForm();
        });
    }
  }

  // Helper method to get the 'farePassengerInfo' FormArray inside a passengerForm
  get passengers(): any {
    return this.passengerForm.get('farePassengerInfo') as any;
  }

  addPassengerForm() {
    // this.isFormCollapsed.push(false);

    let passenger;

    if (this.isDomesticPassenger == true) {
      passenger = this.formBuilder.group({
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
        ticketNumber: [null],
        pnr: [null],
      });
    } else {
      passenger = this.formBuilder.group({
        title: [null, Validators.required],
        first: [null, Validators.required],
        last: [null, Validators.required],
        dateOfBirth: [null],
        passengerType: [null, Validators.required],
        gender: [null, Validators.required],
        email: [null],
        phone: [null, Validators.required],
        phoneCountryCode: [null],
        cityName: [null],
        documentType: [null],
        documentNumber: [null, Validators.required],
        expireDate: [null, Validators.required],
        frequentFlayerNumber: [null],
        documentIssuingCountry: [null, Validators.required],
        nationality: [null, Validators.required],
        // isLeadPax: [false],
        passportCopy: [null, Validators.required],
        visaCopy: [null, Validators.required],
        isPassportS3: [null],
        isVisaS3: [null],
        isQuickPassenger: [false],
        ticketNumber: [null],
        pnr: [null],
      });
    }

    this.passengers.push(passenger);
  }

  constructPassengerForm() {
    for (let i = 0; i < this.totalPaxCount; ++i) {
      this.addPassengerForm();
    }
  }

  removePaxForm(formIndex: number) {
    this.isFormCollapsed.splice(formIndex, 1);

    // const formSegment = this.passengerForm.value.flightSegments[formIndex];

    this.passengers.removeAt(formIndex);
  }

  togglePaxFormCollapse(formIndex: number) {
    this.isFormCollapsed[formIndex] = !this.isFormCollapsed[formIndex];
  }

  onPassportPicked(event, index) {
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
          this.passengers.controls[index].patchValue({ passportCopy: res.data });
        } else {
          this.toastr.error("Couldn't upload passport.", 'Error');
        }
      });
  }

  onVisaPicked(event, index) {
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
          this.passengers.controls[index].patchValue({ visaCopy: res.data });
        } else {
          this.toastr.error("Couldn't upload visa.", 'Error');
        }
      });
  }

  onSubmit() {
    const agentId = this.passengerForm.controls.agentId.value ?? '';

    this.formSubmitted = true;

    this.passengerForm.controls.hr.setValue(this.hr);
    this.passengerForm.controls.groupFareId.setValue(this.groupFareId);

    for (const paxForm of this.passengers.controls) {
      if (
        paxForm.controls.phoneCountryCode.value &&
        paxForm.controls.phoneCountryCode.value.length > 5
      ) {
        this.toastr.error('Country Code cannot exceed 5 characters', 'Error', {
          positionClass: 'toast-top-right',
        });
        return;
      }

      if (
        paxForm.controls.phone.value &&
        paxForm.controls.phone.value.length > 21
      ) {
        this.toastr.error('Phone cannot exceed 20 characters', 'Error', {
          positionClass: 'toast-top-right',
        });
        return;
      }
    }

    // let leadPaxCount = 0;

    // for (const paxForm of this.passengers.controls) {
    //   if (paxForm.controls.isLeadPax.value) {
    //     ++leadPaxCount;
    //   }
    // }

    // if (leadPaxCount == 0) {
    //   this.toastr.error(
    //     'One passenger must be selected as lead PAX.',
    //     'Error',
    //     {
    //       positionClass: 'toast-top-right',
    //     }
    //   );
    //   return;
    // } else if (leadPaxCount > 1) {
    //   this.toastr.error(
    //     'A booking cannot have more than one lead PAX.',
    //     'Error',
    //     {
    //       positionClass: 'toast-top-right',
    //     }
    //   );
    //   return;
    // }

    // if (leadPaxCount > 1) {
    //   this.toastr.error(
    //     'A booking cannot have more than one lead PAX.',
    //     'Error',
    //     {
    //       positionClass: 'toast-top-right',
    //     }
    //   );
    //   return;
    // }

    if (!this.passengerForm.valid) {
      return;
    }

    this._commonService
      .postData(`${environment.CreateGroupFarePassengers}?agentId=${agentId}`, {
        agentRemarks: this.passengerForm.controls.agentRemarks.value,
        farePassengerInfo: this.passengerForm.controls.farePassengerInfo.value,
        groupFareId: this.passengerForm.controls.groupFareId.value,
        hr: this.hr,
        isPartialPayment: this.passengerForm.controls.isPartialPayment.value
      })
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

  getPartialPaymentEligibility() {
    const agentId = this.passengerForm.controls.agentId.value ?? '';

    this._commonService
      .getData(`${environment.groupfarePartialPaymentEligibilityCheck}?groupFareId=${this.groupFareId}&agentId=${agentId}`)
      .subscribe((res: any) => {
        this.partialPaymentEligibility = res.data;
      });
  }
}
