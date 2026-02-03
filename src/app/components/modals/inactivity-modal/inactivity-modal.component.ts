import { Component, OnInit } from '@angular/core';
import { SecurityService } from 'src/app/shared/service/security-service';

@Component({
    selector: 'app-inactive-modal',
    templateUrl: 'inactivity-modal.component.html',
    styleUrls: ['inactivity-modal.component.scss']
})
export class InactivityModalComponent implements OnInit {

    remainingSeconds: number = 0;
    constructor(
        public securityService: SecurityService,
    ) { }

    ngOnInit(): void {
    }

    calculateRemainingMinuets() {
        this.remainingSeconds = (this.securityService.logOutInMinuets * 60) - this.securityService.inactivityTimeInSeconds;
        return Math.floor(this.remainingSeconds / 60);
    }
}
