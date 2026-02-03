import { Component, Input, OnInit } from '@angular/core';
import { FormArray, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { NgbActiveModal, NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { CommonService } from 'src/app/shared/service/common.service';
import { NotificationService } from 'src/app/shared/service/notification.service';
import { environment } from 'src/environments/environment';
import { ClientSettings } from 'src/settings/clientSettings';
import { ReissueOldTicketViewComponent } from '../reissue-old-ticket-view/reissue-old-ticket-view.component';
import { ActivatedRoute } from '@angular/router';

@Component({
    selector: 'app-reissue-booking-entry',
    templateUrl: 'reissue-booking-entry.component.html',
    styleUrls: [ 'reissue-booking-entry.component.scss' ]
})
export class ReissueBookingEntryComponent implements OnInit {
    @Input() reissueRequestId: any;

    clientInfo: any;
    formGroup: FormGroup;

    currentDateTime: string = new Date().toISOString();
    airportDropdownList: any = [];
    reissueBookingInfo: any;

    hasAdultPax: boolean = false;
    hasChildPax: boolean = false;
    hasInfantPax: boolean = false;

    
    urlStatus = '';
    uniqueTransID = '';
    isOldTicketView: boolean = false;
    responseData: any;

    constructor(
        private route: ActivatedRoute,
        private commonService: CommonService,
        private notificationService: NotificationService,
        private activeModal: NgbActiveModal,
        private fb: FormBuilder,
        private modalService: NgbModal
    ) {
        this.clientInfo = new ClientSettings().getClientInfo();
        this.initializeForm();
    }

    ngOnInit(): void {
        this.getAirportDropdownList();
        this.getBasicInfoForBooking();
    }

    private initializeForm(): void {
        this.formGroup = this.fb.group({
            bookingCode: [ { value: '', disabled: true } ],
            ticketStatus: [ { value: '', disabled: true } ],
            pnr: [ null, Validators.required ],
            airlinePNRs: [ null, Validators.required ],
            passengerTickets: this.fb.array([]),
            segmentGroups: this.fb.array([]),
        });
    }

    get passengerTickets(): FormArray {
        return this.formGroup.get('passengerTickets') as FormArray;
    }

    get segmentGroups(): FormArray {
        return this.formGroup.get('segmentGroups') as FormArray;
    }

    private createGroupForm(): FormGroup {
        return this.fb.group({
            groupName: [ null, Validators.required ],
            origin: [ null, Validators.required ],
            destination: [ null, Validators.required ],
            expectedFlightDate: [ null, Validators.required ],
            segmentList: this.fb.array([ this.createSegmentForm() ])
        });
    }

    private createSegmentForm(segment: any = {}): FormGroup {
        const formControls: any = {
            origin: [ segment?.origin, Validators.required ],
            destination: [ segment?.destination, Validators.required ],
            departure: [ segment?.departureDate, Validators.required ],
            arrival: [ segment?.arrivalDate, Validators.required ],
            operationCarrier: [ null, Validators.required ],
            flightNumber: [ null, Validators.required ],
            cabinClass: [ segment?.cabinClass, Validators.required ],
            bookingCode: [ segment?.rbd, Validators.required ],
            equipment: [ null, Validators.required ],
            originTerminal: [ null, Validators.required ],
            destinationTerminal: [ null, Validators.required ],
            fareBasisCode: [ null ],
            travelTime: [ null, Validators.required ],
        };

        if (this.hasAdultPax) {
            formControls[ 'adultBaggageAmount' ] = [ segment?.adultBaggageAmount, Validators.required ];
            formControls[ 'adultBaggageUnit' ] = [ segment?.adultBaggageUnit, Validators.required ];
        }

        if (this.hasChildPax) {
            formControls[ 'childBaggageAmount' ] = [ segment?.childBaggageAmount, Validators.required ];
            formControls[ 'childBaggageUnit' ] = [ segment?.childBaggageUnit, Validators.required ];
        }

        if (this.hasInfantPax) {
            formControls[ 'infantBaggageAmount' ] = [ segment?.infantBaggageAmount, Validators.required ];
            formControls[ 'infantBaggageUnit' ] = [ segment?.infantBaggageUnit, Validators.required ];
        }

        return this.fb.group(formControls);
    }


    addGroup(): void {
        this.segmentGroups.push(this.createGroupForm());
    }

    addSegmentToGroup(groupIndex: number): void {
        const group = this.segmentGroups.at(groupIndex) as FormGroup;
        const segmentList = group.get('segmentList') as FormArray;
        segmentList.push(this.createSegmentForm());
    }

    removeSegmentFromGroup(groupIndex: number, segmentIndex: number): void {
        const group = this.segmentGroups.at(groupIndex) as FormGroup;
        const segmentList = group.get('segmentList') as FormArray;
        segmentList.removeAt(segmentIndex);
    }

    submitFormData(): void {
        if (!this.formGroup.valid) {
            this.formGroup.markAllAsTouched();
            this.notificationService.showError(`Some required fields are empty`, 'Error');
            return;
        }

        const formValue = this.formGroup.value;
        const currentDate = new Date();

        for (const segGroup of formValue.segmentGroups || []) {
            const firstSegment = segGroup.segmentList?.[ 0 ];
            const lastSegment = segGroup.segmentList?.[ segGroup.segmentList.length - 1 ];

            if (segGroup.origin !== firstSegment?.origin || segGroup.destination !== lastSegment?.destination) {
                this.notificationService.showError(
                    `The origin and destination of Group ${segGroup.groupName} (${segGroup.origin} - ${segGroup.destination}) do not match the first (${firstSegment?.origin}) and last (${lastSegment?.destination}) segments.`,
                    'Journey Group Error'
                );
                return;
            }

            let prevArrivalDate: Date | null = null;
            let expectedFlightDate = new Date(segGroup.expectedFlightDate);

            for (const segment of segGroup.segmentList || []) {
                
                if (new Date(segment.departure) > new Date(segment.arrival)) {
                    this.notificationService.showError(
                        `In Group ${segGroup.groupName} (${segGroup.origin} - ${segGroup.destination}), segment with departure on ${segment.departure} and arrival on ${segment.arrival} has invalid timings: Departure must be earlier than arrival.`,
                        'Segment Timing Error'
                    );
                    return;
                }

                if (prevArrivalDate && new Date(segment.departure) <= prevArrivalDate) {
                    this.notificationService.showError(
                        `In Group ${segGroup.groupName} (${segGroup.origin} - ${segGroup.destination}), segment with departure on ${segment.departure} cannot be earlier than or equal to the arrival of the previous segment ending on ${prevArrivalDate}.`,
                        'Segment Sequence Error'
                    );
                    return;
                }

                // if (expectedFlightDate >= new Date(segment.departure) || expectedFlightDate >= new Date(segment.arrival)) {
                //     this.notificationService.showError(
                //         `In Group ${segGroup.groupName} (${segGroup.origin} - ${segGroup.destination}), segment's Departure date ${segment.departure} or Arrival date ${segment.arrival} must be greater than the Expected flight date ${expectedFlightDate}.`,
                //         'Segment Timing Error'
                //     );
                //     return;
                // }

                if (new Date(segment.departure) < currentDate) {
                    this.notificationService.showError(
                        `In Group ${segGroup.groupName} (${segGroup.origin} - ${segGroup.destination}), Departure DateTime must be Greater than current DateTime.`,
                        'Segment Timing Error'
                    );
                    return;
                }
                
                if (new Date(segment.arrival) < currentDate) {
                    this.notificationService.showError(
                        `In Group ${segGroup.groupName} (${segGroup.origin} - ${segGroup.destination}), Arrival DateTime must be Greater than current DateTime..`,
                        'Segment Timing Error'
                    );
                    return;
                }

                prevArrivalDate = new Date(segment.arrival);
            }
        }

        let serialNo = 0;
        const payload = {
            reissueRequestId: this.reissueRequestId,
            pnr: formValue.pnr,
            airlinePNRs: formValue.airlinePNRs,
            passengerTickets: formValue.passengerTickets.map((ticket: any) => ({
                ticketId: ticket.ticketId,
                ticketNumbers: ticket.ticketNumber,
            })),
            segmentGroups: formValue.segmentGroups.map((group: any) => ({
                groupName: group.groupName,
                segments: group.segmentList.map((segment: any) => ({
                    origin: segment.origin,
                    destination: segment.destination,
                    departure: segment.departure,
                    arrival: segment.arrival,
                    operationCarrier: segment.operationCarrier,
                    flightNumber: segment.flightNumber,
                    cabinClass: segment.cabinClass,
                    bookingCode: segment.bookingCode,
                    equipment: segment.equipment,
                    travelTime: segment.travelTime,
                    originTerminal: segment.originTerminal,
                    destinationTerminal: segment.destinationTerminal,
                    fareBasisCode: segment.fareBasisCode,
                    adultBaggageAmount: segment.adultBaggageAmount || 0,
                    adultBaggageUnit: segment.adultBaggageUnit || '',
                    childBaggageAmount: segment.childBaggageAmount || 0,
                    childBaggageUnit: segment.childBaggageUnit || '',
                    infantBaggageAmount: segment.infantBaggageAmount || 0,
                    infantBaggageUnit: segment.infantBaggageUnit || '',
                    serialNo: serialNo++,
                }))
            }))
        };

        this.commonService.postData(environment.flightExchangeTicketReissueEntry, payload).subscribe(
            (response: any) => {
                if (response.isSuccess) {
                    this.notificationService.showSuccess('Data submitted successfully!', 'Ticket Reissue');
                    this.activeModal.close(true);
                }
                else {
                    this.notificationService.showError(response.message, 'Ticket Reissue');
                }
            },
            (error) => {
                this.notificationService.showError('Error submitting data', 'Ticket Reissue');
                console.error('Submission error:', error);
            }
        );
    }

    // calculateTravelTime(departure: string, arrival: string): string {
    //     if (!departure || !arrival) {
    //         return '';
    //     }

    //     const departureDate = new Date(departure);
    //     const arrivalDate = new Date(arrival);

    //     if (isNaN(departureDate.getTime()) || isNaN(arrivalDate.getTime())) {
    //         return '';
    //     }

    //     const diffMs = arrivalDate.getTime() - departureDate.getTime();
    //     if (diffMs < 0) {
    //         return 'Invalid Time Range';
    //     }

    //     const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));
    //     const diffHours = Math.floor((diffMs % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
    //     const diffMinutes = Math.floor((diffMs % (1000 * 60 * 60)) / (1000 * 60));

    //     return `${diffDays > 0 ? diffDays + 'd ' : ''}${diffHours > 0 ? diffHours + 'h ' : ''}${diffMinutes > 0 ? diffMinutes + 'm' : ''}`.trim();
    // }


    private populatePassengerTickets(passengers: any[]): void {
        const passengerTicketsArray = this.passengerTickets;
        passengerTicketsArray.clear();

        this.hasAdultPax = passengers.some(pax => pax.passengerType === 'ADT')
        this.hasChildPax = passengers.some(pax => pax.passengerType === 'CHD' || pax.passengerType === "CNN")
        this.hasInfantPax = passengers.some(pax => pax.passengerType === 'INF' || pax.passengerType === "INS")

        passengers?.forEach(passenger => {
            passengerTicketsArray.push(
                this.fb.group({
                    ticketId: [ passenger.ticketId ],
                    passengerName: [ passenger.passengerName ],
                    passengerType: [ passenger.passengerType ],
                    oldTicketNumber: [ passenger.oldTicketNumber ],
                    ticketNumber: [ null, Validators.required ],
                })
            );
        });
    }

    private populateGroupList(segments: any[]): void {
        const groupListArray = this.segmentGroups;
        groupListArray.clear();

        const groupedSegments = segments.reduce((acc, segment) => {
            if (!acc[ segment.groupName ]) {
                acc[ segment.groupName ] = {
                    groupName: segment.groupName,
                    origin: segment.origin,
                    destination: segment.destination,
                    expectedFlightDate: segment.expectedFlightDate,
                    segments: []
                };
            }
            acc[ segment.groupName ].segments.push(segment);
            return acc;
        }, {});

        Object.values(groupedSegments)
            .sort((a: any, b: any) => a.groupName - b.groupName)
            .forEach((segmentGroup: any) => {
                const groupForm = this.createGroupForm();
                groupForm.patchValue({
                    groupName: segmentGroup.groupName,
                    origin: segmentGroup.origin,
                    destination: segmentGroup.destination,
                    expectedFlightDate: segmentGroup.expectedFlightDate,
                });

                const segmentListArray = groupForm.get('segmentList') as FormArray;
                segmentListArray.clear()
                segmentGroup.segments
                    .sort((a: any, b: any) => a.departureDate - b.departureDate)
                    .forEach((segment: any) => {
                        const segmentForm = this.createSegmentForm(segment)
                        segmentListArray.push(segmentForm)
                    })

                groupListArray.push(groupForm);
            })
    }


    private getBasicInfoForBooking(): void {
        const url = `${environment.flightExchangeGetBasicInfoForTicketReissue}?ReissueRequestId=${this.reissueRequestId}`;
        this.commonService.getData(url).subscribe(
            (res: any) => {
                if (res?.data) {
                    this.uniqueTransID = res.data.bookingCode,
                    this.reissueBookingInfo = res.data;
                    this.formGroup.patchValue({
                        bookingCode: res.data.bookingCode,
                        ticketStatus: res.data.bookingStatus,
                    });
                    this.populatePassengerTickets(res.data.bookingPassengers || []);
                    this.populateGroupList(res.data.bookingSegments || []);
                }
            },
            error => console.error('Error fetching booking info:', error)
        );
    }

    private getAirportDropdownList(): void {
        this.commonService.getData(environment.AirportsDropdown).subscribe(
            (res: any) => {
                this.airportDropdownList = res?.filter(x => x.id);
            },
            error => console.error('Error fetching airport dropdown:', error)
        );
    }

    closeModal(): void {
        this.activeModal.close(false);
    }

    OpenOldTicket() {
        this.uniqueTransID = this.uniqueTransID;
        this.urlStatus = this.route.snapshot.paramMap.get('urlStatus');
        const statusToSend =
        this.urlStatus === 'Issued' ? 'Confirmed' :
        this.urlStatus === 'Cancel' ? 'Cancelled' :
        this.urlStatus;
        if(this.isOldTicketView == false){
            this.isOldTicketView = true;
            this.commonService.getData(environment.airTicketingDetails + '/' + this.uniqueTransID + '/' + statusToSend )
            .subscribe((res: any) => {
              if (res.ticketInfo !== undefined) {

                this.responseData = res;    
                  const modalRef = this.modalService.open(ReissueOldTicketViewComponent, {
                      size: 'xl',
                      backdrop: 'static',
                      scrollable: true
                    });
                    modalRef.componentInstance.title = 'Old Ticket View';
                    modalRef.componentInstance.ticketInfo = res.ticketInfo;
                    modalRef.componentInstance.pnrInfo = res.pnrInfo;
                    modalRef.componentInstance.passengerInfo = res.passengerInfo;
                    modalRef.componentInstance.segments = res.segments;
                    modalRef.componentInstance.fareBreakdown = res.fareBreakdown;
                    modalRef.componentInstance.penalty = res.penalty;
                  //   modalRef.componentInstance.extraServices = res.extraServices;
                  //   modalRef.componentInstance.partialPaymentInfo = res.partialPaymentInfo;
                  //   modalRef.componentInstance.serviceCharge = res.serviceCharge;
                  //   modalRef.componentInstance.reissueHistoryDropdown = res.reissueHistoryDropdown;
                
                  //   modalRef.result.then(() => {
                  //   });
                
              } else {
                this.notificationService.showError(res.error !== undefined && res.error !== null && res.error !== '' ? res.error
                  : 'No ticket found with ' + this.uniqueTransID, 'Please Try again!');
              }
            },
              () => {
                this.notificationService.showError('No ticket found with ' + this.uniqueTransID, 'Please Try again!');
              });
        
        }else{
            if (this.responseData !== undefined) {
                const modalRef = this.modalService.open(ReissueOldTicketViewComponent, {
                    size: 'xl',
                    backdrop: 'static',
                    scrollable: true
                  });
                  modalRef.componentInstance.title = 'Old Ticket View';
                  modalRef.componentInstance.ticketInfo = this.responseData.ticketInfo;
                  modalRef.componentInstance.pnrInfo = this.responseData.pnrInfo;
                  modalRef.componentInstance.passengerInfo = this.responseData.passengerInfo;
                  modalRef.componentInstance.segments = this.responseData.segments;
                  modalRef.componentInstance.fareBreakdown = this.responseData.fareBreakdown;
                  modalRef.componentInstance.penalty = this.responseData.penalty;
            } else {
                this.notificationService.showError('No ticket found with ' + this.uniqueTransID, 'Please Try again!');
              }
        }
    
    }
}
