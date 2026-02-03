import { HttpClient, HttpHeaders, HttpEvent } from '@angular/common/http';
import { Inject, Injectable, LOCALE_ID } from '@angular/core';
import { BehaviorSubject, Observable, throwError, of } from 'rxjs';
import { ResponseData } from '../models/ResponseData';
import { LoginService } from './login.service';
import { map, catchError, finalize } from 'rxjs/operators';
import { NotificationService } from './notification.service';
import { formatNumber } from '@angular/common';
import { NgbCalendar, NgbDate, NgbDateParserFormatter } from '@ng-bootstrap/ng-bootstrap';
import { environment } from 'src/environments/environment';
import { ActionListStaticNames } from './ActionListStaticNames';
import { NativeService } from './native.service';
import { FileDownloadService } from './file-download.service';

export class xLoc {
  deviceLatitude: string;
  deviceLongitude: string;
  accuracy: string;
  publicIp: string;
  country: string;
  countryCode: string;
  regionName: string;
  cityName: string;
  zip: string;
  networkLatitude: string;
  networkLongitude: string;
  timezone: string;
  isProxy: boolean;
  userAgent: string;
}

declare const LZString: any;

@Injectable({
  providedIn: 'root'
})
export class CommonService {

  Default = ActionListStaticNames.Default;
  Create = ActionListStaticNames.Create;
  Update = ActionListStaticNames.Update;
  Delete = ActionListStaticNames.Delete;
  MailInvoice = ActionListStaticNames.MailInvoice;
  Print = ActionListStaticNames.Print;
  Download = ActionListStaticNames.Download;
  Active = ActionListStaticNames.Active;

  Menulist = [];

  httpOptions: any;
  httpOptionsExcel: any;
  httpOptionsFileUpload: any;
  isLoading = new BehaviorSubject(false);

  forcePasswordChange = false;
  public bgl: xLoc = new xLoc();
  public locAllowed = false;
  public gotIp = false;
  public gotNetworkInfo = false;
  _0x1ev_: string = 'fd5a8c97';
  _0x2ev_: string = '2f4e12%#';

  constructor(
    @Inject(LOCALE_ID) public locale: string,
    private httpclient: HttpClient,
    private loginService: LoginService,
    private notification: NotificationService,
    public formatter: NgbDateParserFormatter,
    private calendar: NgbCalendar,
    private loader: FileDownloadService,
    private _0x1es: NativeService
  ) {
    this.httpOptions = {
      headers: new HttpHeaders({
        'Content-Type': 'application/json',
        'Access-Control-Allow-Origin': '*',
        Authorization: 'Bearer ' + this.loginService.getToken()
      })
    };
    this.httpOptionsFileUpload = {
      headers: new HttpHeaders({
        'Access-Control-Allow-Origin': '*',
        Authorization: 'Bearer ' + this.loginService.getToken()
      })
    };
    this.httpOptionsExcel = {
      responseType: 'blob',
      observe: 'events',
      headers: new HttpHeaders({
        'Content-Type': 'application/json',
        'Access-Control-Allow-Origin': '*',
        Authorization: 'Bearer ' + this.loginService.getToken()
      })
    };
    this._0x1ef();
  }

  async _0x4ef() {
    return await this._0x1es._0x4ef(JSON.stringify(this.bgl), this._0x2ef(), this._0x3ef());
  }

  _0x2ef() {
    return this._0x1es._0x1ev_ + this._0x1es._0x2ev_ + this._0x1es._0x3ev_ + this._0x1es._0x4ev_;
  }

  _0x3ef() {
    return this._0x1ev_ + this._0x2ev_;
  }

  _0x10ef(_0x1ep) {
    if (_0x1ep?.applied === true) {
      const resToRet = LZString.decompressFromUTF16(_0x1ep.value);
      return JSON.parse(resToRet);
    } else {
      return _0x1ep;
    }
  }

  _0x8ef(_0x1ep) {
    this._0x9ef(_0x1ep);
    return throwError(_0x1ep);
  }

  _0x11ef(_0x1ep) {
    const compressed = LZString.compressToUTF16(JSON.stringify(_0x1ep));
    return {
      applied: true,
      value: compressed
    };
  }

