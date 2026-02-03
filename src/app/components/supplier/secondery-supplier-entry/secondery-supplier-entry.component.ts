import { Component, Input, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
import { NotificationService } from '../../../shared/service/notification.service';
import { CommonService } from '../../../shared/service/common.service';
import { environment } from '../../../../environments/environment';

@Component({
    selector: 'app-secondery-supplier-entry',
    templateUrl: 'secondery-supplier-entry.component.html',
    styleUrls: ['secondery-supplier-entry.component.scss']
})
export class SeconderySupplierEntryComponent implements OnInit {

    @Input() title: string;
    @Input() btnOkText: string;
    @Input() btnCancelText: string;
    @Input() apiTypeList: any;
    @Input() ApiInfo: any;
    @Input() apiDropdown: any;

    public modalForm: FormGroup;
    markuptypeList = [{ id: 1, name: "Percent" }, { id: 2, name: "Flat" }];
    configurationtypeList = [{ id: 1, name: "Comission & Markup" }, { id: 2, name: "Markup" }, { id: 3, name: "Comission" }]
    currencyList = [];
    isEdit: boolean = false;

    constructor(
        private activeModal: NgbActiveModal,
        private formBuilder: FormBuilder,
        private notifyService: NotificationService,
        private commonService: CommonService,
    ) { }

    ngOnInit(): void {
        this.createForm();
        if (this.ApiInfo != null && this.ApiInfo != undefined) {
            this.isEdit = true;
            this.modalForm.patchValue({
                id: this.ApiInfo.id ?? 0,
                name: this.ApiInfo.name ?? "",
                description: this.ApiInfo.description ?? "",
                apiTypeId: this.ApiInfo.apiTypeId,
                minBallance: this.ApiInfo.minBallance ?? 0,
                aitValue: this.ApiInfo.aitValue ?? 0.003,
                currencyId: this.ApiInfo.currencyId,
                configurationTypeId: this.ApiInfo.configurationTypeId,
                markupTypeId: this.ApiInfo.markupTypeId,
                apiCode: this.ApiInfo.apiCode ?? "",
                isAirlineApi: this.ApiInfo.isAirlineApi ?? false,
                airlineCode: this.ApiInfo.airlineCode,
                apiShortCode: this.ApiInfo.apiShortCode,
                colorCode: this.ApiInfo.colorCode,
                isActive: this.ApiInfo.isActive ?? false,
                apiId: this.ApiInfo.apiId ?? null,
            });
        }
        this.modalForm.controls.currencyId.setValue(1);
        this.getCurrencyList();
    }

    createForm() {
        this.modalForm = this.formBuilder.group({
            id: [0],
            name: ['', Validators.required],
            description: ['', Validators.required],
            apiTypeId: [null, Validators.required],
            minBallance: [0, Validators.required],
            aitValue: [0, Validators.required],
            currencyId: [1, Validators.required],
            configurationTypeId: [null, Validators.required],
            markupTypeId: [null, Validators.required],
            apiCode: ['', Validators.required],
            isAirlineApi: [false],
            airlineCode: [null],
            apiShortCode: [null],
            colorCode: [null],
            isActive: [false],
            apiId: [null, Validators.required],
        });
    }

    Submit() {
        if (this.modalForm.valid) {
            let ApiInfoObj = {
                id: this.modalForm.controls.id.value || 0,
                name: this.modalForm.controls.name.value,
                description: this.modalForm.controls.description.value,
                apiTypeId: this.modalForm.controls.apiTypeId.value,
                apiTypeName: "",
                minBallance: this.modalForm.controls.minBallance.value,
                aitValue: this.modalForm.controls.aitValue.value || 0.003,
                currencyId: this.modalForm.controls.currencyId.value,
                currencyName: "",
                configurationTypeId: this.modalForm.controls.configurationTypeId.value,
                configurationTypeName: "",
                markupTypeId: this.modalForm.controls.markupTypeId.value,
                markupTypeName: "",
                apiCode: this.modalForm.controls.apiCode.value,
                isAirlineApi: this.modalForm.controls.isAirlineApi.value,
                airlineCode: this.modalForm.controls.airlineCode.value,
                apiShortCode: this.modalForm.controls.apiShortCode.value,
                colorCode: this.modalForm.controls.colorCode.value,
                isActive: this.modalForm.controls.isActive.value,
                apiId: this.modalForm.controls.apiId.value,
            };
            this.commonService.postData(environment.seconderyApiInfoAddOrEdit, ApiInfoObj)
                .subscribe((res: any) => {
                    if (res.isSuccess) {
                        this.notifyService.showSuccess(res.message, 'Success');
                        this.activeModal.close(true);
                    } else {
                        this.notifyService.showWarning(res.message, 'Fail');
                    }
                }, () => {
                    this.notifyService.showError('Something Went Wrong.', 'Error');
                }
                );
        } else {
            this.notifyService.showWarning('Please fill all required fields.', 'Warning');
        }
    }

    getCurrencyList() {
        this.commonService.getData(environment.currencyDropdownList).subscribe(
            (res: any) => {
                this.currencyList = res;
            }, () => {
                this.notifyService.showError("Something Went Wrong Loading Currency List", "Error");
            }
        );
    }

    public decline() {
        this.activeModal.close(false);
    }

}
