import {
  HttpEvent,
  HttpHandler,
  HttpInterceptor,
  HttpRequest, HttpResponse,
} from '@angular/common/http';
import { Injectable } from '@angular/core';
import { NgxSpinnerService } from 'ngx-spinner';
import { Observable } from 'rxjs';
import { tap } from 'rxjs/operators';
import { CommonService } from './common.service';
import { Router } from '@angular/router';

@Injectable({
  providedIn: 'root'
})
export class SpinnerInterceptor implements HttpInterceptor {
  public showLoaderCustom: any[] = [];
  public requestPool: any[] = [];


  constructor(
    private ngSpinner: NgxSpinnerService,
    private commonService: CommonService,
    private router: Router,
  ) {
  }

  intercept(req: HttpRequest<any>, next: HttpHandler): Observable<HttpEvent<any>> {
    if (this.commonService.forcePasswordChange === true) {
      if (!req.url.includes('User/ResetPassword')) {
        this.router.navigate(['users/change-password']);
        return new Observable<null>();
      }
    }
    const exists = this.pushToList(req);
    if (exists === true) {
      // console.info('%cDuplicate' + ' ' + req.method + ' ' + req.url, 'color: red; font-size: larger');
      return new Observable<null>();
    } else {
      // console.info('%cApproved' + ' ' + req.method + ' ' + req.url, 'color: green; font-size: larger');

      return next.handle(req).pipe(tap(
        (event: HttpEvent<any>) => {
          if (event instanceof HttpResponse) {
            this.showLoaderCustom = this.showLoaderCustom.filter(x => x !== req.url);
            this.requestPool = this.requestPool.filter(x => x !== req.url);
            if (this.showLoaderCustom.length === 0) {
              this.ngSpinner.hide().then(() => {
              });
            }
            return event;
          }
        },
        (error: any) => {
          this.showLoaderCustom = this.showLoaderCustom.filter(x => x !== req.url);
          this.requestPool = this.requestPool.filter(x => x !== req.url);
          if (this.showLoaderCustom.length === 0) {
            this.ngSpinner.hide().then(() => {
            });
          }
          return error;
        }));
    }
  }

  pushToList(req): boolean {
    const target = this.requestPool.find(x => x === req.url);

    if (!target) {
        this.requestPool.push(req.url);

        const excludeLoaderUrls = [
            'notification',
            'Dashboard/GetApiUserBalance',
            'SupportHistory/SupportHistoriesByAgent',
            'user/RefreshToken',
            'Report/admin-ledger-summary?pageNumber=1&pageSize=5',
            'Report/admin-airline-sales?pageNumber=1&pageSize=5',
            'Report/routewise-airline-sales?pageNumber=1&pageSize=5',
            'TicketReletedReport/getzonewiseticketcount?pageNumber=1&pageSize=5',
            'Report/admin-supplier-sales?pageNumber=1&pageSize=5',
            'salesreport/GetSalesSummaryReport?pageNumber=1&pageSize=25',
            'Dashboard/HighestTicktedAgents',
            'ifpnralreadyexists',
            'agentbalance/excel-export',
            'Report/admin-ledger-summary-excel',
            'agentinfo/getactiveagentsexcelexport',
            'report/exportairlineRoutesalesreportexcel',
            'Report/Allairline-sales-excelexport',
            'Report/excel-export-bankwise-topup',
            'TicketReletedReport/excel-export-flight-type-wise',
            'Report/flown-pnr-exportexcel',
            'InactiveAgentReport/excel-export-inactive-agents',
            'ManualTicketReport/manual-issue-ticket-export',
            'Report/refundreportexportexcel',
            'Report/reissuereportexportexcel',
            'report/exportRoutesalesreportexcel',
            'salesreport/GetSalesSummaryReport-excel',
            'salesreport/exportSalesReportb2b',
            'salesreport/exportSalesReportb2bv2',
            'Report/allsupplier-sales-excelexport',
            'agentbalance/exportexcel_ft',
            'TicketReletedReport/unticketedpnrsummery-excel-export',
            'TicketReletedReport/excel-export-zonewis',
            'Invoice/invoice-exceldownload',
            'salesreport/ExportExcelIssueReissueSalesDetails',
            'agentbalance/exportexcel',
            'salesreport/ExportExcelV3SalesDetails',
            'salesreport/GetSalesSummaryReportexcelV2',
            'Report/AirSotoTicketingB2B-excel',
            'AgentBalance/GetOnlineTopUpRequestListExport'
        ];

        if (!excludeLoaderUrls.some(url => req.url.includes(url))) {
            this.showLoaderCustom.push(req.url);
            this.ngSpinner.show().then(() => {});
        }
        return false;
    }

    return !target.includes('RefreshToken');
  }
}
