import { Component, OnInit } from "@angular/core";
import { Router } from "@angular/router";
import { CommonService } from "src/app/shared/service/common.service";
import { NotificationService } from "src/app/shared/service/notification.service";
import { environment } from "src/environments/environment";

@Component({
    selector: 'app-reconciliation-manual-booking',
    templateUrl: './reconciliation-manual-booking.component.html',
    styleUrls: ['./reconciliation-manual-booking.component.scss']
})

export class ReconciliationManualBookingComponent implements OnInit {
    data: any = null;

    constructor(private commonService: CommonService,
        private notifyService: NotificationService,
        private router: Router,) { }

    ngOnInit(): void {
        this.data = JSON.parse(localStorage.getItem('reconManualBooking'));
    }

    manualBookingStep1() {
        const postData = {
            // title: this.ManualBookingForm.controls.title.value,
            // firstName: this.ManualBookingForm.controls.firstName.value,
            // lastName: this.ManualBookingForm.controls.lastName.value,
            // ticketNumbers: this.ManualBookingForm.controls.ticketNo.value,
            // pnr: this.ManualBookingForm.controls.pnr.value,
            // totalPriceSelling: this.ManualBookingForm.controls.amount.value,
            // apiId: this.ManualBookingForm.controls.apiId.value,
            // agentId: this.ManualBookingForm.controls.agentId.value,
            // fileName: this.fileName,
            // isBooking: this.CheckboxForm.controls.isBooking.value,
            // isPriceDeducted: this.isPriceDeducted
        };

        this.commonService.postDataWithImage(environment.manualBookingFirstStep, postData).subscribe((res) => {
            console.log(res);
            if (res.isSuccess) {
                //   this.router.navigate(['/apis/manualbooking-list']);
                localStorage.removeItem('reconManualBooking');
            } else {
                this.notifyService.showWarning(res.message, 'Fail!');
            }
        },
            (error) => {
                console.log(error);
            });
    }
}