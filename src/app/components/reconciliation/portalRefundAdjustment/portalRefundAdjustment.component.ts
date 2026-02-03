import { Component, OnInit } from "@angular/core";
import { FormBuilder, FormGroup, Validators } from "@angular/forms";
import { NgbActiveModal } from "@ng-bootstrap/ng-bootstrap";
import { CommonService } from "src/app/shared/service/common.service";
import { NotificationService } from "src/app/shared/service/notification.service";

@Component({
    selector: 'app-portalRefundAdjustment',
    templateUrl: './portalRefundAdjustment.component.html',
    styleUrls: ['./portalRefundAdjustment.component.scss']
})

export class PortalTicketRefundAdjustmentComponent implements OnInit {
    public refundAdjustmentForm: FormGroup;

    constructor(private activeModal: NgbActiveModal,
        public commonService: CommonService,
        private notifyService: NotificationService,
        private formBuilder: FormBuilder) {
        this.createForm();
    }

    ngOnInit(): void {
    }

    createForm() {
        this.refundAdjustmentForm = this.formBuilder.group({
            remarks: ['', Validators.required],
            adminPin: ['', Validators.required]
        });
    }

    close() {
        this.activeModal.close(false);
        this.refundAdjustmentForm.reset();
    }

    submit(){ 
        const obj = {
            remarks: this.refundAdjustmentForm.get('').value?.trim() ?? '',
            adminPin: this.refundAdjustmentForm.get('').value?.trim() ?? '',
            cancellationCharge: this.refundAdjustmentForm.get('cancellationCharge').value ?? 0,
            serviceCharge: this.refundAdjustmentForm.get('serviceCharge').value ?? 0,
            reissueCharge: this.refundAdjustmentForm.get('reissueCharge').value ?? 0,
        };
    }
}