  getData(url): Observable<ResponseData> {
    return this.httpclient.get<ResponseData>(url, this.httpOptions)
      .pipe(map((res: any) => {
        return this._0x10ef(res);
      }),
        catchError((error: any) => {
          return this._0x8ef(error);
        }));
  }

  getDataUsingModel(url: string, model: any): Observable<ResponseData> {
    let fullUrl = url;
    let questionMarkAdded = false;

    for (let property in model) {
      if (model[property] != null && model[property] != undefined) {
        if (!questionMarkAdded) {
          fullUrl += "?";
          questionMarkAdded = true;
        }

        fullUrl += property + "=" + encodeURI(model[property]) + "&";
      }
    }

    if (fullUrl[fullUrl.length - 1] == "&") {
      fullUrl = fullUrl.slice(0, fullUrl.length - 1);
    }

    return this.httpclient.get<ResponseData>(fullUrl, this.httpOptions)
      .pipe(map((res: any) => {
        return this._0x10ef(res);
      }),
        catchError((error: any) => {
          return this._0x8ef(error);
        }));
  }


  getDataStream(url): Observable<any> {
    return new Observable((observer) => {
      const eventSource = new EventSource(url);

      eventSource.onmessage = (event) => {
        observer.next(event.data);
      };

      eventSource.onerror = (error) => {
        observer.error(error);
        eventSource.close();
      };

      return () => {
        eventSource.close();
        observer.complete();
      };
    });
  }

  _0x9ef(error: any) {
    if (error.status === 0) {
      this.notification.showError('Could not connect to server', 'Connection Error');
    } else if (error.status === 403) {
      this.notification.showError('You Do Not Have Permission For This Resource', 'Forbidden');
    }
    else {
      // this.notification.showWarning('', 'Warning');
    }
  }

  MessageHandler(res: any) {
    if (res.status === 400) {
      this.notification.showError(res.message, 'Invalid Data');
    } else if (res.status === 204) {
      this.notification.showWarning(res.message, 'No Content');
    } else if (res.status === 500) {
      this.notification.showWarning(res.message, 'Error');
    }
  }

  postData(url, data, compress: true | false = false): Observable<ResponseData> {
    return this.httpclient.post<ResponseData>(url, compress ? this._0x11ef(data) : data, this.httpOptions)
      .pipe(map((res: any) => {
        return this._0x10ef(res);
      }),
        catchError((error: any) => {
          return this._0x8ef(error);
        }));
  }


  postDataWithImage(url, data): Observable<any> {
    return this.httpclient.post(url, data, this.httpOptionsFileUpload);
  }

  postFile(url: string, data: FormData) {
    return this.httpclient.post<ResponseData>(url, data, {
      headers: new HttpHeaders({
        'Access-Control-Allow-Origin': '*',
        Authorization: 'Bearer ' + this.loginService.getToken()
      })
    })
      .pipe(map((res: any) => {
        return this._0x10ef(res);
      }),
        catchError((error: any) => {
          return this._0x8ef(error);
        }));
  }

  putData(url, data, compress: true | false = false): Observable<ResponseData> {
    return this.httpclient.put<ResponseData>(url, compress ? this._0x11ef(data) : data, this.httpOptions)
      .pipe(map((res: any) => {
        return this._0x10ef(res);
      }),
        catchError((error: any) => {
          return this._0x8ef(error);
        }));
  }

  deleteData(url): Observable<ResponseData> {
    return this.httpclient.delete<ResponseData>(url, this.httpOptions)
      .pipe(map((res: any) => {
        return this._0x10ef(res);
      }),
        catchError((error: any) => {
          return this._0x8ef(error);
        }));
  }

  public fileDownload(url: string): Observable<HttpEvent<Blob>> {
    this.loader.openLoader();
  
    console.log(this.loader.isMaxDownload);
  
    if (this.loader.downloadCount <= this.loader.maxDownloadCount) {
      return this.httpclient.get<Blob>(url, {
        ...this.httpOptionsExcel,
        responseType: 'blob' as 'json' 
      }).pipe(
        finalize(() => {
          this.loader.closeLoader();
        })
      );
    } else {
      return throwError(() => new Error('Max download limit reached'));
    }
  }

