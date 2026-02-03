import { Injectable, OnInit } from '@angular/core';
import { interval, Subscription } from 'rxjs';
import { CommonService } from './common.service';
import { environment } from 'src/environments/environment';
import { NgbModal, NgbModalRef } from '@ng-bootstrap/ng-bootstrap';
import { InactivityModalComponent } from 'src/app/components/modals/inactivity-modal/inactivity-modal.component';
import { startWith } from 'rxjs/operators';
import { LoginService } from './login.service';
import { Router } from '@angular/router';
import { ClientSettings } from 'src/settings/clientSettings';

@Injectable({
    providedIn: 'root'
})
export class SecurityService implements OnInit {
    private broadcastChannel = new BroadcastChannel('mouse-movement-channel');

    private subscription: Subscription;
    private activitySubscription: Subscription;
    private inactivityTimerSubscription: Subscription;
    public inactivityTimeInSeconds: number = 0;
    token: any;
    modalIsOpen: boolean = false;
    openModal: NgbModalRef;
    inactiveMinuets: number = 0;
    logOutInMinuets: number = 30;
    timerIntervalInMS = 15000;
    showModalBeforeMinuets: number = 5;
    refreshTokenBefore: number = 2;
    lastActivityTime: any;

    client: ClientSettings = new ClientSettings();
    clientInfo: any;

    remainingTime: number;
    constructor(
        private commonService: CommonService,
        private modalService: NgbModal,
        private loginService: LoginService,
        private router: Router,
    ) {
        this.initiateMouseMovementDetection();
        this.clientInfo = this.client.getClientInfo();
        this.logOutInMinuets = this.clientInfo.logoutInMinuets;
        console.log('logout', this.logOutInMinuets);
    }

    ngOnInit() {

    }

    startRefreshTokenTimerTimer() {
        this.subscription = interval(this.timerIntervalInMS)
            .pipe(startWith(0))
            .subscribe(() => {
                this.token = JSON.parse(localStorage.getItem('authModel'));
                if (this.token !== null && this.token !== undefined) {
                    const now = new Date();
                    const utcNow = new Date(now.toUTCString());
                    const tokenExpiryTimeInUTC = new Date(this.token.tokenExpieryTime);
                    this.remainingTime = Math.max(0, Math.floor((tokenExpiryTimeInUTC.getTime() - utcNow.getTime()) / 1000));
                    const minutes = Math.floor(this.remainingTime / 60);
                    if (minutes < this.refreshTokenBefore) {
                        this.refreshToken(this.token);
                    }
                    this.checkForInactivity();
                } else {
                    this.lastActivityTime = new Date((new Date()).toUTCString());
                }
            });
    }


    private refreshToken(token) {
        const obj = {
            token: token.token,
            refreshToken: token.refreshToken
        }
        this.commonService.postData(environment.refreshToken, obj)
            .subscribe((res: any) => {
                if (res.isSuccess == true) {
                    if (res.data !== null && res.data !== undefined) {
                        localStorage.setItem('authModel', JSON.stringify(res.data));
                    }
                } else {
                    this.loginService.removeToken();
                    this.router.navigate(['/auth/login']).then(() => {
                      window.location.reload();
                    });
                }
            }, () => {
                this.loginService.removeToken();
                this.router.navigate(['/auth/login']).then(() => {
                  window.location.reload();
                });
            })
    }

    private initiateMouseMovementDetection() {
        document.addEventListener('mousemove', this.handleMouseMove);
        if (this.broadcastChannel) {
            this.broadcastChannel.onmessage = (event) => {
                this.lastActivityTime = new Date((new Date()).toUTCString());
                if (this.openModal) {
                    this.openModal.dismiss();
                    this.modalIsOpen = false;
                }
            };
        }
    }

    private handleMouseMove(event: MouseEvent) {
        this.broadcastChannel = new BroadcastChannel('mouse-movement-channel');
        if (this.broadcastChannel) {
            this.broadcastChannel.postMessage({ inactivityTimeInSeconds: 0 });
        }
    }


    checkForInactivity() {
        const now = new Date();
        const utcNow = new Date(now.toUTCString());
        const lastActivity = new Date(this.lastActivityTime);
        this.inactivityTimeInSeconds = Math.max(0, Math.floor((utcNow.getTime() - lastActivity.getTime()) / 1000));
        this.inactiveMinuets = Math.floor(this.inactivityTimeInSeconds / 60);
        if (this.logOutInMinuets <= this.inactiveMinuets) {
            if (this.openModal) {
                this.openModal.dismiss();
                this.modalIsOpen = false;
            }
            this.loginService.removeToken();
            this.router.navigate(['/auth/login']).then(() => {
              window.location.reload();
            });
        } else if ((this.logOutInMinuets - this.inactiveMinuets) <= this.showModalBeforeMinuets) {
            this.openInactivityModal();
        }
    }

    ngOnDestroy() {
        if (this.subscription) {
            this.subscription.unsubscribe();
        }
        if (this.activitySubscription) {
            this.activitySubscription.unsubscribe();
        }
        this.activitySubscription.unsubscribe();
        this.inactivityTimerSubscription.unsubscribe();
        if (this.broadcastChannel) {
            this.broadcastChannel.close();
        }
    }

    openInactivityModal() {
        this.token = JSON.parse(localStorage.getItem('authModel'));
        if (this.token !== null && this.token !== undefined) {
            if (!this.modalIsOpen) {
                this.openModal = this.modalService.open(InactivityModalComponent,
                    { size: 'md', backdrop: 'static', scrollable: true },);
                this.modalIsOpen = true;
            }
        }
    }
}
