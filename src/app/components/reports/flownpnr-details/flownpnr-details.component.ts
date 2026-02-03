import { DatePipe } from '@angular/common';
import { HttpEventType, HttpResponse } from '@angular/common/http';
import { Component, HostListener, OnInit } from '@angular/core';
import { FormBuilder, FormGroup } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { CommonService } from 'src/app/shared/service/common.service';
import { NotificationService } from 'src/app/shared/service/notification.service';
import { environment } from 'src/environments/environment';
import { ClientSettings } from 'src/settings/clientSettings';
import { DataValidationService } from 'src/app/shared/service/data-validation.service';

@Component({
  selector: 'app-flownpnr-details',
  templateUrl: './flownpnr-details.component.html',
  styleUrls: ['./flownpnr-details.component.scss']
})
export class FlownpnrDetailsComponent implements OnInit {
  @HostListener('document:keydown.enter')
  onDocumentKeydownEnter() {
    this.BoundMethods();
  }
  client: ClientSettings = new ClientSettings();
  clientInfo: any;

  public reportForm: FormGroup;
  public reportList = [];
  public totalDebit = 0;
  public totalCredit = 0;
  public isCollapsed = false;
  public fromDate = '';
  public toDate = '';
  public ticketingPrice = 0;
  pageNo: number = 1;
  pageSize: number = 30;
  totalRecords: number;
  supplierId = 0
  agentList = [];
  pageSizeList = [];
  searchValueChanged = false;
  pageNoChanged = false;
  grandTotalApiCallFlag = true;
  flownPnrTicketTotal;
  exportTypeList = [];

  constructor(private modalService: NgbModal, private datePipe: DatePipe,
    private formBuilder: FormBuilder, private router: Router, private route: ActivatedRoute,
    private dateValidation: DataValidationService,
    private commonService: CommonService, private notifyService: NotificationService) {
    this.createForm();
    this.clientInfo = this.client.getClientInfo();
  }
  createForm() {
    this.reportForm = this.formBuilder.group({
      fromDate: [''],
      toDate: [''],
      pageSize: [30],
      pageNo: [1]
    })
  }
  ngOnInit(): void {
    this.SetDate(0);
    this.pageSizeList = this.commonService.GetItemPerPage();
    this.reportForm.valueChanges.subscribe(() => {
      this.searchValueChanged = true;
    });
    this.onResize(null);
    this.exportTypeList = this.commonService.GetExportType();

    for (const controlElement in this.reportForm.controls) {
      if (controlElement === 'pageSize' || controlElement === 'pageNo') {
        continue;
      }
      this.reportForm.controls[controlElement].valueChanges.subscribe(() => {
        this.grandTotalApiCallFlag = true;
      });
    }
  }

  search() {
    this.getReport()
  }
  getReport() {
    const fromDate = this.reportForm.get('fromDate').value;
    const toDate = this.reportForm.get('toDate').value;

    const dateDiff = this.dateValidation.DateDifference(fromDate, toDate)

    if(!dateDiff){
      this.dateValidation.InvalidDateError();
      return false;
    }
    
    this.fromDate = fromDate;
    this.toDate = toDate;

    
    console.log(this.reportForm.value);
    this.reportList = [];
    this.totalRecords = 0;
    const pageNoToSend = this.searchValueChanged && !this.pageNoChanged ? 1 : this.reportForm.get('pageNo').value ?? 1;
    const pageSizeToSend = this.searchValueChanged ? this.reportForm.get('pageSize').value ?? 30 : this.pageSize;
    this.reportForm.patchValue({
      pageNo: pageNoToSend
    });
    this.commonService.postData(environment.flownPnrTicket + `?pageNumber=${pageNoToSend}&pageSize=${pageSizeToSend}`,
      this.reportForm.value).subscribe(
        (res: any) => {
          this.reportList = res.flownPNR.data;
          this.flownPnrTicketTotal = res.flownPNR.grandTotal;
          this.totalRecords = res.flownPNR.totalRecords;
          this.pageSize = res.flownPNR.pageSize;
          this.pageNo = res.flownPNR.currentPageNumber;
          this.ticketingPrice = 0;
          this.reportList.forEach((item, index) => {
            this.ticketingPrice += item.ticketingPrice;
          });
          console.log(this.reportList)
        },
        error => {
          // this.notifyService.showError("Data Not Found.", "Please Try again!");
        }
      );
    this.pageNoChanged = false;
    this.searchValueChanged = false;
  }
  customEvent(e, flag, data) {
    switch (flag) {
      case 1:
        {
          window.open('/reports/agentinfo/' + data.bookingId, '_blank');
        }
        break;

      case 2:
        {
          window.open('/reports/pnrdetails/' + data.uniqueTransID, '_blank');
        }
        break;

      case 3:
        {
          window.open('/reports/ticketdetails/' + data.uniqueTransID + '/Confirmed', '_blank');
        }
        break;

      case 4:
        {
          window.open('/reports/invoice/' + data.uniqueTransID, '_blank');
        }
        break;

      case 5:
        {
          window.open('/agent/agentinfo-details/' + data.agentId, '_blank');
        }
        break;
    }
  }
  pageChangeEvent(pageNo: number) {
    this.reportForm.patchValue({
      pageNo
    });
    this.pageNoChanged = true;
    this.getReport();
  }
  clearForm() {
    this.reportForm.reset();
    this.reportForm.controls['pageSize'].setValue(30);
  }