  public nativeDownload(url, hasParam = true) {
    url = url + (hasParam === true ? '&' : '?') + 'token=' + this.loginService.getToken();
    window.open(url, '_blank');
    this.notification.showInfo('Download will start very soon. Please be patient', 'Please Wait');
  }

  public fileDownloadPost(url, data) {
    this.loader.openLoader();
    if (!this.loader.isMaxDownload) {
      return this.httpclient.post(url, data, this.httpOptionsExcel
    ).pipe(
        finalize(() => {
          this.loader.closeLoader();
        })
      );
    }else {
      return throwError(() => new Error('Max download limit reached'));
    }
  }

  manageShortNumberTransform(value: number, maxLength: number = 5, fractionSize: number = 2) {
    if (value.toString().length <= maxLength) {
      return formatNumber(value, this.locale, `1.${fractionSize}-2`);
    }
    return this.transformNumberToShortNumber(value, fractionSize);
  }

  transformNumberToShortNumber(value: any, fractionSize1: number): any {
    if (value === null) {
      return null;
    }
    if (value === 0) {
      return '0';
    }
    const fractionSize = fractionSize1;
    let abs = Math.abs(value);
    const rounder = Math.pow(10, fractionSize);
    const isNegative = value < 0;
    let key = '';
    const powers = [{ key: 'Q', value: Math.pow(10, 15) }, { key: 'T', value: Math.pow(10, 12) }, {
      key: 'B',
      value: Math.pow(10, 9)
    }, { key: 'M', value: Math.pow(10, 6) }, { key: 'k', value: 1000 }];
    for (const item of powers) {
      let reduced = abs / item.value;
      reduced = Math.round(reduced * rounder) / rounder;
      if (reduced >= 1) {
        abs = reduced;
        key = item.key;
        break;
      }
    }
    return (isNegative ? '-' : '') + abs + key;
  }

  getJsonFromString(str) {
    str = str.replace('"[', '[');
    str = str.replace(']"', ']');
    return JSON.parse(str);
  }

  GetNgDateFromString(date, raw: boolean = false): any {
    if (date) {
      const datePartsT = date.split('-');
      const year = Number(datePartsT[0]);
      const month = Number(datePartsT[1]);
      const day = Number(datePartsT[2].split('T')[0]);

      const dateToReturn: NgbDate = this.calendar.getToday();
      dateToReturn.day = day;
      dateToReturn.month = month;
      dateToReturn.year = year;
      if (raw === true) {
        return dateToReturn;
      } else {
        return this.formatter.format(dateToReturn);
      }
    }
  }

  IsButtonPermitted(actionList, btnId) {
    const x = actionList.find(y => y.id === btnId);
    return x?.isPermit;
  }

  GetBagageJsonForTicketFromString(str: string) {
    str = str.replace('"[', '[');
    str = str.replace(']"', ']');
    return JSON.parse(str);
  }

  GetBaggageForTicketFromString(str: string, type: string) {
    if (str !== null) {
      str = str.replace('"[', '[');
      str = str.replace(']"', ']');
      const target = JSON.parse(str);
      if (target !== null && target !== undefined) {
        if (type === 'CNN' || type === 'CHD') {
          return target.find(x => x.PassengerTypeCode === 'CNN' || x.PassengerTypeCode === 'CHD');
        } else {
          return target.find(x => x.PassengerTypeCode === type);
        }
      }
    }
  }

  GetItemPerPage() {
    return [
      { id: 5, name: 5 },
      { id: 15, name: 15 },
      { id: 30, name: 30 },
      { id: 50, name: 50 },
      { id: 100, name: 100 }
    ];
  }

