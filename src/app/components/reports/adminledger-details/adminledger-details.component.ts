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
  selector: 'app-adminledger-details',
  templateUrl: './adminledger-details.component.html',
  styleUrls: ['./adminledger-details.component.scss']
})
export class AdminledgerDetailsComponent implements OnInit {
  @HostListener('document:keydown.enter')
  onDocumentKeydownEnter() {
    this.BoundMethods();
  }
  client: ClientSettings = new ClientSettings();
  clientInfo: any;

  public reportForm: FormGroup;
  public reportList = [];
  public agentList = [];
  public totalDebit = 0;
  public totalCredit = 0;
  public totalOpeningBalance = 0;
  public isCollapsed = false;
  exportTypeList = [];


  pageNo = 1;
  pageSize = 30;
  totalRecords: number;
  currentAgent: any;
  pageSizeList = [];
  searchValueChanged = false;
  pageNoChanged = false;
  public fromDate = '';
  public toDate = '';
  public adminLedgerDetailsTotal;

  constructor(private modalService: NgbModal,
    private datePipe: DatePipe,
    private formBuilder: FormBuilder,
    private router: Router,
    private route: ActivatedRoute,
    private dateValidation: DataValidationService,
    private commonService: CommonService,
    private notifyService: NotificationService) {
  }

  ngOnInit(): void {
    this.clientInfo = this.client.getClientInfo();
    const rowData = JSON.parse(localStorage.getItem('rowData'));
    console.log(rowData);
    this.createForm(rowData);
    this.currentAgent = rowData.agentId;
    this.pageSizeList = this.commonService.GetItemPerPage();
    this.reportForm.patchValue({
      agentId: rowData.agentId,
      fromDate: rowData.fromDate,
      toDate: rowData.toDate,
    });
    console.log(rowData);
    this.getAgentList();
    this.BoundMethods();
    this.reportForm.valueChanges.subscribe(() => {
      this.searchValueChanged = true;
    });
    this.onResize(null);
    this.exportTypeList = this.commonService.GetExportType();
  }

  createForm(data) {
    this.reportForm = this.formBuilder.group({
      agentId: [null],
      fromDate: [''],
      toDate: [''],
      pageSize: [30],
      pageNo: [1],
    });
  }

  clearForm() {
    this.reportForm.reset();
    // this.reportForm.controls.agentId.setValue(this.currentAgent.id);
    console.log('currentAgent: ', this.currentAgent.id);
    this.reportForm.controls['pageSize'].setValue(30);
  }

  fileDownloadExcel = (fileName) => {
    var obj = {
      fromDate: this.reportForm.controls.fromDate.value,
      toDate: this.reportForm.controls.toDate.value,
      agentId: this.reportForm.controls.agentId.value ?? 0,
    }
    this.commonService.fileDownload(environment.agentWiseAdminLedgerExcelExport + `?type=${fileName}&fromDate=${obj.fromDate}&toDate=${obj.toDate}&agentId=${obj.agentId}`).subscribe((event:any) => {
      console.log(event)
      if (event != undefined && event.type === HttpEventType.UploadProgress) {
        alert("download in progress");
      }
      else if (event != undefined && event.type === HttpEventType.Response) {
        if (event.body.type === 'application/json') {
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
    a.href = URL.createObjectURL(downloadedFile);
    a.download = 'Agency Balance details ' + this.datePipe.transform(new Date(), 'dd-MM-yyyy hh:mm');
    a.target = '_blank';
    a.click();
    document.body.removeChild(a);
  }

  getAgentList() {
    this.commonService.getData(environment.agentinfoDrpodownList).subscribe(
      (res: any) => {
        this.agentList = res;
        this.currentAgent = this.agentList.find(x => x.id === this.reportForm.get('agentId').value);
        console.log(this.currentAgent);
      },
    );
  }

  getReport() {
    const fromDate = this.reportForm.get('fromDate').value;
    const toDate = this.reportForm.get('toDate').value;
    const agentId = this.reportForm.get('agentId').value;


    // const dateDiff = this.dateValidation.DateDifference(fromDate, toDate)

    // if(!agentId && !dateDiff){
    //   this.dateValidation.InvalidDateError();
    //   return false;
    // }
    this.fromDate = fromDate;
    this.toDate = toDate;
    const pageNoToSend = this.searchValueChanged && !this.pageNoChanged ? 1 : this.reportForm.get('pageNo').value ?? 1;
    const pageSizeToSend = this.searchValueChanged ? this.reportForm.get('pageSize').value ?? 30 : this.pageSize;
    this.reportForm.patchValue({
      pageNo: pageNoToSend
    });
    this.currentAgent = this.agentList.find(x => x.id === this.reportForm.get('agentId').value);
    console.log(this.reportForm.value);

    this.commonService.postData(environment.adminLedgerDetails + `?pageNumber=${pageNoToSend}&pageSize=${pageSizeToSend}`,
      this.reportForm.value).subscribe(
        (res: any) => {
          this.reportList = res.ledgerDetails.data;

          this.adminLedgerDetailsTotal = res.ledgerDetails.grandTotal;
          this.totalRecords = res.ledgerDetails.totalRecords;
          this.pageSize = res.ledgerDetails.pageSize;
          this.pageNo = res.ledgerDetails.currentPageNumber;
          console.log('data list : ', res.ledgerDetails);
          this.totalDebit = 0;
          this.totalCredit = 0;
          this.totalOpeningBalance = 0;
          this.reportList.forEach((item, index) => {
            this.totalDebit += item.debitAmount;
            this.totalCredit += item.creditAmount;
            this.totalOpeningBalance += item.openingBalance;
          });
        },
        error => {
          // this.notifyService.showError("Data Not Found.", "Please Try again!");
        }
      );
    this.pageNoChanged = false;
    this.searchValueChanged = false;
  }

  pageChangeEvent(pageNo: number) {
    this.reportForm.patchValue({
      pageNo
    });
    this.pageNoChanged = true;
    this.getReport();
  }

  backToList() {
    this.router.navigate(['/reports/admin-ledger']);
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
    this.BoundMethods();
  }

  searchCollapse() {
    this.isCollapsed = !this.isCollapsed;
    this.onResize(null);
  }

  // GetTotalReport() {
  //   this.commonService.postData(environment.adminLedgerDetailsTotal, this.reportForm.value).subscribe(
  //     (res: any) => {
  //       console.log('adminLedgerDetailsTotal: ', res)
  //       this.adminLedgerDetailsTotal = res.ledgerDetailsTotal;
  //     },
  //   );
  // }

  BoundMethods() {
    this.getReport();
    // this.GetTotalReport();
  }
}
