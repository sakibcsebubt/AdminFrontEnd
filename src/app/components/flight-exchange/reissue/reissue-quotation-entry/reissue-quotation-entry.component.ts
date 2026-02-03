import { Component, Input, OnInit } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { NgbActiveModal, NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { CommonService } from 'src/app/shared/service/common.service';
import { ConfirmationService } from 'src/app/shared/service/confirmation.service';
import { NotificationService } from 'src/app/shared/service/notification.service';
import { environment } from 'src/environments/environment';
import { ClientSettings } from 'src/settings/clientSettings';
import { ReissueOldTicketViewComponent } from '../reissue-old-ticket-view/reissue-old-ticket-view.component';

export class ReissueQuotationData {
    ticketId: number;
    passenger: string;
    ticketNumber: string;
    airlineFee: number;
    serviceCharge: number;
    // refundAmount: number;
    basePrice: number;
    tax: number;
    ait: number;
    discount: number;
    total: number;
    paxType: string;
    basePriceDifference: number;
    taxPriceDifference: number;
    actualPriceDifference: number;
    reissueAmount: number;
    newMarkup: number;
    newDiscount: number;
    newAIT: number;
    newCommission: number;
}

export class ReissueQuotationSegmentInformation {
    route: number;
    flightDate: string;
    expectedFlightDate: string;
    groupName: number;
    origin: string = '';
    originDate: string = '';
    destination: string = '';
    destinationDate: string = '';
    flightDuration: string = '';
    layoverDuration: string = '';
    layoverAirport: string = '';
    stop: string = '';
    cabinClass: string = '';
    rBD: string = '';
    fareType: string = '';
    refundable: string = '';
    adultBaggageAmount: string = '';
    adultBaggageUnit: string = '';
    childBaggageAmount: string = '';
    childBaggageUnit: string = '';
    infantBaggageAmount: string = '';
    infantBaggageUnit: string = '';
}

@Component({
    selector: 'app-reissue-quotation-entry',
    templateUrl: 'reissue-quotation-entry.component.html',
    styleUrls: ['reissue-quotation-entry.component.scss']
})

export class ReissueQuotationEntryComponent implements OnInit {

    @Input() reissueRequestId: any;
    @Input() editCount: any;

    client: ClientSettings = new ClientSettings();
    clientInfo: any;
    basicData: any;
    totalTicketPrice: number;
    actualPriceDifference: number;
    dataList: ReissueQuotationData[] = [];
    actualPriceDifferenceList: any;
    segmentList: ReissueQuotationSegmentInformation[] = [];
    validityPeriod: number = 30;
    adminRemarks: string = '';
    currentQuotation = [];
    mode: string = '';
    status: string = '';
    pnr: string = '';
    airlinePnr: string = '';
    totalReissueAmount: number;
    airportDropdownList: any = [];
    fareTypeDropdownList: any = [];
    refundTypeDropdownList: any = [];
    stopTypeDropdownList: any = [];
    cabinClassTypesDropdownList: any = [];

    hasAdultPax: boolean = false;
    hasChildPax: boolean = false;
    hasInfantPax: boolean = false;
    hasOrigin: boolean = true;
    hasDestination: boolean = true;
    hasExpectedFlightDate: boolean = true;
    hasOriginDate: boolean = true;
    hasDestinationDate: boolean = true;
    hasValidOriginDate: boolean = true;
    hasValidDestinationDate: boolean = true;
    hasValidDestinationDate2: boolean = true;
    hasValidOriginDestinationDate: boolean = true;
    currentDateTime: string = new Date().toISOString();

    urlStatus = '';
    uniqueTransID = '';
    isOldTicketView: boolean = false;
    responseData: any;

    constructor(
        private route: ActivatedRoute,
        public commonService: CommonService,
        public notificationService: NotificationService,
        public confirmationService: ConfirmationService,
        private activeModal: NgbActiveModal,
        private modalService: NgbModal,
    ) {
        this.clientInfo = this.client.getClientInfo();
    }

    ngOnInit(): void {
        this.getBasicData();
        console.log(this.editCount);
        this.getAirportDropdownList();
    }

    submit() {
        this.hasValidOriginDate = true;
        this.hasValidDestinationDate = true;
        this.hasValidDestinationDate2 = true;
        this.hasValidOriginDestinationDate = true;
        this.hasExpectedFlightDate = true;
        this.hasOrigin = true;
        this.hasOriginDate = true;
        this.hasDestination = true;
        this.hasDestinationDate = true;

        const dataToSend = {
            allowedForMin: this.validityPeriod,
            reissueQuotationEntryVMs: this.dataList,
            reissueQuotationSegmentInformationEntrys: this.segmentList,
            adminRemarks: this.adminRemarks,
            reissueRequestId: this.reissueRequestId,
            editCountFromOtherDimention: this.editCount,
            pnr: this.pnr?.trim(),
            airlinePnr: this.airlinePnr?.trim()
        }
        var preDestinationDate = new Date();

        this.segmentList.forEach(element => {
            if (!element.origin?.trim()) {
                this.hasOrigin = false;
            }
            var test = element.originDate?.trim();
            if (!element.originDate?.trim()) {
                this.hasOriginDate = false;
            }
            if (!element.destination?.trim()) {
                this.hasDestination = false;
            }
            if (!element.destinationDate?.trim()) {
                this.hasDestinationDate = false;
            }
            /*
            * Validation ommited for Expected Flight Date
            const expectedFlightDate = new Date(element.expectedFlightDate.trim());
            */
            const originDate = new Date(element.originDate.trim());
            const destinationDate = new Date(element.destinationDate.trim());
            const currentDate = new Date();
            /*
            * Validation ommited for Expected Flight Date
            if (originDate < expectedFlightDate || destinationDate < expectedFlightDate) {
                this.hasExpectedFlightDate = false;
            }
            */
            if (originDate < currentDate) {
                this.hasValidOriginDate = false;
            }
            if (destinationDate < currentDate) {
                this.hasValidDestinationDate2 = false;
            }
            if (originDate >= destinationDate) {
                this.hasValidDestinationDate = false;
            }
            if (preDestinationDate >= originDate) {
                this.hasValidOriginDestinationDate = false;
            }
            preDestinationDate = new Date(element.destinationDate.trim());

        });
        /*
        * Validation ommited for Expected Flight Date
        if (!this.hasExpectedFlightDate) {
            this.notificationService.showWarning(`Origin DateTime & Destination DateTime must be Greater than Expected Flight Date.`, 'Warning');
            return;
        }
        */
        if (!this.hasValidOriginDate) {
            this.notificationService.showWarning(`Origin DateTime must be Greater than current DateTime.`, 'Warning');
            return;
        }
        if (!this.hasValidDestinationDate2) {
            this.notificationService.showWarning(`Destination DateTime must be Greater than current DateTime.`, 'Warning');
            return;
        }
        if (!this.hasValidDestinationDate) {
            this.notificationService.showWarning(`Departure DateTime must be less than Arrival DateTime.`, 'Warning');
            return;
        }
        if (!this.hasValidOriginDestinationDate) {
            this.notificationService.showWarning(`Origin DateTime must be Greater than previous segment Destination DateTime.`, 'Warning');
            return;
        }
        if (!this.hasOrigin) {
            this.notificationService.showWarning(`Origin Is Required`, 'Warning');
            return;
        }
        if (!this.hasOriginDate) {
            this.notificationService.showWarning(`Origin Date Is Required`, 'Warning');
            return;
        }
        if (!this.hasDestination) {
            this.notificationService.showWarning(`Destination Is Required`, 'Warning');
            return;
        }
        if (!this.hasDestinationDate) {
            this.notificationService.showWarning(`Destination Date Is Required`, 'Warning');
            return;
        }
        if (dataToSend.adminRemarks?.length > 400) {
            this.notificationService.showWarning(`Admin Remarks can not be more than 400 characters. Current Length ${dataToSend.adminRemarks?.length ?? 0}`, 'Warning');
            return;
        }

        this.commonService.postData(environment.flightExchangeSaveReissueQuotation, dataToSend)
            .subscribe((res: any) => {
                if (res.isSuccess) {
                    this.notificationService.showSuccess(res.message, 'Success');
                    this.activeModal.close(true);
                } else {
                    this.notificationService.showError(res.message, 'Error');
                }
            }, () => {
                this.notificationService.showError('Something went wrong while saving data', 'Error');
            });
    }

    getBasicData() {
        this.commonService.getData(environment.flightExchangeGetReissueQuotationBasicInfo + `?reissueRequestId=${this.reissueRequestId}`)
            .subscribe((res: any) => {
                if (res.isSuccess === true) {
                    this.basicData = res.data;
                    console.log('Basic Data :', this.basicData);
                    this.dataList = [];
                    this.segmentList = [];
                    this.totalTicketPrice = 0;
                    this.pnr = this.basicData?.basicInfo?.pnr;
                    this.airlinePnr = this.basicData?.basicInfo?.airlinePnr;
                    this.fareTypeDropdownList = this.basicData.fareTypeDR;
                    this.refundTypeDropdownList = this.basicData.refundTypeDR;
                    this.stopTypeDropdownList = this.basicData.stopTypeDR;
                    this.cabinClassTypesDropdownList = this.basicData.allowedCabinClassTypes;

                    if (this.basicData?.currentQuotation?.length > 0) {
                        this.editCount = (this.basicData?.currentQuotation[0].editCount) + 1;
                        console.log(this.editCount, 'p');
                        this.mode = 'Edit';
                        this.adminRemarks = this.basicData?.basicInfo?.adminRemarks;
                        this.status = this.basicData?.currentQuotation[0].status;
                        if (this.basicData?.currentQuotation[0].pnr_P !== null && this.basicData?.currentQuotation[0].pnr_P !== '')
                            this.pnr = this.basicData?.currentQuotation[0].pnr_P;
                        if (this.basicData?.currentQuotation[0].airlinePnr_P !== null && this.basicData?.currentQuotation[0].airlinePnr_P !== '')
                            this.airlinePnr = this.basicData?.currentQuotation[0].airlinePnr_P;
                    }
                    else {
                        this.mode = 'Create';
                    }

                    this.hasAdultPax = this.basicData.passengers.some(pax => pax.passengerType === 'ADT')
                    this.hasChildPax = this.basicData.passengers.some(pax => pax.passengerType === 'CHD' || pax.passengerType === "CNN")
                    this.hasInfantPax = this.basicData.passengers.some(pax => pax.passengerType === 'INF' || pax.passengerType === "INS")

                    this.basicData?.passengers?.forEach(element => {
                        const data: ReissueQuotationData = {
                            ticketId: element.ticketId,
                            passenger: `${element.passengerName} (${element.passengerType})`,
                            ticketNumber: element.ticketNumber,
                            airlineFee: 0,
                            serviceCharge: 0,
                            reissueAmount: 0,
                            basePrice: 0,
                            tax: 0,
                            ait: 0,
                            discount: 0,
                            total: 0,
                            paxType: element.passengerType,
                            basePriceDifference: 0,
                            taxPriceDifference: 0,
                            newMarkup: 0,
                            newDiscount: 0,
                            newAIT: 0,
                            newCommission: 0,
                            actualPriceDifference: 0
                        }
                        if (this.basicData?.currentQuotation?.length > 0) {
                            const target = this.basicData?.currentQuotation?.find(x => x.ticketId === element.ticketId);
                            data.airlineFee = target?.airlineFee;
                            data.serviceCharge = target?.serviceCharge;
                            data.reissueAmount = target?.totalReissueAmount;
                            data.basePrice = target?.basePrice;
                            data.tax = target?.tax;
                            data.ait = target?.ait;
                            data.discount = target?.discount;
                            data.total = (target?.basePrice) + (target?.tax) + (target?.ait) + (target?.discount);
                            data.basePriceDifference = target?.basePriceDifference;
                            data.taxPriceDifference = target?.taxPriceDifference;
                            data.newMarkup = target?.newMarkup;
                            data.newDiscount = target?.newDiscount;
                            data.newAIT = target?.newAIT;
                            data.newCommission = target?.newCommission;
                            data.actualPriceDifference = target?.actualPriceDifference;
                        } else {
                            const flat = this.basicData?.appliedRule?.reissueFlat;
                            let fee = 0;
                            switch (element.passengerType) {
                                case 'ADT':
                                    fee = this.basicData?.basicInfo?.sector === "Domestic" ? this.basicData?.appliedRule?.adtReissueFee : this.basicData?.appliedRule?.adtReissueFeeInternational;
                                    break;
                                case 'CNN':
                                case 'CHD':
                                    fee = this.basicData?.basicInfo?.sector === "Domestic" ? this.basicData?.appliedRule?.childReissueFee : this.basicData?.appliedRule?.childReissueFeeInternational;
                                    break;
                                case 'INF':
                                    fee = this.basicData?.basicInfo?.sector === "Domestic" ? this.basicData?.appliedRule?.infReissueFee : this.basicData?.appliedRule?.infReissueFeeInternational;
                                    break;
                            }

                            const fare = this.basicData?.fare?.find(x => x.ticketId == element.ticketId);
                            const reissue = this.basicData?.reissueFare?.find(x => x.ticketId == element.ticketId);
                            data.serviceCharge = flat === true ? fee : (fare?.basePrice != null ? Math.round((fare?.basePrice * (fee / 100)) * 100) / 100 : 0) != null ? (fare?.basePrice != null ? Math.round((fare?.basePrice * (fee / 100)) * 100) / 100 : 0) : 0;
                            data.basePrice = fare?.basePrice != null ? fare?.basePrice : 0;
                            data.tax = fare?.tax != null ? fare?.tax : 0;
                            data.ait = fare?.ait != null ? fare?.ait : 0;
                            data.discount = fare?.discount != null ? fare?.discount : 0;
                            data.total = (fare?.basePrice) + (fare?.tax) + (fare?.ait) + (fare?.discount) + (reissue?.totalCharge);
                            data.airlineFee = fare?.airlineFee != null ? fare?.airlineFee : 0;
                            data.basePriceDifference = fare?.basePriceDifference != null ? fare?.basePriceDifference : 0;
                            data.taxPriceDifference = fare?.taxPriceDifference != null ? fare?.taxPriceDifference : 0;
                            data.newMarkup = fare?.newMarkup != null ? fare?.newMarkup : 0;
                            data.newDiscount = fare?.newDiscount != null ? fare?.newDiscount : 0;
                            data.newAIT = fare?.newAIT != null ? fare?.newAIT : 0;
                            data.newCommission = fare?.newCommission != null ? fare?.newCommission : 0;
                            data.actualPriceDifference = fare?.actualPriceDifference != null ? fare?.actualPriceDifference : 0;
                        }
                        this.dataList.push(data);
                        this.calculateReissue(element.ticketId);
                        this.totalTicketPrice += data.total;
                    })

                    this.basicData?.segmentInformation?.forEach(element => {
                        const data: ReissueQuotationSegmentInformation = {
                            route: element.route,
                            flightDate: element.flightDate,
                            expectedFlightDate: element.expectedFlightDate,
                            groupName: null,
                            origin: '',
                            destination: '',
                            originDate: '',
                            destinationDate: '',
                            flightDuration: '',
                            layoverDuration: '',
                            layoverAirport: '',
                            stop: '',
                            cabinClass: '',
                            rBD: '',
                            fareType: '',
                            refundable: '',
                            adultBaggageAmount: '',
                            adultBaggageUnit: '',
                            childBaggageAmount: '',
                            childBaggageUnit: '',
                            infantBaggageAmount: '',
                            infantBaggageUnit: '',
                        }
                        if (this.basicData?.segmentInformation?.length > 0) {
                            const target = this.basicData?.segmentInformation?.find(x => x.groupName === element.groupName);
                            data.route = target?.route;
                            data.flightDate = target?.flightDate;
                            data.expectedFlightDate = target?.expectedFlightDate;
                            data.groupName = target?.groupName;
                            data.origin = target?.origin;
                            data.destination = target?.destination;
                            data.originDate = target?.departureDate;
                            data.destinationDate = target?.arrivalDate;
                            data.flightDuration = target?.flightDuration;
                            data.layoverDuration = target?.layoverDuration;
                            data.layoverAirport = target?.layoverAirport;
                            data.stop = target?.stop;
                            data.cabinClass = target?.cabinClass;
                            data.rBD = target?.rbd;
                            data.fareType = target?.fareType;
                            data.refundable = target?.refundable;
                            data.adultBaggageAmount = target?.adultBaggageAmount;
                            data.adultBaggageUnit = target?.adultBaggageUnit;
                            data.childBaggageAmount = target?.childBaggageAmount;
                            data.childBaggageUnit = target?.childBaggageUnit;
                            data.infantBaggageAmount = target?.infantBaggageAmount;
                            data.infantBaggageUnit = target?.infantBaggageUnit;
                        } else {
                            const target = this.basicData?.segmentInformation?.find(x => x.groupName === element.groupName);
                            data.route = target?.route;
                            data.flightDate = target?.flightDate;
                            data.expectedFlightDate = target?.expectedFlightDate;
                            data.groupName = target?.groupName;
                            data.origin = target?.origin;
                            data.destination = target?.destination;
                            data.originDate = target?.originDate;
                            data.destinationDate = target?.destinationDate;
                            data.flightDuration = target?.flightDuration;
                            data.layoverDuration = target?.layoverDuration;
                            data.layoverAirport = target?.layoverAirport;
                            data.stop = target?.stop;
                            data.cabinClass = target?.cabinClass;
                            data.rBD = target?.rbd;
                            data.fareType = target?.fareType;
                            data.refundable = target?.refundable;
                            data.adultBaggageAmount = target?.adultBaggageAmount;
                            data.adultBaggageUnit = target?.adultBaggageUnit;
                            data.childBaggageAmount = target?.childBaggageAmount;
                            data.childBaggageUnit = target?.childBaggageUnit;
                            data.infantBaggageAmount = target?.infantBaggageAmount;
                            data.infantBaggageUnit = target?.infantBaggageUnit;
                        }
                        this.segmentList.push(data);
                    });

                } else {
                    this.notificationService.showError(res.message, 'Fail');
                }
            }, () => {
                this.notificationService.showError('Something went wrong', 'Error');
            });
    }

    calculateReissue(id) {
        const target = this.dataList.find(x => x.ticketId === id);
        target.reissueAmount = Math.round((target.serviceCharge + target.airlineFee + target.actualPriceDifference) * 100) / 100;
        this.totalReissueAmount = this.dataList.reduce((a, b) => a + b.reissueAmount, 0);
    }

    setElementValue(id: number, value: string, type: 'service' | 'airFee' | 'baseDef' | 'taxDef' | 'priDef', isFinal: boolean = false) {
        console.log(isFinal);


        const target = this.dataList.find(x => x.ticketId === id);
        const sameTypeOfPax = this.dataList.filter(x => x.paxType === target.paxType && x.ticketId === id);
        sameTypeOfPax.forEach(pax => {
            const domId = `${pax.ticketId.toString()}${type === 'service' ? 's' : type === 'airFee' ? 'a' : type === 'baseDef' ? 'b' : 'taxDef'}`;
            const element = document.getElementById(domId) as HTMLInputElement;


            if (element !== null) {
                var valueToSet = this.processNumberField(value, isFinal);
                element.value = valueToSet.displayValue;
                if (type === 'airFee') {
                    pax.airlineFee = valueToSet.variableValue;
                } else if (type === 'service') {
                    pax.serviceCharge = valueToSet.variableValue;
                } else if (type === 'baseDef') {
                    pax.basePriceDifference = valueToSet.variableValue;
                } else if (type === 'taxDef') {
                    pax.taxPriceDifference = valueToSet.variableValue;
                }
                else {
                    pax.actualPriceDifference = valueToSet.variableValue;
                }

                if (type === 'baseDef' || type === 'taxDef') {
                    this.commonService.getData(environment.flightExchangeGetReissueQuotationPriceDifference + `?ticketInfoId=${id}` + `&baseFareDifference=${pax.basePriceDifference}` + `&taxDifference=${pax.taxPriceDifference}`)
                        .subscribe((res: any) => {
                            if (res.isSuccess === true) {
                                this.actualPriceDifferenceList = res;
                                console.log('actualPriceDifferenceList', this.actualPriceDifferenceList)
                                pax.newMarkup = this.actualPriceDifferenceList.data.newMarkup;
                                pax.newDiscount = this.actualPriceDifferenceList.data.newDiscount;
                                pax.newAIT = this.actualPriceDifferenceList.data.newAIT;
                                pax.newCommission = this.actualPriceDifferenceList.data.newCommission;
                                pax.actualPriceDifference = this.actualPriceDifferenceList.data.actualPriceDifference;
                                this.calculateReissue(pax.ticketId);
                            } else {
                                this.notificationService.showError(res.message, 'Fail');
                            }
                        }, () => {
                            this.notificationService.showError('Something went wrong', 'Error');
                        });
                }

                this.calculateReissue(pax.ticketId);
            }
        });
    }

    processNumberField(value: string, isFinal: boolean = false, intOnly: boolean = false): any {
        if (intOnly) {
            const parsedValue = parseFloat(value);
            const valueToReturn = !isNaN(parsedValue) ? Math.max(Math.round(parsedValue), 0) : 0;
            return { displayValue: valueToReturn.toString(), variableValue: valueToReturn };
        }
        else {
            let displayValue: string = value;
            let variableValue: number = 0;

            if (value.indexOf('.') !== -1) {
                let parts = value.split('.');
                displayValue = parts[0] + '.' + (parts[1] ? parts[1] : '');
            }

            const parsedValue = parseFloat(displayValue);
            if (isFinal) {
                displayValue = isNaN(parsedValue) ? '0' : parsedValue.toString();
                variableValue = isNaN(parsedValue) ? 0 : Math.round(parsedValue * 100) / 100;
            } else {
                variableValue = isNaN(parsedValue) ? 0 : parsedValue;
            }

            if (variableValue < 0) {
                displayValue = '0';
                variableValue = 0;
            }
            return { displayValue, variableValue };
        }
    }

    processValidityPeriod() {
        var domElement = document.getElementById('validityPeriod') as HTMLInputElement;
        var valueToSet = this.processNumberField(this.validityPeriod?.toString() ?? '0', false, true);
        this.validityPeriod = valueToSet.variableValue;
        domElement.value = valueToSet.displayValue;
    }

    public decline() {
        this.activeModal.close(false);
    }
    setValue(id: number, value: string, type: string, isFinal: boolean = false) {
        const segment = this.segmentList.filter(x => x.groupName === id);
        segment.forEach(seg => {
            if (type === 'origin') {
                seg.origin = value;
            } else if (type === 'originDate') {
                seg.originDate = value;
            } else if (type === 'destination') {
                seg.destination = value;
            } else if (type === 'destinationDate') {
                seg.destinationDate = value;
            } else if (type === 'flightDuration') {
                seg.flightDuration = value;
            } else if (type === 'layoverDuration') {
                seg.layoverDuration = value;
            } else if (type === 'layoverAirport') {
                seg.layoverAirport = value;
            } else if (type === 'stop') {
                seg.stop = value;
            } else if (type === 'cabinClass') {
                seg.cabinClass = value;
            } else if (type === 'rBD') {
                seg.rBD = value;
            } else if (type === 'fareType') {
                seg.fareType = value;
            } else if (type === 'adultBaggageAmount') {
                seg.adultBaggageAmount = value;
            } else if (type === 'adultBaggageUnit') {
                seg.adultBaggageUnit = value;
            } else if (type === 'childBaggageAmount') {
                seg.childBaggageAmount = value;
            } else if (type === 'childBaggageUnit') {
                seg.childBaggageUnit = value;
            } else if (type === 'infantBaggageAmount') {
                seg.infantBaggageAmount = value;
            } else if (type === 'infantBaggageUnit') {
                seg.infantBaggageUnit = value;
            }
        });
    }
    private getAirportDropdownList(): void {
        this.commonService.getData(environment.AirportsDropdown).subscribe(
            (res: any) => {
                this.airportDropdownList = res?.filter(x => x.id);
            },
            error => console.error('Error fetching airport dropdown:', error)
        );
    }

    OpenOldTicket() {
        this.uniqueTransID = this.basicData?.basicInfo?.uniqueTransIdBooking;
        this.urlStatus = this.route.snapshot.paramMap.get('urlStatus');
        const statusToSend =
            this.urlStatus === 'Issued' ? 'Confirmed' :
                this.urlStatus === 'Cancel' ? 'Cancelled' :
                    this.urlStatus;
        if (this.isOldTicketView == false) {
            this.isOldTicketView = true;
            this.commonService.getData(environment.airTicketingDetails + '/' + this.uniqueTransID + '/' + statusToSend)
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
                    } else {
                        this.notificationService.showError(res.error !== undefined && res.error !== null && res.error !== '' ? res.error
                            : 'No ticket found with ' + this.uniqueTransID, 'Please Try again!');
                    }
                },
                    () => {
                        this.notificationService.showError('No ticket found with ' + this.uniqueTransID, 'Please Try again!');
                    });

        } else {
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

    getReissueFee(type: 'adt' | 'child' | 'inf'): string {
        const sector = this.basicData?.basicInfo?.sector;
        const isInternational = sector === 'International';

        switch (type) {
            case 'adt':
                return isInternational
                    ? this.basicData?.appliedRule?.adtReissueFeeInternational
                    : this.basicData?.appliedRule?.adtReissueFee;
            case 'child':
                return isInternational
                    ? this.basicData?.appliedRule?.childReissueFeeInternational
                    : this.basicData?.appliedRule?.childReissueFee;
            case 'inf':
                return isInternational
                    ? this.basicData?.appliedRule?.infReissueFeeInternational
                    : this.basicData?.appliedRule?.infReissueFee;
            default:
                return '';
        }
    }

    getReissueFeeType(): string {
        return this.basicData?.appliedRule?.reissueFlat ? '(Flat)' : '(%)';
    }

    getSector(): string {
        return this.basicData?.basicInfo?.sector || '';
    }
}

