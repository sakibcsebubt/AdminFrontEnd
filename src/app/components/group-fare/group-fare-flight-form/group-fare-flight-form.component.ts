import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
import { GroupFareFlight } from '../group-fare-flight.model';
import {
  FormArray,
  FormBuilder,
  FormGroup,
  FormsModule,
  Validators,
} from '@angular/forms';
import { CommonService } from 'src/app/shared/service/common.service';
import { environment } from 'src/environments/environment';
import { ToastrService } from 'ngx-toastr';
import { GroupFareFlightSegment } from '../group-fare-flight-segment.model';
import { GroupFare } from '../group-fare.model';
import { isEnabled } from 'screenfull';

@Component({
  selector: 'app-group-fare-flight-form',
  templateUrl: './group-fare-flight-form.component.html',
  styleUrls: ['./group-fare-flight-form.component.scss'],
})
export class GroupFareFlightFormComponent implements OnInit {
  @Input() groupFare?: GroupFare;
  @Input() airportList: any[];
  @Input() airlineList: any[];
  @Output() closeEvent = new EventEmitter<any>();

  public title: string = 'Add New Flight';
  public flightForm: FormGroup;
  // public airportList = [];
  // public airlineList = [];
  public formSubmitted: boolean;
  private segmentsToBeDeleted = [];
  public isFormCollapsed: boolean[] = [];

  constructor(
    public activeModal: NgbActiveModal,
    private formBuilder: FormBuilder,
    private _commonService: CommonService,
    private toastr: ToastrService
  ) {
    this.flightForm = formBuilder.group({
      groupFareFlight: formBuilder.group({
        pnr: [null],
        noOfSeatAvailable: [0, Validators.required],
        totalSeats: [0, Validators.required],
        price: [0],
        commonJourneyType: ['One Way', Validators.required],
        timeOutInMinutes: [null, Validators.required],
        // lastPassengerInsertionTime: [null, Validators.required],
        lastPassengerInsertionTimeHours: [0, Validators.required],
        lastPassengerInsertionTimeMinutes: [0, Validators.required],
        platingCarrier: [null],
        isEnabled: [true],
      }),
      flightSegments: formBuilder.array([
        // formBuilder.group({
        //   groupFareId: [null],
        //   airLineCode: [null, Validators.required],
        //   flightType: [null],
        //   transitTime: [null],
        //   baggage: [null],
        //   meal: [false, Validators.required],
        //   baggageInfo: [null],
        //   departure: [null, Validators.required],
        //   arrival: [null, Validators.required],
        //   origin: [null, Validators.required],
        //   destination: [null, Validators.required],
        //   travelTime: [null, Validators.required],
        //   journeyType: [null],
        //   groupName: ["0", Validators.required], // 0 -> Depart, 1 -> Return
        //   serialNo: [null],
        // }),
      ]),
    });
  }

  ngOnInit(): void {
    this.formSubmitted = false;
    // this.getAirportList();
    // this.getAirlineList();

    if (this.groupFare) {
      this.title = 'Update Flight';
      this.constructGroupFareForm();
    }
  }

  constructGroupFareForm() {
    this.flightForm.get('groupFareFlight').setValue({
      pnr: this.groupFare.groupFareFlight.pnr,
      noOfSeatAvailable: this.groupFare.groupFareFlight.actualTotalSeats,
      totalSeats: this.groupFare.groupFareFlight.totalSeats,
      price: this.groupFare.groupFareFlight.price,
      isEnabled: this.groupFare.groupFareFlight.isEnabled,
      platingCarrier: this.groupFare.groupFareFlight.platingCarrier,
      // lastPassengerInsertionTime:
      //   this.groupFare.groupFareFlight.lastPassengerInsertionTime,
      lastPassengerInsertionTimeHours:
        this.groupFare.groupFareFlight.lastPassengerInsertionTimeHours,
      lastPassengerInsertionTimeMinutes:
        this.groupFare.groupFareFlight.lastPassengerInsertionTimeMinutes,
      timeOutInMinutes: this.secondsToMinutes(
        this.groupFare.groupFareFlight.timeOutInSeconds
      ),
      commonJourneyType: this.groupFare.flightSegments[0].journeyType,
    });

    for (const segment of this.groupFare.flightSegments) {
      this.addFlightForm(segment);
    }
  }

  // Helper method to get the 'segments' FormArray inside an flightForm
  get segments(): any {
    return this.flightForm.get('flightSegments') as any;
  }