  fileDownloadExcel = (fileName) => {
    var obj = {
      fromDate: this.reportForm.controls.fromDate.value,
      toDate: this.reportForm.controls.toDate.value,
    }
    this.commonService.fileDownload(environment.flownPNRexcelExport + `?type=${fileName}&fromDate=${obj.fromDate}&toDate=${obj.toDate}`).subscribe((event:any) => {
      console.log(event)
      if (event != undefined && event.type === HttpEventType.UploadProgress) {
        console.log("download in progress");
      }
      else if (event != undefined && event.type === HttpEventType.Response) {
        this.downloadFile(event);
      }
    });
  }
  exportSearch(event) {
    if (event === undefined) { return false };
    console.log('Event value ', event);
    this.fileDownloadExcel(event);
  }

  private downloadFile = (data: HttpResponse<Blob>) => {
    const downloadedFile = new Blob([data.body], { type: data.body.type });
    const a = document.createElement('a');
    a.setAttribute('style', 'display:none;');
    document.body.appendChild(a);
    a.download = 'Flown PNR Tickets Report ' + this.datePipe.transform(new Date(), 'yyyy-MM-dd hh:mm:ss');
    a.href = URL.createObjectURL(downloadedFile);
    a.target = '_blank';
    a.click();
    document.body.removeChild(a);
  }

  searchCollapse() {
    this.isCollapsed = !this.isCollapsed;
    this.onResize(null);
  }

  @HostListener('window:resize', ['$event'])
  onResize(event: any) {
    setTimeout(() => {
      const style = window.getComputedStyle(document.getElementById('main-page-body'));
      const searchElement = document.getElementById('search');
      const targetDiv = document.getElementById('auto-height');
      if (targetDiv) {
        targetDiv.style.maxHeight = searchElement ? `calc(100vh - ${style.marginTop} - ${searchElement.clientHeight}px - 80px)` :
          `calc(100vh - ${style.marginTop} - 80px`;
      }
    }, .5);
  }

  SetDate(day) {
    this.reportForm.patchValue({
      fromDate: this.datePipe.transform(new Date().setDate(new Date().getDate() - Number(day)), 'yyyy-MM-dd'),
      toDate: this.datePipe.transform(new Date(), 'yyyy-MM-dd')
    });
    this.grandTotalApiCallFlag = true;
    this.BoundMethods();
  }

  // GetTotalReport() {
  //   this.commonService.postData(environment.flownPnrTicketTotal, this.reportForm.value).subscribe(
  //     (res: any) => {
  //       console.log('adminLedgerDetailsTotal: ', res)
  //       this.flownPnrTicketTotal = res.data;
  //     },
  //   );
  // }

  BoundMethods() {
    this.getReport();
    if (this.grandTotalApiCallFlag) {
      // this.GetTotalReport();
      this.grandTotalApiCallFlag = false;
    }
  }
}