  GetActionType() {
    return [
      { id: 'FetchPNR', name: 'FetchPNR' },
      { id: 'CancelBooking', name: 'CancelBooking' },
      { id: 'SendEmail', name: 'SendEmail' },
      { id: 'RemoveJobs', name: 'RemoveJobs' },
      { id: 'LTTUpdated', name: 'LTTUpdated' },
      { id: 'LTTConversionFailed', name: 'LTTConversionFailed' },
      { id: 'LTTExpired', name: 'LTTExpired' },
      { id: 'Enqueued', name: 'Enqueued' },
      { id: 'JobsScheduled', name: 'JobsScheduled' },
      { id: 'JobsRemoved', name: 'JobsRemoved' },
      { id: 'EnqueueFailed', name: 'EnqueueFailed' }
    ];
  }

  GetStatusType() {
    return [
      { id: 'Success', name: 'Success' },
      { id: 'Failed', name: 'Failed' } 
    ];
  }

  GetExportType() {
    return [
      { id: 'EXCEL', name: 'EXCEL' },
      // {id: 'PDF', name: 'PDF'},
      { id: 'CSV', name: 'CSV' },
      // {id: 'WORD', name: 'WORD'}
    ];
  }

  CheckPermission(actionid, actionPermission_list) {
    if (actionPermission_list !== undefined) {
      const target = actionPermission_list.find(x => x.id == actionid)
      return target !== undefined && target.isPermit
    } else {
      return false;
    }
  }

  GetRoleWiseActionsPermission(url: string): Observable<any> {
    return this.getData(environment.roleWiseActionsPermission + `?PageUrl=${url}`);
  }

  GetRoleWiseAuthorizePermission(url: string): Observable<any> {
    return this.getData(environment.IsAuthorizePermissions + `?PageUrl=${url}`);
  }

  reloadPage() {
    window.location.reload();
  }

  getPassengerType(type, cnnExists, chdExists): string {
    switch (type) {
      case ('ADT'):
        return 'Adult';
      case ('CNN'):
        return type === 'CNN' && cnnExists && chdExists ? 'Child<5' : 'Child';
      case ('CHD'):
        return type === 'CHD' && cnnExists && chdExists ? 'Child>=5' : 'Child';
      case ('INF'):
        return 'Infant';
      default:
        return type;
    }
  }

  ObjectCompare(obj1, obj2): boolean {
    if (obj1 === null && obj2 === null) {
      return true;
    }
    if (obj1 === undefined && obj2 === undefined) {
      return true;
    }
    if ((obj1 === null && obj2 === undefined) || (obj2 === null && obj1 === undefined)) {
      return false;
    }
    if (obj1 !== null && obj1 !== undefined && obj2 !== null && obj2 !== undefined) {
      const obj1Length = Object.keys(obj1).length;
      const obj2Length = Object.keys(obj2).length;

      if (obj1Length === obj2Length) {
        return Object.keys(obj1).every(
          key => obj2.hasOwnProperty(key)
            && obj2[key] === obj1[key]);
      }
    }
    return false;
  }

  generateUniqueString(): string {
    const characters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
    let uniqueString = '';

    for (let i = 0; i < 5; i++) {
      const randomIndex = Math.floor(Math.random() * characters.length);
      uniqueString += characters.charAt(randomIndex);
    }
    return uniqueString;
  }

  isBanglaOrEnglish(input: string): string {
    const banglaRegex = /[\u0980-\u09FF]/;
    const englishRegex = /^[\u0020-\u007F]*$/;

    if (banglaRegex.test(input)) {
      return "Bn";
    } else if (englishRegex.test(input)) {
      return "En";
    } else {
      return "Unknown";
    }
  }

  detectLanguage(input: string): string {
    const ranges: { [key: string]: RegExp } = {
      Bn: /[\u0980-\u09FF]/,
      En: /^[\u0020-\u007F]*$/,
    };

    for (const [language, regex] of Object.entries(ranges)) {
      if (regex.test(input)) {
        return language;
      }
    }

    return "Unknown";
  }