  addFlightForm(flightSegment?: GroupFareFlightSegment) {
    this.isFormCollapsed.push(false);

    let segment;
    if (!flightSegment) {
      segment = this.formBuilder.group({
        groupFareId: [
          this.groupFare ? this.groupFare.groupFareFlight.id : null,
        ],
        airLineCode: [null, Validators.required],
        flightType: [null],
        transitTime: [null],
        baggage: [null],
        meal: [false, Validators.required],
        baggageInfo: [null],
        departure: [null, Validators.required],
        arrival: [null, Validators.required],
        origin: [null, Validators.required],
        destination: [null, Validators.required],
        travelTime: [null, Validators.required],
        journeyType: [null],
        groupName: [
          this.flightForm.get('groupFareFlight').get('commonJourneyType')
            .value == 'One Way'
            ? '0'
            : null,
          Validators.required,
        ],
        serialNo: [null],
        id: [null],
      });
    } else {
      segment = this.formBuilder.group({
        groupFareId: [flightSegment.groupFareId],
        airLineCode: [flightSegment.airLineCode, Validators.required],
        flightType: [flightSegment.flightType],
        transitTime: [flightSegment.transitTime],
        baggage: [flightSegment.baggage],
        meal: [flightSegment.meal, Validators.required],
        baggageInfo: [flightSegment.baggageInfo],
        departure: [flightSegment.departure, Validators.required],
        arrival: [flightSegment.arrival, Validators.required],
        origin: [flightSegment.origin, Validators.required],
        destination: [flightSegment.destination, Validators.required],
        travelTime: [flightSegment.travelTime, Validators.required],
        journeyType: [flightSegment.journeyType],
        groupName: [flightSegment.groupName, Validators.required],
        serialNo: [null],
        id: [flightSegment.id],
      });
    }

    this.segments.push(segment);
  }

  removeFlightForm(segmentFormIndex: number) {
    this.isFormCollapsed.splice(segmentFormIndex, 1);

    const formSegment = this.flightForm.value.flightSegments[segmentFormIndex];

    if (formSegment.id) {
      this.segmentsToBeDeleted.push(formSegment.id);
    }

    this.segments.removeAt(segmentFormIndex);
  }

  toggleFlightFormCollapse(formIndex: number) {
    this.isFormCollapsed[formIndex] = !this.isFormCollapsed[formIndex];
  }

