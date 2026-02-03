import { Component, Input, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { CommonService } from 'src/app/shared/service/common.service';
import { NotificationService } from 'src/app/shared/service/notification.service';
import { environment } from 'src/environments/environment';
import { ClientSettings } from 'src/settings/clientSettings';
import { ConfirmationService } from 'src/app/shared/service/confirmation.service';
import { isNumber } from 'src/app/shared/service/NgbDateCustomParserFormatter';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';

@Component({
    selector: 'app-flight-exchange-auto-manual-config-entry',
    templateUrl: 'flight-exchange-auto-manual-config-entry.component.html',
    styleUrls: ['flight-exchange-auto-manual-config-entry.component.scss']
})

export class FlightExchangeAutoManualEntryComponent implements OnInit {

    @Input() rowData: any = null;
    @Input() countryList: any[] = [];
    @Input() supplierList: any[] = [];

    client: ClientSettings = new ClientSettings();
    clientInfo: any;
    entryForm: FormGroup;
    actionPermission_list = [];
    airlineList = [];
    journeyTypeList = [];
    originAirportList = [];
    destinationAirportList = [];
    entryEdit = '';
    modeList = [
        { name: 'Auto', id: 1 },
        { name: 'Manual', id: 0 },

    ];
    isBoolList = [
        { name: 'Yes', id: 1 },
        { name: 'No', id: 0 },

    ];
    paxSelectionType = [
        { name: 'Partial', id: 1 },
        { name: 'All', id: 0 },

    ];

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
        this.createForm();
    }

    createForm() {
        this.entryForm = this.formBuilder.group({
            id: [this.rowData !== null ? this.rowData.id : 0],
            supplierId: [this.rowData !== null ? this.rowData.supplierId : null, Validators.required],
            airlineCode: [this.rowData !== null ? this.rowData.airlineCode : null, Validators.required],

            // voidAuto: [this.rowData !== null ? this.rowData.voidAuto===true? 1:0 : null, Validators.required],
            // voidBefore: [this.rowData !== null ? this.rowData.voidBefore : null, Validators.required],
            // voidFull: [this.rowData !== null ? this.rowData.voidFull===true? 1:0  : null, Validators.required],
            // voidPaxSelectionSingle: [this.rowData !== null ? this.rowData.voidPaxSelectionSingle===true? 1:0  : null, Validators.required], 

            voidAuto: [this.rowData !== null ? this.rowData.voidAuto === true ? 1 : 0 : 0, Validators.required],
            voidBefore: [this.rowData !== null ? this.rowData.voidBefore : 0, Validators.required],
            voidFull: [this.rowData !== null ? this.rowData.voidFull === true ? 1 : 0 : 0, Validators.required],
            voidPaxSelectionSingle: [this.rowData !== null ? this.rowData.voidPaxSelectionSingle === true ? 1 : 0 : 0, Validators.required],

            refundAuto: [this.rowData !== null ? this.rowData.refundAuto === true ? 1 : 0 : 0, Validators.required],
            refundBefore: [this.rowData !== null ? this.rowData.refundBefore : null, Validators.required],
            refundFull: [this.rowData !== null ? this.rowData.refundFull === true ? 1 : 0 : null, Validators.required],
            refundPaxSelectionSingle: [this.rowData !== null ? this.rowData.refundPaxSelectionSingle === true ? 1 : 0 : null, Validators.required],


            // reissueAuto: [this.rowData !== null ? this.rowData.reissueAuto ===true? 1:0 : null, Validators.required],
            // reissueBefore: [this.rowData !== null ? this.rowData.reissueBefore : null, Validators.required],
            // reissueFull: [this.rowData !== null ? this.rowData.reissueFull===true? 1:0  : null, Validators.required],
            // reissueJourneyChange: [this.rowData !== null ? this.rowData.reissueJourneyChange===true? 1:0  : null, Validators.required],
            // reissuePaxSelectionSingle: [this.rowData !== null ? this.rowData.reissuePaxSelectionSingle===true? 1:0  : null, Validators.required],
            // reissueCabinUpgradable: [this.rowData !== null ? this.rowData.reissueCabinUpgradable===true? 1:0  : null, Validators.required]

            reissueAuto: [this.rowData !== null ? this.rowData.reissueAuto === true ? 1 : 0 : 0, Validators.required],
            reissueBefore: [this.rowData !== null ? this.rowData.reissueBefore : 0, Validators.required],
            reissueFull: [this.rowData !== null ? this.rowData.reissueFull === true ? 1 : 0 : 0, Validators.required],
            reissueJourneyChange: [this.rowData !== null ? this.rowData.reissueJourneyChange === true ? 1 : 0 : 0, Validators.required],
            reissuePaxSelectionSingle: [this.rowData !== null ? this.rowData.reissuePaxSelectionSingle === true ? 1 : 0 : 0, Validators.required],
            reissueCabinUpgradable: [this.rowData !== null ? this.rowData.reissueCabinUpgradable === true ? 1 : 0 : 0, Validators.required],

            refundAutoOnPaxSelection: [this.rowData?.refundAutoOnPaxSelection ?? false, Validators.required],
            refundFullPaxAuto: [this.rowData !== null ? this.rowData.refundFullPaxAuto === true ? 1 : 0 : 0, Validators.required],
            refundPartialPaxAuto: [this.rowData !== null ? this.rowData.refundPartialPaxAuto === true ? 1 : 0 : 0, Validators.required],
        });
        if (this.rowData !== null) {
            this.SupplierChange(true);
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

    processNumberField(controlName) {
        const control = this.entryForm.controls[controlName];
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
            console.log('Form :', this.entryForm.value);
            this.commonService.postData(environment.flightExchangeAutoManualEntry, this.entryForm.value)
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
}