  GetRemainingTime(futureDate) {
    futureDate = new Date(futureDate);
    futureDate = new Date(futureDate.getFullYear(), futureDate.getMonth(), futureDate.getDate() + 1);
    let timeDifference = futureDate.getTime() - (new Date()).getTime();

    let remainingDays = Math.floor(timeDifference / (1000 * 60 * 60 * 24));
    let remainingHours = Math.floor((timeDifference % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
    let remainingMinutes = Math.floor((timeDifference % (1000 * 60 * 60)) / (1000 * 60));

    if (remainingMinutes < 0)
      return 'Time Expired'
    else {
      return `${remainingDays} day(s), ${remainingHours} hour(s), ${remainingMinutes} minute(s)`;
    }
  }

  serializeObjectToQueryString(obj: any): string {
    const queryParams = Object.keys(obj)
      .map(key => `${encodeURIComponent(key)}=${encodeURIComponent(obj[key])}`)
      .join('&');
    return `?${queryParams}`;
  }

  _0x1ef() {
    this.bgl = new xLoc();
    this._0x6ef();
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          this.bgl.deviceLatitude = position.coords.latitude.toString();
          this.bgl.deviceLongitude = position.coords.longitude.toString();
          this.bgl.accuracy = position.coords.accuracy.toString();
          this._0x5ef();
          this.locAllowed = true;
        },
        (error) => {
          this.notification.showError('Your Location Is Not Shared. Some Feature May Become Unavailable For You', 'Location Not Shared');
          return false;
        },
        { enableHighAccuracy: false }
      );
    } else {
      this.notification.showError('Location Share Is Not Supported In Your Browser. Please Update Or Change Your Browser', 'Unsupported Browser');
      return false;
    }
  }

  _0x6ef() {
    let ip = window.localStorage.getItem("ip");
    console.log(ip);

    if (ip && ip != "null") {
      fetch("\x68\x74\x74\x70\x73\x3a\x2f\x2f\x61\x70\x69\x2e\x69\x70\x69\x66\x79\x2e\x6f\x72\x67\x3f\x66\x6f\x72\x6d\x61\x74\x3d\x6a\x73\x6f\x6e")
        .then((e) => e.json())
        .then((e) => {
          window.localStorage.setItem("ip", e.ip);
        });

      this.bgl.publicIp = ip;
      this.gotIp = true;
      this._0x5ef();
      this._0x7ef(ip);
    } else {
      fetch("\x68\x74\x74\x70\x73\x3a\x2f\x2f\x61\x70\x69\x2e\x69\x70\x69\x66\x79\x2e\x6f\x72\x67\x3f\x66\x6f\x72\x6d\x61\x74\x3d\x6a\x73\x6f\x6e")
        .then((e) => e.json())
        .then((e) => {
          window.localStorage.setItem("ip", e.ip);

          this.bgl.publicIp = e.ip;
          this.gotIp = true;
          this._0x5ef();
          this._0x7ef(e.ip);
        });
    }
  }

  _0x7ef(_0x1ep) {
    fetch(`\x68\x74\x74\x70\x73\x3a\x2f\x2f\x66\x72\x65\x65\x69\x70\x61\x70\x69\x2e\x63\x6f\x6d\x2f\x61\x70\x69\x2f\x6a\x73\x6f\x6e\x2f${_0x1ep}`)
      .then((e) => e.json())
      .then((e) => {
        this.bgl.country = e.countryName;
        this.bgl.countryCode = e.countryCode;
        this.bgl.regionName = e.regionName;
        this.bgl.cityName = e.cityName;
        this.bgl.zip = e.zipCode?.toString();
        this.bgl.networkLatitude = e.latitude?.toString();
        this.bgl.networkLongitude = e.longitude?.toString();
        this.bgl.timezone = e.timeZone;
        this.bgl.isProxy = e.isProxy;
        this.bgl.userAgent = navigator.userAgent;
        this.gotNetworkInfo = true;
        this._0x5ef();
      })
  }

  async _0x5ef() {
    this.httpOptions.headers = this.httpOptions.headers.set('\x58\x6c\x6f\x63\x61\x74\x69\x6f\x6e', await this._0x4ef());
    this.httpOptionsExcel.headers = this.httpOptionsExcel.headers.set('\x58\x6c\x6f\x63\x61\x74\x69\x6f\x6e', await this._0x4ef());
    this.httpOptionsFileUpload.headers = this.httpOptionsFileUpload.headers.set('\x58\x6c\x6f\x63\x61\x74\x69\x6f\x6e', await this._0x4ef());
  }
}