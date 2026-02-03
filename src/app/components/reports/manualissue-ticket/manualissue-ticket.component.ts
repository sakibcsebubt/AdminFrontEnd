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
  selector: 'app-manualissue-ticket',
  templateUrl: './manualissue-ticket.component.html',
  styleUrls: ['./manualissue-ticket.component.scss']
})

export class ManualissueTicketComponent implements OnInit {
  @HostListener('document:keydown.enter')
  onDocumentKeydownEnter() {
    this.BoundMethods();
  }
  client: ClientSettings  = new ClientSettings();
  clientInfo :any;

  public reportForm: FormGroup;
  public reportList = [];
  public totalDebit = 0;
  public totalCredit = 0;
  public isCollapsed = false;
  public fromDate = '';
  public toDate = '';
  public toralTicketPrice = 0;
  pageNo: number = 1;
  pageSize = 30;
  totalRecords: number;
  supplierId = 0
  agentList = [];
  agentId = null;
  public totalPrice = 0;
  pageSizeList = [];
  searchValueChanged = false;
  pageNoChanged = false;
  manualImportIssueTicketTotal;
  grandTotalApiCallFlag = true;
  exportTypeList = [];

  constructor(private modalService: NgbModal, private datePipe: DatePipe,
    private formBuilder: FormBuilder, private router: Router, private route: ActivatedRoute,
    private dateValidation: DataValidationService,
    private commonService: CommonService, private notifyService: NotificationService) {
    this.createForm();
  }

  ngOnInit(): void {
    this.clientInfo = this.client.getClientInfo();
    this.SetDate(0);
    this.pageSizeList = this.commonService.GetItemPerPage();
    this.getAgentList();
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

  createForm() {
    this.reportForm = this.formBuilder.group({
      agentId: [null],
      status: [""],
      fromDate: [''],
      toDate: [''],
      pnr: [''],
      uniqueTransId: [''],
      pageSize: [30],
      pageNo: [1]
    })
  }

  getAgentList() {
    this.commonService.getData(environment.agentinfoDrpodownList).subscribe(
      (res: any) => {
        this.agentList = res;
      },
    );
  }

  clearForm() {
    this.reportForm.reset();
    this.reportForm.controls['pageSize'].setValue(30);

  }

  search() {
    //this.reportForm.controls.status.setValue("Manual");
    this.getReport()
  }

  getReport() {
    const fromDate = this.reportForm.get('fromDate').value
    const toDate =  this.reportForm.get('toDate').value
    const agentId = this.reportForm.get('agentId').value;
    const pnr = this.reportForm.get('pnr').value;

    const dateDiff = this.dateValidation.DateDifference(fromDate, toDate)

    if(agentId == null && !pnr && !dateDiff){
      this.dateValidation.InvalidDateError();
      return false;
    }

    this.fromDate = fromDate;
    this.toDate = toDate;
    this.agentId = agentId;
    const pageNoToSend = this.searchValueChanged && !this.pageNoChanged ? 1 : this.reportForm.get('pageNo').value ?? 1;
    const pageSizeToSend = this.searchValueChanged ? this.reportForm.get('pageSize').value ?? 30 : this.pageSize;
    this.reportForm.patchValue({
      pageNo: pageNoToSend
    });

    console.log(this.reportForm.value);
    this.reportList = [];
    this.totalRecords = 0;
    this.commonService.postData(environment.manualImportIssueTicket + `?pageNumber=${pageNoToSend}&pageSize=${pageSizeToSend}`,
      this.reportForm.value).subscribe(
        (res: any) => {
          this.reportList = res.data;
        this.manualImportIssueTicketTotal = res.grandTotal;
          console.log('ReportList: ', this.reportList)
          this.totalRecords = res.totalRecords;
          this.toralTicketPrice = 0;
          this.totalPrice = 0;
          this.pageSize = res.pageSize;
          this.pageNo = res.currentPageNumber;
          this.reportList.forEach(item => {
            this.toralTicketPrice = item.ticketingPrice;
            this.totalPrice += item.ticketingPrice;
          })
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
          window.open('/reports/ticketdetails/' + data.uniqueTransID+'/Confirmed', '_blank');
        }
        break;

      case 4:
        {
          window.open('/reports/invoice/' + data.uniqueTransID, '_blank');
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

  fileDownloadExcel = (fileName) => {
    var agentId = this.reportForm.controls.agentId.value;
    agentId = agentId ===null ? 0: agentId;
    var obj = {
      fromDate: this.reportForm.controls.fromDate.value,
      toDate: this.reportForm.controls.toDate.value,
      agentId: agentId,
    }
    console.log(obj)
    this.commonService.fileDownload(environment.manualBookingExcelExport + `?type=${fileName}&fromDate=${obj.fromDate}&toDate=${obj.toDate}&agentId=${obj.agentId}`).subscribe((event:any) => {
      console.log(event)
      if (event != undefined && event.type === HttpEventType.UploadProgress) {
        console.log("download in progress");
      }
      else if (event != undefined && event.type === HttpEventType.Response) {
        if (event.body.type === 'application/json')
        {
          this.notifyService.showWarning('We could not find any data to build Excel File', 'No Data Found!!');
        } else {
          this.downloadFile(event);
        }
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
    a.download = 'Manual Ticketing Report ' + this.datePipe.transform(new Date, 'yyyy-MM-dd hh:mm');
    a.href = URL.createObjectURL(downloadedFile);
    a.target = '_blank';
    a.click();
    document.body.removeChild(a);
  }

  getAgentName() {
    return this.agentList.find(x => x.id === this.agentId)?.name;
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
  //   this.commonService.postData(environment.manualImportIssueTicketTotal, this.reportForm.value).subscribe(
  //     (res: any) => {
  //       console.log('adminLedgerDetailsTotal: ', res)
  //       this.manualImportIssueTicketTotal = res.data;
  //     },
  //   );
  // }

  BoundMethods() {
    this.getReport();
    // if (this.grandTotalApiCallFlag) {
    //   this.GetTotalReport();
    //   this.grandTotalApiCallFlag = false;
    // }
  }
}
