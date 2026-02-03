import { Component, Input, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
import { NotificationService } from '../../../shared/service/notification.service';
import { CommonService } from '../../../shared/service/common.service';
import { environment } from '../../../../environments/environment';

@Component({
    selector: 'app-airline-cabin-class-rbd-entry',
    templateUrl: 'airline-cabin-class-rbd-entry.component.html',
    styleUrls: ['airline-cabin-class-rbd-entry.component.scss']
})
export class AirlineCabinClassRbdEntryComponent implements OnInit {

    @Input() title: string;
    @Input() btnOkText: string;
    @Input() btnCancelText: string;
    @Input() data: any;
    @Input() dropdownAirlineList: any;
    @Input() cabinClassList: any;
    @Input() existingData: any;

    matchedData: any = [];
    public modalForm: FormGroup;

    constructor(
        private activeModal: NgbActiveModal,
        private formBuilder: FormBuilder,
        private notifyService: NotificationService,
        private commonService: CommonService,
    ) {
    }

    ngOnInit(): void {
        console.log(this.data);
        this.createForm();
    }

    createForm() {
        this.modalForm = this.formBuilder.group({
            airlineCode: [{ value: this.data?.airlineCode ?? null, disabled: (this.data?.id ?? 0) !== 0 }, Validators.required],
            cabinClass: [{ value: this.data?.cabinClass ?? null, disabled: (this.data?.id ?? 0) !== 0 }, Validators.required],
            adminPin: [null, Validators.required],
            rbd: [this.data?.rbd ?? [], Validators.required],
            id: [this.data?.id ?? 0, Validators.required],
            individualRbd: [null]
        });
        this.matchData();
    }

    onSubmit() {
        if (this.modalForm.valid) {
            this.modalForm.get('cabinClass')?.enable();
            this.modalForm.get('airlineCode')?.enable();
            this.commonService.postData(environment.airline_cabin_class_rbd_entry, this.modalForm.value).subscribe(
                (res: any) => {
                    if (res.isSuccess) {
                        this.notifyService.showSuccess(res.message, 'Success!');
                        this.activeModal.close(true);
                    } else {
                        this.notifyService.showError(res.message, 'Failed');
                    }
                }, () => {
                    this.notifyService.showWarning('Something Went Wrong', 'Error');
                }
            );
        } else {
            this.modalForm.markAllAsTouched();
            this.notifyService.showWarning('Look for Red Messages', 'Invalid Data');
        }
    }

    public decline() {
        this.activeModal.close(false);
    }

    processRbd() {
        const targetRbd = this.modalForm.get('individualRbd')?.value ?? '';
        if (targetRbd?.trim()?.endsWith(',')) {
            const split = targetRbd.split(',');
            const rbd: string = split[0];
            if (rbd.trim() === '' || rbd.length < 1) {
                this.notifyService.showWarning('Invalid Format', 'Warning');
                return;
            }
            let rbdList = [...this.modalForm.get('rbd').value];
            if (rbdList.length === 0) {
                rbdList.push(rbd.toUpperCase());
            } else {
                const exists = rbdList?.find(x => x === rbd.toUpperCase());
                if (!(exists !== null && exists !== undefined && exists.trim() !== '')) {
                    rbdList.push(rbd.toUpperCase());
                } else {
                    this.notifyService.showWarning('RBD Already Exists', 'Warning');
                    return;
                }
            }
            this.modalForm.patchValue({
                individualRbd: null,
                rbd: rbdList
            });
        }
    }

    removeRbd(value) {
        let rbdList = [...this.modalForm.get('rbd').value];
        const target = rbdList.find(x => x.toUpperCase() === value.toUpperCase())
        if (target !== null && target !== undefined && target.trim() !== '') {
            rbdList = rbdList.filter(x => x.toUpperCase() !== value.toUpperCase());
            this.modalForm.patchValue({
                rbd: rbdList
            });
        }
    }

    matchData() {
        this.matchedData = [];
        const targetAirline = this.modalForm.get('airlineCode').value;
        this.matchedData = this.existingData.filter(x => x.airlineCode === targetAirline);
        console.log(this.matchedData);
    }
}