  onSubmit() {
    this.formSubmitted = true;

    if (
      this.flightForm.get('groupFareFlight.commonJourneyType').value ==
        'Round Trip' &&
      !this.isValidRoundTripFlight()
    ) {
      this.toastr.error(
        'Please specify both depart and return flights for group fare.',
        'Error',
        {
          positionClass: 'toast-top-right',
        }
      );

      return;
    }

    let errorMessage = this.checkSegmentErrors();

    if (errorMessage) {
      this.toastr.error(errorMessage, 'Error', {
        positionClass: 'toast-top-right',
      });

      return;
    }

    errorMessage = this.checkBookingRemainingTimeErrors();

    if (errorMessage) {
      this.toastr.error(errorMessage, 'Error', {
        positionClass: 'toast-top-right',
      });

      return;
    }

    errorMessage = this.checkCapacityError();

    if (errorMessage) {
      this.toastr.error(errorMessage, 'Error', {
        positionClass: 'toast-top-right',
      });

      return;
    }

    errorMessage = this.checkBookingDeadlineError();

    if (errorMessage) {
      this.toastr.error(errorMessage, 'Error', {
        positionClass: 'toast-top-right',
      });

      return;
    }

    if (this.flightForm.get('groupFareFlight.commonJourneyType').value ==
        'Round Trip' && !this.hasValidRoundTripDates()) {
      this.toastr.error('Invalid round trip date configuration.', 'Error', {
        positionClass: 'toast-top-right',
      });

      return;
    }

    let groupFareObj = this.flightForm.value;
    groupFareObj.groupFareFlight = {
      ...groupFareObj.groupFareFlight,
      timeOutInSeconds: this.minutesToSeconds(
        groupFareObj.groupFareFlight.timeOutInMinutes ?? 0
      ),
    };

    let departureSerial = 0;
    let arrivalSerial = 0;

    for (let segment of groupFareObj.flightSegments) {
      segment.journeyType = this.flightForm.get(
        'groupFareFlight.commonJourneyType'
      ).value;

      if (segment.journeyType == 'Round Trip') {
        if (segment.groupName == '0') {
          segment.serialNo = departureSerial++;
        } else {
          segment.serialNo = arrivalSerial++;
        }
      } else {
        segment.groupName = '0';
        segment.serialNo = departureSerial++;
      }
    }

    if (this.flightForm.valid) {
      if (!this.groupFare) {
        // Create
        this._commonService
          .postData(environment.CreateGroupFare, groupFareObj)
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
      } else {
        // Update
        groupFareObj.groupFareFlight.id = this.groupFare.groupFareFlight.id;

        // for(let i = 0; i < groupFareObj.flightSegments.length; ++i) {
        //   let segment = groupFareObj.flightSegments[i];

        //   if(this.groupFare.flightSegments[i]) {
        //     segment.id = this.groupFare.flightSegments[i].id;
        //   }
        // }

        this._commonService
          .putData(environment.UpdateGroupFare, {
            ...groupFareObj,
            segmentsToBeRemoved: this.segmentsToBeDeleted,
          })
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
  }

  onClose() {
    this.activeModal.close('Modal closed');
  }

  getAirportList() {
    this._commonService.getData(environment.AirportsDropdown).subscribe(
      (res: any) => {
        this.airportList = res.filter((a) => a.id != 0);
      },
      (error) => {}
    );
  }

  getAirlineList() {
    this._commonService.getData(environment.airlineListDropdown).subscribe(
      (res: any) => {
        this.airlineList = res;
      },
      (error) => {}
    );
  }

  isValidRoundTripFlight() {
    let departCount = 0;
    let returnCount = 0;

    for (const segment of this.flightForm.value.flightSegments) {
      if (segment.groupName == '0') {
        ++departCount;
      } else {
        ++returnCount;
      }
    }

    return departCount > 0 && returnCount > 0;
  }

  hasValidRoundTripDates() {
    let maxRetDate = new Date(-8640000000000000);
    let minDepDate = new Date(8640000000000000);

    for (const segment of this.flightForm.value.flightSegments) {

      if (segment.groupName == '0') {
        // Depart
        if(maxRetDate < new Date(segment.arrival)) {
          maxRetDate = new Date(segment.arrival);
        }
      } else {
        // Return
        if(minDepDate > new Date(segment.departure)) {
          minDepDate = new Date(segment.departure);
        }
      }
    }

    console.log(maxRetDate);
    console.log(minDepDate);

    return maxRetDate < minDepDate;
  }

  checkSegmentErrors(): string {
    for (const segment of this.flightForm.value.flightSegments) {
      if (segment.origin == segment.destination) {
        return 'Origin and destination for a segment must be different';
      }

      if (segment.departure >= segment.arrival) {
        return "Arrival time can't come before departure time.";
      }
    }

    return '';
  }

  checkBookingRemainingTimeErrors(): string {
    const remainingHours = this.flightForm.value.groupFareFlight.lastPassengerInsertionTimeHours;
    const remainingMinutes = this.flightForm.value.groupFareFlight.lastPassengerInsertionTimeMinutes;

    if(remainingHours < 0) {
      return "Booking remaining hours cannot be less than 0";
    }

    if(remainingMinutes < 0 || remainingMinutes > 59) {
      return "Booking remaining minutes must be within 0 to 59";
    }

    return null;
  }

  checkCapacityError(): string {
    const availableSeats = this.flightForm.value.groupFareFlight.noOfSeatAvailable;
    const capacity = this.flightForm.value.groupFareFlight.totalSeats;

    if(availableSeats > capacity) {
      return "Avaliable seats can't exceed capacity";
    }

    return null;
  }

  checkBookingDeadlineError(): string {
    let minDepDate = new Date(8640000000000000);

    for (const segment of this.flightForm.value.flightSegments) {
      if (segment.groupName == '0') {
        if(minDepDate > new Date(segment.departure)) {
          minDepDate = new Date(segment.departure);
        }
      }
    }

    const lastBookingDateTime = this.addTime(this.flightForm.value.groupFareFlight.lastPassengerInsertionTimeHours, this.flightForm.value.groupFareFlight.lastPassengerInsertionTimeMinutes);

    if(lastBookingDateTime > minDepDate) {
      return "Last Booking time must be set before flight time.";
    }

    return null;
  }

  onClickRoundTrip() {
    (this.flightForm.get('flightSegments') as FormArray).controls.forEach(
      (control) => {
        control.get('groupName').setValue(null);
      }
    );
  }

  onClickOneWay() {
    (this.flightForm.get('flightSegments') as FormArray).controls.forEach(
      (control) => {
        control.get('groupName').setValue('0');
      }
    );
  }

  secondsToMinutes(seconds: number): number {
    return seconds / 60;
  }

  minutesToSeconds(minutes: number): number {
    return minutes * 60;
  }

  addTime(hours: number, minutes: number): Date {
    const now = new Date();
    now.setHours(now.getHours() + hours);
    now.setMinutes(now.getMinutes() + minutes);
    return now;
  }
}
