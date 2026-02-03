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

@Component({
  selector: 'app-accountledger-unpaid',
  templateUrl: './accountledger-unpaid.component.html',
  styleUrls: ['./accountledger-unpaid.component.scss']
})
export class AccountledgerUnpaidComponent implements OnInit {

  client: ClientSettings  = new ClientSettings();
  clientInfo :any;

  public reportForm: FormGroup;
  public reportList = [];
  public agent_List = [];
  public totalDebit = 0;
  public totalCredit = 0;
  public reportDetailsList = [];
  public fromDate = '';
  public toDate = '';
  public type_List = [];
  pageSizeList = [];
  public isCollapsed = false;
  searchValueChanged = false;
  pageNoChanged = false;
  currentdate = new Date();

  pageNo: number = 1;
  pageSize = 30;
  totalRecords: number;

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

  constructor(private modalService: NgbModal,
    private datePipe: DatePipe,
    private formBuilder: FormBuilder,
    private router: Router,
    private route: ActivatedRoute,
    private commonService: CommonService,
    private notifyService: NotificationService) {
    this.createForm();
    this.clientInfo = this.client.getClientInfo();
  }

  createForm() {
    this.type_List = [{ id: 1, name: "Credit" }, { id: 0, name: "Debit" }]
    this.reportForm = this.formBuilder.group({
      agentId: [null],
      fromDate: [''],
      toDate: [''],
      balanceType: [null],
      pageSize: [30],
      pageNo: [1],
      isInvoiceWithPay:[false]
    })
  }

  ngOnInit(): void {
    this.pageSizeList = this.commonService.GetItemPerPage();
    this.SetDate(0);

    this.getAgentList();

    this.search();
    this.reportForm.valueChanges.subscribe(() => {
      this.searchValueChanged = true;
    });
    this.onResize(null);
  }
  clearForm() {
    //this.reportList = [];
    this.reportForm.reset();
  }
  customEvent(e, flag, data) {
    switch (flag) {
      case 1:
        {
          window.open('/reports/agentinfo/' + data.bookingId, '_blank');
        }
        break;

    }
  }

  getAgentList() {
    this.commonService.getData(environment.agentinfoDrpodownList).subscribe(
      (res: any) => {
        this.agent_List = res;
        console.log(this.agent_List)
      },
      error => {
        // this.notifyService.showError("Data Not Found.", "Please Try again!");
      }
    );
  }
  searchCollapse() {
    this.isCollapsed = !this.isCollapsed;
    this.onResize(null);
  }
  getsearchResult() {
    this.search();
  }

  search() {

    this.fromDate = this.reportForm.get('fromDate').value;
    this.toDate = this.reportForm.get('toDate').value;
    const pageNoToSend = this.searchValueChanged && !this.pageNoChanged ? 1 : this.reportForm.get('pageNo').value ?? 1;
    const pageSizeToSend = this.searchValueChanged ? this.reportForm.get('pageSize').value ?? 30 : this.pageSize;

    this.commonService.postData(environment.ladgerreportList + `?pageNumber=${pageNoToSend}&pageSize=${pageSizeToSend}`, this.reportForm.value).subscribe(
      (res: any) => {
        this.reportList = res.data;
        this.totalRecords = res.totalRecords;
        this.pageSize = res.pageSize;
        this.pageNo = res.currentPageNumber;
        console.log(this.reportList);
        this.totalDebit = 0;
        this.totalCredit = 0;
        this.reportList.forEach((item, index) => {
          this.totalDebit += item.debitAmount;
          this.totalCredit += item.creditAmount;
        });
        this.pageNoChanged = false;
        this.searchValueChanged = false;
      },
      error => {
        // this.notifyService.showError("Data Not Found.", "Please Try again!");
      }
    );
  }
  SetDate(day) {
    this.reportForm.patchValue({
      fromDate: this.datePipe.transform(new Date().setDate(new Date().getDate() - Number(day)), 'yyyy-MM-dd'),
      toDate: this.datePipe.transform(new Date(), 'yyyy-MM-dd')
    });
    this.search();
    //this.getReportTotal();
  }
  fileDownloadExcel = () => {

    this.commonService.fileDownloadPost(environment.accountledherReportExcelExport + `?pageNumber=${1}&pageSize=${1}`, this.reportForm.value).subscribe((event:any) => {
      console.log(event)
      if (event != undefined && event.type === HttpEventType.UploadProgress) {
        alert("download in progress");
      }
      else if (event != undefined && event.type === HttpEventType.Response) {
        if (event.body.type !== 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet') {
          this.notifyService.showWarning('We could not find any data to build Excel File', 'No Data Found!!')
        }
        else {
           this.downloadFile(event);
           }
      }
    });
  }
  private downloadFile = (data: HttpResponse<Blob>) => {
    const downloadedFile = new Blob([data.body], { type: data.body.type });
    const a = document.createElement('a');
    a.setAttribute('style', 'display:none;');
    document.body.appendChild(a);
    a.download = 'Account Ledger Report ' + this.datePipe.transform(new Date(), 'yyyy-MM-dd hh:mm');
    a.href = URL.createObjectURL(downloadedFile);
    a.target = '_blank';
    a.click();
    document.body.removeChild(a);
  }
  pageChangeEvent(pageNo: number) {
    this.reportForm.patchValue({
      pageNo
    });
    this.pageNoChanged = true;
    this.search();
  }
}
