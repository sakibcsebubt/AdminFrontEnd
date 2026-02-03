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
  selector: 'app-accountladger-tl',
  templateUrl: './accountladger-tl.component.html',
  styleUrls: ['./accountladger-tl.component.scss']
})

export class AccountladgerTlComponent implements OnInit {

  client: ClientSettings  = new ClientSettings();
  clientInfo :any;

  public reportForm: FormGroup;
  public reportList = [];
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
  grandTotal: any;
  purposeTypeList= [];

  @HostListener('window:resize', ['$event'])
  onResize(event: any) 
  {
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
    private dateValidation: DataValidationService,
    private commonService: CommonService,
    private notifyService: NotificationService) {
    this.createForm();
    this.clientInfo = this.client.getClientInfo();
  }

  createForm() {
    this.type_List = [{ id: 1, name: "Credit" }, { id: 0, name: "Debit" }]
    this.reportForm = this.formBuilder.group({
      fromDate: [''],
      toDate: [''],
      balanceType: [null],
      pageSize: [30],
      pageNo: [1],
      purposeTypeId:[null],
      pnr: [null],
      ticketNumbers: [null],
      description: [null],
      tnxNumber:[null]
   
    })
  }

  ngOnInit(): void {
    this.pageSizeList = this.commonService.GetItemPerPage();
    this.SetDate(0);
    // this.GetTotalReport();
    this.getPurposeTypeList();
    this.search();
    this.reportForm.valueChanges.subscribe(() => {
      this.searchValueChanged = true;
    });
    this.onResize(null);
  }
  clearForm() {
    //this.reportList = [];
    this.reportForm.reset();
    this.reportForm.patchValue({
      fromDate: null,
      toDate: null,
      balanceType: null,
      pageSize: 30,
      pageNo: 1,
      purposeTypeId: null,
      pnr: null,
      ticketNumbers: null,
      description: null,
      tnxNumber:null
    });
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

  getPurposeTypeList() {
    this.commonService.getData(environment.purposeTypeDrpodownList).subscribe(
      (res: any) => {
        this.purposeTypeList = res;
        console.log(this.purposeTypeList)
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

    const fromDate = this.reportForm.get('fromDate').value
    const toDate =  this.reportForm.get('toDate').value
    
    const dateDiff = this.dateValidation.DateDifference(fromDate, toDate)

    if(!dateDiff){
      this.dateValidation.InvalidDateError();
      return false;
    }
   
    this.fromDate = fromDate;
    this.toDate = toDate;
    const pageNoToSend = this.searchValueChanged && !this.pageNoChanged ? 1 : this.reportForm.get('pageNo').value ?? 1;
    const pageSizeToSend = this.searchValueChanged ? this.reportForm.get('pageSize').value ?? 30 : this.pageSize;
    const posturl = environment.tlaccladgerreportList + `?pageNumber=${pageNoToSend}&pageSize=${pageSizeToSend}`;
    console.log('pageNoChanged : ',this.pageNoChanged);
    console.log('url link : ',posturl);
    this.commonService.postData(posturl, this.reportForm.value).subscribe(
      (res: any) => {
        console.log('acc ledger data :',res);

        this.reportList =res.Data;
        this.totalRecords = res.TotalRecords;
        this.pageSize = res.PageSize;
        this.pageNo = res.CurrentPageNumber;
        this.grandTotal =res.GrandTotal;
        console.log('acc ledger list :',this.reportList);
        this.totalDebit = 0;
        this.totalCredit = 0;
        this.reportList.forEach((item, index) => {
          this.totalDebit += item.DebitAmount;
          this.totalCredit += item.CreditAmount;
        });
        this.pageNoChanged = false;
        this.searchValueChanged = false;
        //this.GetTotalReport();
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

    this.commonService.fileDownloadPost(environment.tlaccledgerRptExcelExport, this.reportForm.value).subscribe((event:any) => {
      console.log('excel report data : ',event)
      if (event != undefined && event.type === HttpEventType.UploadProgress) {
        alert("download in progress");
      }
      else if (event != undefined && event.type === HttpEventType.Response) {
        if (event.body.type !== 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet') {
          this.notifyService.showWarning('We could not find any data to build Excel File', 'No Data Found!!')
        }
        else { this.downloadFile(event); }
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
    // this.GetTotalReport();
  }

  GetTotalReport() {
    this.commonService.postData(environment.tlaccladgerTotalList ,this.reportForm.value).subscribe(
      (res: any) => {
        this.grandTotal = res;
       console.log('grand total res :acc ledger',res);       
      },
      error => {
        // this.notifyService.showError("Data Not Found.", "Please Try again!");
      }
    );
  }
}
