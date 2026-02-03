import { Component, Input, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
import { CommonService } from 'src/app/shared/service/common.service';
import { ConfirmationService } from 'src/app/shared/service/confirmation.service';
import { isNumber } from 'src/app/shared/service/NgbDateCustomParserFormatter';
import { NotificationService } from 'src/app/shared/service/notification.service';
import { environment } from 'src/environments/environment';
import { ClientSettings } from 'src/settings/clientSettings';

@Component({
    selector: 'app-flight-exchange-config-entry',
    templateUrl: 'flight-exchange-config-entry.component.html',
    styleUrls: [ 'flight-exchange-config-entry.component.scss' ]
})

export class FlightExchangeRulesEntryComponent implements OnInit {

    @Input() rowData: any = null;
    @Input() countryList: any[] = [];
    @Input() supplierList: any[] = [];
    @Input() agentList: any[] = [];

    client: ClientSettings = new ClientSettings();
    clientInfo: any;
    entryForm: FormGroup;
    actionPermission_list = [];
    airlineList = [];
    journeyTypeList = [];
    originAirportList = [];
    destinationAirportList = [];
    entryEdit = '';
    sameAsDomesticChecked: boolean = false;
    sameAsDomesticCheckedForVoid: boolean = false;
    reissueSameAsDomesticChecked: boolean = false;

    constructor(
        private formBuilder: FormBuilder,
        public commonService: CommonService,
        public notificationService: NotificationService,
        public confirmationService: ConfirmationService,
        private activeModal: NgbActiveModal
    ) {
        this.clientInfo = this.client.getClientInfo();
    }

    ngOnInit(): void {
        this.entryEdit = this.rowData !== null ? 'Edit' : 'Add';
        console.log(this.rowData, this.entryEdit);
        this.getJourneyTypeList();
        this.createForm();
    }

    createForm() {
        this.entryForm = this.formBuilder.group({
            id: [ this.rowData?.id ?? 0 ],
            supplierId: [ this.rowData?.supplierId, Validators.required ],
            airlineCode: [ this.rowData?.airlineCode, Validators.required ],
            journeyTypeId: [ this.rowData?.journeyTypeId, Validators.required ],
            allOriginAirport: [ this.rowData?.allOriginAirport ?? false, Validators.required ],
            allDestinationAirport: [ this.rowData?.allDestinationAirport ?? false, Validators.required ],
            originCountryCode: [ this.rowData?.originCountryCode ?? [] ],
            destinationCountryCode: [ this.rowData?.destinationCountryCode ?? [] ],
            origin: [ this.rowData?.origin ?? [] ],
            isExcludeOrigin: [ this.rowData?.isExcludeOrigin ?? false, Validators.required ],
            destination: [ this.rowData?.destination ?? [] ],
            isExcludeDestination: [ this.rowData?.isExcludeDestination ?? false, Validators.required ],
            void: [ this.rowData?.void ?? false, Validators.required ],
            voidFlat: [ this.rowData?.voidFlat ?? true, Validators.required ],
            adtVoidFee: [ this.rowData?.adtVoidFee ?? 0, Validators.compose([ Validators.required, Validators.min(0) ]) ],
            childVoidFee: [ this.rowData?.childVoidFee ?? 0, Validators.compose([ Validators.required, Validators.min(0) ]) ],
            infVoidFee: [ this.rowData?.infVoidFee ?? 0, Validators.compose([ Validators.required, Validators.min(0) ]) ],
            refund: [ this.rowData?.refund ?? false, Validators.required ],
            refundFlat: [ this.rowData?.refundFlat ?? true, Validators.required ],
            adtRefundFee: [ this.rowData?.adtRefundFee ?? 0, Validators.compose([ Validators.required, Validators.min(0) ]) ],
            childRefundFee: [ this.rowData?.childRefundFee ?? 0, Validators.compose([ Validators.required, Validators.min(0) ]) ],
            infRefundFee: [ this.rowData?.infRefundFee ?? 0, Validators.compose([ Validators.required, Validators.min(0) ]) ],

            adtRefundFeeInternational: [ this.rowData?.adtRefundFeeInternational ?? 0, Validators.compose([ Validators.required, Validators.min(0) ]) ],
            childRefundFeeInternational: [ this.rowData?.childRefundFeeInternational ?? 0, Validators.compose([ Validators.required, Validators.min(0) ]) ],
            infRefundFeeInternational: [ this.rowData?.infRefundFeeInternational ?? 0, Validators.compose([ Validators.required, Validators.min(0) ]) ],

            adtVoidFeeInternational: [ this.rowData?.adtVoidFeeInternational ?? 0, Validators.compose([ Validators.required, Validators.min(0) ]) ],
            childVoidFeeInternational: [ this.rowData?.childVoidFeeInternational ?? 0, Validators.compose([ Validators.required, Validators.min(0) ]) ],
            infVoidFeeInternational: [ this.rowData?.infVoidFeeInternational ?? 0, Validators.compose([ Validators.required, Validators.min(0) ]) ],

            reissue: [ this.rowData?.reissue ?? false, Validators.required ],
            reissueFlat: [ this.rowData?.reissueFlat ?? true, Validators.required ],
            adtReissueFee: [ this.rowData?.adtReissueFee ?? 0, Validators.compose([ Validators.required, Validators.min(0) ]) ],
            childReissueFee: [ this.rowData?.childReissueFee ?? 0, Validators.compose([ Validators.required, Validators.min(0) ]) ],
            infReissueFee: [ this.rowData?.infReissueFee ?? 0, Validators.compose([ Validators.required, Validators.min(0) ]) ],

            adtReissueFeeInternational: [ this.rowData?.adtReissueFeeInternational ?? 0, Validators.compose([ Validators.required, Validators.min(0) ]) ],
            childReissueFeeInternational: [ this.rowData?.childReissueFeeInternational ?? 0, Validators.compose([ Validators.required, Validators.min(0) ]) ],
            infReissueFeeInternational: [ this.rowData?.infReissueFeeInternational ?? 0, Validators.compose([ Validators.required, Validators.min(0) ]) ],

            agentId: [ this.rowData?.agentId ]
        });
        if (this.rowData !== null) {
            this.SupplierChange(true);
            this.getOriginAirportListByCountry();
            this.getDestinationAirportListByCountry();
        }
    }

    SupplierChange(skipPatch = false) {
        if (!skipPatch) {
            this.entryForm.patchValue({ airlineCode: null });
        }
        this.airlineList = [];
        const apiId = this.entryForm.controls.supplierId.value;
        this.getAirlineList(apiId);
    }

    getAirlineList(apiId) {
        this.commonService.getData(environment.allowedAirlinesForSupplier + '/' + apiId)
            .subscribe((res: any) => {
                this.airlineList = res;
            }
            );
    }

    getJourneyTypeList() {
        this.commonService.getData(environment.journeyTypeList).subscribe(
            (res: any) => {
                this.journeyTypeList = res;
                console.log('Journey Type list :', this.journeyTypeList);
            }
        );
    }

    getOriginAirportListByCountry() {
        this.originAirportList = [];
        const PreviousValue = this.entryForm.controls.origin.value;
        this.entryForm.patchValue({ origin: [] });
        console.log('PreviousValue :', PreviousValue);
        var originCountryCode = this.entryForm.controls.originCountryCode.value;
        let countryIds = [];
        originCountryCode.forEach(element => {
            const country = this.countryList.find(x => x.code === element);
            countryIds.push(country.id);
        });
        var airportIds = countryIds.join(',');
        if (airportIds !== null && airportIds !== undefined && airportIds.trim() !== '') {
            const objToSend = { countryIds: airportIds };
            this.commonService.postData(environment.activityAirportByCountryOptimized, objToSend)
                .subscribe((res: any) => {
                    if (res.isSuccess) {
                        console.log(res.data);
                        this.originAirportList = res.data;
                        this.processOriginAirport(PreviousValue);
                    } else {
                        this.notificationService.showError(res.message, 'Error');
                    }
                }, () => {
                    this.notificationService.showError('Something went wrong retrieving airport list', 'Error');
                });
        } else {
            this.processOriginAirport(PreviousValue);
        }
    }

    processOriginAirport(PreviousValue) {
        const newValue = PreviousValue.filter(x => this.originAirportList.some(y => y.code === x));
        const removedValues = PreviousValue.filter(value => !newValue.includes(value));
        console.log('removedValues :', removedValues);
        const removedEntriesString = removedValues.join(', ');
        console.log('newValue :', newValue);
        if (removedValues.length > 0) {
            this.confirmationService.confirm('lg', 'Warning', `As you removed a country, These Airports will be removed from Origin airport list: ${removedEntriesString}`, 'OK', 'OK', 'red')
                .then(() => {
                    this.entryForm.patchValue({ origin: newValue });
                });
        } else {
            this.entryForm.patchValue({ origin: newValue });
        }
    }

    getDestinationAirportListByCountry() {
        this.destinationAirportList = [];
        const PreviousValue = this.entryForm.controls.destination.value;
        this.entryForm.patchValue({ destination: [] });
        console.log('PreviousValue :', PreviousValue);
        var destinationCountryCode = this.entryForm.controls.destinationCountryCode.value;
        let countryIds = [];
        destinationCountryCode.forEach(element => {
            const country = this.countryList.find(x => x.code === element);
            countryIds.push(country.id);
        });
        var airportIds = countryIds.join(',');
        if (airportIds !== null && airportIds !== undefined && airportIds.trim() !== '') {
            const objToSend = { countryIds: airportIds };
            this.commonService.postData(environment.activityAirportByCountryOptimized, objToSend)
                .subscribe((res: any) => {
                    if (res.isSuccess) {
                        console.log(res.data);
                        this.destinationAirportList = res.data;
                        this.processDestinationAirport(PreviousValue);
                    } else {
                        this.notificationService.showError(res.message, 'Error');
                    }
                }, () => {
                    this.notificationService.showError('Something went wrong retrieving airport list', 'Error');
                });
        } else {
            this.processDestinationAirport(PreviousValue);
        }
    }

    processDestinationAirport(PreviousValue) {
        const newValue = PreviousValue.filter(x => this.destinationAirportList.some(y => y.code === x));
        const removedValues = PreviousValue.filter(value => !newValue.includes(value));
        console.log('removedValues :', removedValues);
        const removedEntriesString = removedValues.join(', ');
        console.log('newValue :', newValue);
        if (removedValues.length > 0) {
            this.confirmationService.confirm('lg', 'Warning', `As you removed a country, These Airports will be removed from Destination airport list: ${removedEntriesString}`, 'OK', 'OK', 'red')
                .then(() => {
                    this.entryForm.patchValue({ destination: newValue });
                });
        } else {
            this.entryForm.patchValue({ destination: newValue });
        }
    }

    processNumberField(controlName) {
        const control = this.entryForm.controls[ controlName ];
        const value = control.value;
        if (isNumber(value)) {
            console.log('Number :', value);
            if (value < 0) {
                control.setValue(0);
            }
            else {
                control.setValue(value);
            }
        } else {
            control.setValue(0);
        }
    }

    submit() {
        if (this.entryForm.valid) {
            this.entryForm.markAllAsTouched();
            if ((this.entryForm.controls.origin.value?.length ?? 0) < 1 && (this.entryForm.controls.allOriginAirport.value !== true)) {
                this.notificationService.showError('Please select Origin Airport Or Check All Destination Airport', 'Error');
                return;
            }
            if ((this.entryForm.controls.destination.value?.length ?? 0) < 1 && (this.entryForm.controls.allDestinationAirport.value !== true)) {
                this.notificationService.showError('Please select Destination Airport Or Check All Destination Airport', 'Error');
                return;
            }
            console.log('Form :', this.entryForm.value);
            this.commonService.postData(environment.flightExchangeRuleEntry, this.entryForm.value)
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
        } else {
            this.entryForm.markAllAsTouched();
            this.notificationService.showError('Please fill all required fields', 'Error');
        }
    }

    public decline() {
        this.activeModal.close(false);
    }

    toggleSameAsDomestic(event: Event) {
        this.sameAsDomesticChecked = (event.target as HTMLInputElement).checked;

        if (this.sameAsDomesticChecked) {
            this.syncInternationalFees();
        }
        else {
            this.entryForm.patchValue({
                adtRefundFeeInternational: 0,
                childRefundFeeInternational: 0,
                infRefundFeeInternational: 0
            });
        }
    }

    toggleSameAsDomesticForVoid(event: Event) {
        this.sameAsDomesticCheckedForVoid = (event.target as HTMLInputElement).checked;

        if (this.sameAsDomesticCheckedForVoid) {
            this.syncInternationalFeesForVoid();
        }
        else {
            this.entryForm.patchValue({
                adtVoidFeeInternational: 0,
                childVoidFeeInternational: 0,
                infVoidFeeInternational: 0
            });
        }
    }

    onDomesticFieldChange(field: string) {
        this.processNumberField(field);

        if (this.sameAsDomesticChecked) {
            this.syncInternationalFees();
        }
    }

    onDomesticFieldChangeForVoid(field: string) {
        this.processNumberField(field);

        if (this.sameAsDomesticCheckedForVoid) {
            this.syncInternationalFeesForVoid();
        }
    }

    syncInternationalFees() {

        const adtRefundFee = this.entryForm.get('adtRefundFee')?.value || 0;
        const childRefundFee = this.entryForm.get('childRefundFee')?.value || 0;
        const infRefundFee = this.entryForm.get('infRefundFee')?.value || 0;

        this.entryForm.patchValue({
            adtRefundFeeInternational: adtRefundFee === 0 ? 0 : adtRefundFee,
            childRefundFeeInternational: childRefundFee === 0 ? 0 : childRefundFee,
            infRefundFeeInternational: infRefundFee === 0 ? 0 : infRefundFee,
        });

    }

    syncInternationalFeesForVoid() {

        const adtVoidFee = this.entryForm.get('adtVoidFee')?.value || 0;
        const childVoidFee = this.entryForm.get('childVoidFee')?.value || 0;
        const infVoidFee = this.entryForm.get('infVoidFee')?.value || 0;

        this.entryForm.patchValue({
            adtVoidFeeInternational: adtVoidFee === 0 ? 0 : adtVoidFee,
            childVoidFeeInternational: childVoidFee === 0 ? 0 : childVoidFee,
            infVoidFeeInternational: infVoidFee === 0 ? 0 : infVoidFee,
        });

    }

    toggleReissueSameAsDomestic(event: Event) {
        this.reissueSameAsDomesticChecked = (event.target as HTMLInputElement).checked;

        if (this.reissueSameAsDomesticChecked) {
            this.syncReissueInternationalFees();
        }
        else {
            this.entryForm.patchValue({
                adtReissueFeeInternational: 0,
                childReissueFeeInternational: 0,
                infReissueFeeInternational: 0
            });
        }
    }

    onReissueDomesticFieldChange(field: string) {
        this.processNumberField(field);

        if (this.reissueSameAsDomesticChecked) {
            this.syncReissueInternationalFees();
        }
    }

    syncReissueInternationalFees() {
        const adtReissueFee = this.entryForm.get('adtReissueFee')?.value || 0;
        const childReissueFee = this.entryForm.get('childReissueFee')?.value || 0;
        const infReissueFee = this.entryForm.get('infReissueFee')?.value || 0;

        this.entryForm.patchValue({
            adtReissueFeeInternational: adtReissueFee === 0 ? 0 : adtReissueFee,
            childReissueFeeInternational: childReissueFee === 0 ? 0 : childReissueFee,
            infReissueFeeInternational: infReissueFee === 0 ? 0 : infReissueFee,
        });
    }
}

