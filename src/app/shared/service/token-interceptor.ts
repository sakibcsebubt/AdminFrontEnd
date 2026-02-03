import { Injectable } from '@angular/core';
import { HttpErrorResponse, HttpInterceptor, HttpRequest, } from '@angular/common/http';
import { throwError } from 'rxjs';
import { catchError, switchMap } from "rxjs/operators";
import { Router } from "@angular/router";
import { CommonService } from './common.service';
import { environment } from 'src/environments/environment';
import { LoginService } from './login.service';
import { NotificationService } from './notification.service';

@Injectable({
  providedIn: 'root'
})
export class TokenInterceptor implements HttpInterceptor {

  constructor(
    private router: Router,
    private commonService: CommonService,
    private loginService: LoginService,
    private notificationService: NotificationService,
  ) {
  }

  intercept(req, next) {
    const token = JSON.parse(localStorage.getItem('authModel'));
    if (token === null || token === undefined) {
      if (
        req.url.includes('AdminLogin') ||
        req.url.includes('LoginWithOTP')
      ) {
        return next.handle(req).pipe(catchError((error: any) => {
          if (error instanceof HttpErrorResponse && error.status === 428) {
            if (error.error.actionType === 2) {
              this.notificationService.showError(error?.error?.message??'Please Allow Location', 'Restriction');
            }
            if (error.error.actionType === 3) {
              this.notificationService.showError(error?.error?.message??'Invalid IP', 'Restriction');
            }
          }
          return throwError(error);
        }));;
      }
      else {
        this.notificationService.showError('Your Session Has Been Expired. Please Login', 'Session Expired');
        this.loginService.removeToken();
        this.router.navigate(['/auth/login']).then(() => {
          window.location.reload();
        });
      }
    }

    const req1 = this.AddTokenHeader(req, token.token);

    return next.handle(req1).pipe(catchError((error: any) => {
      if (error instanceof HttpErrorResponse && error.status === 401) {
        if (req.url.includes('RefreshToken')) {
          this.notificationService.showError('Your Session Has Been Expired. Please Login', 'Session Expired');
          this.loginService.removeToken();
          this.router.navigate(['/auth/login']).then(() => {
            window.location.reload();
          });
        } else {
          return this.handle401Error(req, next, token);
        }
      } else if (error instanceof HttpErrorResponse && error.status === 428) {
        if (error.error.actionType === 1) {
          this.notificationService.showError(error.error.message, 'Restriction');
          this.commonService.forcePasswordChange = true;
          this.router.navigate(['users/change-password']);
        } else if (error.error.actionType === 2) {
          this.notificationService.showError('Please Allow Location', 'Restriction');
        }
      }
      return throwError(error);
    }));
  }

  private handle401Error(request, next, oldToken) {
    const obj = {
      token: oldToken.token,
      refreshToken: oldToken.refreshToken
    }
    if (obj)
      return this.commonService.postData(environment.refreshToken, obj).pipe(
        switchMap((res: any) => {
          if (res.isSuccess == true) {
            if (res.data !== null && res.data !== undefined) {
              localStorage.setItem('authModel', JSON.stringify(res.data));
              return next.handle(this.AddTokenHeader(request, res.data.token));
            }
          }
          else {
            this.loginService.removeToken();
            this.router.navigate(['/auth/login']).then(() => {
              window.location.reload();
            });
            return throwError({ status: 401 });
          }
        }),
        catchError((err) => {
          this.loginService.removeToken();
          this.router.navigate(['/auth/login']).then(() => {
            window.location.reload();
          });
          return throwError(err);
        })
      );
  }

  private AddTokenHeader(request: HttpRequest<any>, token: string) {
    return request.clone({
      headers: request.headers.set('Authorization', `Bearer ${token}`),
    });
  }
}
