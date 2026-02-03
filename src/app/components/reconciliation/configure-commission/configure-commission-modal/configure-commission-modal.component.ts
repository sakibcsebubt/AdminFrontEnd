import { Component, OnInit } from '@angular/core';
import {
  AbstractControl,
  FormBuilder,
  FormGroup,
  ValidationErrors,
  ValidatorFn,
  Validators,
} from '@angular/forms';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
import { CommonService } from 'src/app/shared/service/common.service';
import { NotificationService } from 'src/app/shared/service/notification.service';
import { environment } from 'src/environments/environment';
interface TripTypeDropdownOption {
  label: string;
  value: number;
}

interface ErrorMessage {
  label: string;
  value: string;
}

function validateValue(
  value: any,
  commissionTypeId: string | null,
  isDecimalCheckRequired: boolean = true
) {
  let errorMessage = '';
  const isNonNumeric = isNaN(value) || !/^[-+]?\d*\.?\d+$/.test(value);
  if (isNonNumeric) {
    errorMessage += 'Value must contain only numbers. ';
  }
  if (commissionTypeId === 'Percentage' && value < 0) {
    errorMessage += 'Percentage value cannot be negative. ';
  }

  if (commissionTypeId === 'Flat' && value < 0) {
    errorMessage += 'Flat value cannot be negative. ';
  }

  if (commissionTypeId === 'Percentage' && value > 100) {
    errorMessage += 'Percentage value cannot exceed 100. ';
  }
  const integerPart = value.toString().split('.')[0];
  const decimalPart = value.toString().split('.')[1];

  if (isDecimalCheckRequired) {
    if (decimalPart && decimalPart.length > 2) {
      errorMessage += 'Value must have at most two decimal places. ';
    }
  }

  if (integerPart.length > 29) {
    errorMessage += 'Value cannot exceed 29 digits before the decimal point. ';
  }

  return errorMessage;
}

export function commissionError(control: AbstractControl) {
  const form = control.parent;
  if (!control.value) {
    return null;
  }

  if (form) {
    const commissionTypeId = form.get('commissionTypeId')?.value;
    const value = control.value;
    const errorMessage = validateValue(value, commissionTypeId);
    return errorMessage ? { errorMessage } : null;
  }
  return null;
}

export function markupError(control: AbstractControl) {
  const form = control.parent;
  if (!control.value) {
    return null;
  }
  if (form) {
    const commissionTypeId = form.get('markupTypeId')?.value;
    const value = control.value;
    const errorMessage = validateValue(value, commissionTypeId);
    return errorMessage ? { errorMessage } : null;
  }
  return null;
}

export function discountError(control: AbstractControl) {
  const form = control.parent;
  if (!control.value) {
    return null;
  }
  if (form) {
    const commissionTypeId = form.get('discountTypeId')?.value;
    const value = control.value;
    const errorMessage = validateValue(value, commissionTypeId);
    return errorMessage ? { errorMessage } : null;
  }
  return null;
}

@Component({
  selector: 'app-configure-commission-modal',
  templateUrl: 'configure-commission-modal.component.html',
  styleUrls: ['configure-commission-modal.component.scss'],
})
export class ConfigureCommissionModalComponent implements OnInit {
  public insertForm: FormGroup;
  supplierList: any[] = [];
  airlineList: any[] = [];
  countryList: any[] = [];
  airportList: any[] = [];
  tripTypeList: TripTypeDropdownOption[] = [
    { label: 'Domestic', value: 1 },
    { label: 'International', value: 2 },
  ];
  percentFlatList: string[] = ['Percentage', 'Flat'];
  tripTypevalue: number | null = null;
  isSubmitted: boolean = false;
  isDisabled: boolean = true;

  constructor(
    private activeModal: NgbActiveModal,
    private fb: FormBuilder,
    public commonService: CommonService,
    public notifyService: NotificationService
  ) {}

  createForm() {
    this.insertForm = this.fb.group({
      supplierId: [null, Validators.required],
      airLineId: [null, Validators.required],
      originCountryId: [null, Validators.required],
      destinationCountryId: [null, Validators.required],
      originAirportId: [null, Validators.required],
      destinationAirportId: [null, Validators.required],
      tripTypeId: [null, Validators.required],
      commissionTypeId: [null, Validators.required],
      commissionValueId: [null, [Validators.required, commissionError]],
      commissionApplyOn: [null, Validators.required],
      discountTypeId: [null, Validators.required],
      discountValueId: [null, [Validators.required, discountError]],
      discountApplyOn: [null, Validators.required],
      markupTypeId: [null, Validators.required],
      markupValueId: [null, [Validators.required, markupError]],
      markupApplyOn: [null, Validators.required],
    });

    this.insertForm.get('commissionTypeId').setValue('Percentage');
    this.insertForm.get('discountTypeId').setValue('Percentage');
    this.insertForm.get('markupTypeId').setValue('Percentage');
    this.insertForm.get('commissionTypeId').disable();
    this.insertForm.get('discountTypeId').disable();
    this.insertForm.get('markupTypeId').disable();
  }

  ngOnInit(): void {
    this.createForm();
    this.initializeDropdowns();
  }

  public close() {
    this.activeModal.close(false);
  }

  initializeDropdowns() {
    this.getSupplierList();
    this.getAirlineList();
    this.getCountryList();
    this.getAirportList();
  }

  isTextNumber(value) {
    const num = Number(value);
    return !isNaN(num) && value.trim() !== '';
  }

  getSupplierList() {
    this.commonService.getData(environment.apiDrpodownList).subscribe(
      (response: any) => {
        this.supplierList = response;
      },
      () => {
        this.notifyService.showError('Something Went Wrong', 'Error');
      }
    );
  }

  getAirlineList() {
    this.commonService.getData(environment.airlineListDropdown).subscribe(
      (response: any) => {
        this.airlineList = response;
      },
      () => {
        this.notifyService.showError('Something Went Wrong', 'Error');
      }
    );
  }

  getCountryList() {
    this.commonService.getData(environment.countryDrpodownList).subscribe(
      (response: any) => {
        this.countryList = response;
      },
      () => {
        this.notifyService.showError('Something Went Wrong', 'Error');
      }
    );
  }

  getAirportList() {
    this.commonService.getData(environment.AirportsDropdown).subscribe(
      (response: any) => {
        this.airportList = response;
      },
      () => {
        this.notifyService.showError('Something Went Wrong', 'Error');
      }
    );
  }

  convertFieldsToNumber(){
    const updatedValues = {
        commissionValueId: Number(this.insertForm.get('commissionValueId')?.value) ,
        discountValueId: Number(this.insertForm.get('discountValueId')?.value),
        markupValueId: Number(this.insertForm.get('markupValueId')?.value) 
    };

    this.insertForm.patchValue(updatedValues);
  }

  submit() {
    this.isSubmitted = true;
    if (this.insertForm.valid) {
        this.convertFieldsToNumber();
        console.log(this.insertForm.value);
    } else {
      this.insertForm.markAllAsTouched();
    }
  }
}
