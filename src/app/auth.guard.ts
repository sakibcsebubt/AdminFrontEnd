import { Injectable } from '@angular/core';
import { ActivatedRouteSnapshot, CanActivate, Router, RouterStateSnapshot } from '@angular/router';
import { LoginService } from './shared/service/login.service';
import { CommonService } from './shared/service/common.service';
@Injectable({
  providedIn: 'root'
})
export class AuthGuard implements CanActivate {

  currentRoute = '';
  public userRole = '';
  url = '';

  constructor(private loginService: LoginService,
    private router: Router,
    private commonService: CommonService) {  }

  async canActivate(route: ActivatedRouteSnapshot, state: RouterStateSnapshot): Promise<boolean> {
    this.url = this.decodeUrl(state.url);
    console.log('url', this.url);
    if (this.loginService.isLoggedIn()) {
      if (
        this.url.replace(/\/[^\/]+$/, '') === '/apis/apicomissionmatrix-update' ||
        this.url.replace(/\/[^\/]+$/, '') === '/apis/defaultmarkup-entry/B2B/Approved/Edit' ||
        this.url.replace(/\/[^\/]+$/, '') === '/apis/defaultmarkup-entry/API/Approved/Edit' ||
        this.url.replace(/\/[^\/]+$/, '') === '/apis/manualbooking-entry' ||
        this.url.replace(/\/[^\/]+$/, '') === '/b2b-customization/item' ||
        this.url.replace(/\/[^\/]+$/, '') === '/invoice/view-invoice'
      ) {
        this.url = this.url.replace(/\/[^\/]+$/, '');
        console.log('url after replace', this.url);
      }
      else{
        console.log(this.url.replace(/\/[^\/]+$/, ''));
      }

      if (this.commonService.forcePasswordChange === true) {
        return true;
      } else {
        this.commonService.GetRoleWiseAuthorizePermission(this.url).subscribe(
          (res: any) => {
            if (res === true) {
              this.router.navigate([this.decodeUrl(state.url)]);
            }
            else if (res === false && this.ignoreUrl(this.url)) {
              this.router.navigate([this.decodeUrl(state.url)]);
            }
            else {
              this.router.navigate(['settings/no-access']);
            }
          },
          () => {
            this.router.navigate(['settings/no-access']);
          }
        );
        return true;
      }
    } else {
      this.loginService.removeToken();
      this.router.navigate(['/auth/login']).then(() => {
        window.location.reload();
      });
      return false;
    }
  }

  ignoreUrl(stateURL): boolean {
    this.userRole = JSON.parse(localStorage.getItem('authModel'))?.role;
    if (this.userRole === 'Super Admin' &&
      (
        stateURL === '/menus/menu-permission'
      )
    ) {
      return true
    }
    stateURL = stateURL.replace(/\/\d+$/, '');
    if (
      stateURL === '/' ||
      stateURL === '/apis/defaultmarkup-entry/B2B/Approved' ||
      stateURL === '/apis/userapi-fromagent-entry/Approved' ||
      stateURL === '/apis/agentinfo-history/Rejected' ||
      stateURL === '/apis/agentinfo-history/Requested' ||
      stateURL === '/refundslog-history' ||
      stateURL === '/apis/defaultmarkup-entry/all/all' ||
      stateURL === '/accounts/view-invoice-manual' ||
      stateURL === '/accounts/view-recept' ||
      stateURL === '/b2b-customization/item'
    ) {
      return true;
    }
    return !!(stateURL.includes('/reports') ||
      stateURL.includes('/tickets/ticket-details-editable') ||
      stateURL.includes('/package') ||
      stateURL.includes('/users/change-password') ||
      stateURL.includes('/push-notification/push-notification-list') ||
      stateURL.includes('/apis/popupmassage-list') ||
      stateURL.includes('/apis/airlineblock-byuserapi-entry') ||
      stateURL.includes('/unique-id-history') ||
      stateURL.includes('/apis/agentinfo-detail') ||
      stateURL.includes('/apis/agentinfo-history/Approved') ||
      stateURL.includes('/due-payment') ||
      stateURL.includes('/settings/cashback-history') ||
      stateURL.includes('/reconciliation/supplier-wise-reconciliation') ||
      stateURL.includes('/reconciliation/manual-ticket-entry')
    );
  }

  decodeUrl(url: string): string {
    try {
      return decodeURIComponent(url);
    } catch (error) {
      return url;
    }
  }
}
