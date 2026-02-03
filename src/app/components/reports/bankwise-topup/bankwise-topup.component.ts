import { DatePipe } from '@angular/common';
import { HttpEventType, HttpResponse } from '@angular/common/http';
import { Component, HostListener, OnInit } from '@angular/core';
import { FormBuilder, FormGroup } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { CommonService } from 'src/app/shared/service/common.service';
import { NotificationService } from 'src/app/shared/service/notification.service';
import { environment } from 'src/environments/environment';
import { DataValidationService } from 'src/app/shared/service/data-validation.service';

@Component({
  selector: 'app-bankwise-topup',
  templateUrl: './bankwise-topup.component.html',
  styleUrls: ['./bankwise-topup.component.scss']
})
export class BankwiseTopupComponent implements OnInit {
  @HostListener('document:keydown.enter')
  onDocumentKeydownEnter() {
    this.BoundMethods();
  }
  public reportForm: FormGroup;
  public reportList = [];
  public totalDebit = 0;
  public totalCredit = 0;
  public isCollapsed = false;
  public fromDate = '';
  public toDate = '';
  pageNo: number = 1;
  pageSize = 30;
  totalRecords: number;
  totalOpeningBalance: number = 0;
  totalTransaction: number = 0;
  totalClosingBalance: number = 0;
  pageSizeList = [];
  searchValueChanged = false;
  pageNoChanged = false;
  currentdate = new Date();
  bankWiseTopupTotal;
  exportTypeList = [];


  constructor(private modalService: NgbModal, private datePipe: DatePipe,
    private formBuilder: FormBuilder, private router: Router, private route: ActivatedRoute,
    private dateValidation: DataValidationService,
    private commonService: CommonService, private notifyService: NotificationService) {
    this.createForm();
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
    this.exportTypeList = this.commonService.GetExportType();

  }
  getReport() {
    console.log(this.reportForm.value);
    this.fromDate = this.reportForm.get('fromDate').value;
    this.toDate = this.reportForm.get('toDate').value;
    const pageNoToSend = this.searchValueChanged && !this.pageNoChanged ? 1 : this.reportForm.get('pageNo').value ?? 1;
    const pageSizeToSend = this.searchValueChanged ? this.reportForm.get('pageSize').value ?? 30 : this.pageSize;

    const dateDiff = this.dateValidation.DateDifference(this.fromDate, this.toDate)

    if(!dateDiff){
      this.dateValidation.InvalidDateError();
      return false;
    }

    this.reportForm.patchValue({
      pageNo: pageNoToSend
    });
    this.commonService.postData(environment.bankWiseTopup + `?pageNumber=${pageNoToSend}&pageSize=${pageSizeToSend}`,
      this.reportForm.value).subscribe(
        (res: any) => {
          this.reportList = res.bankWisetopupSummery.data;
          this.bankWiseTopupTotal = res.bankWisetopupSummery.grandTotal;
          this.totalRecords = res.bankWisetopupSummery.totalRecords;
          this.pageSize = res.bankWisetopupSummery.pageSize;
          this.pageNo = res.bankWisetopupSummery.currentPageNumber;
          this.totalOpeningBalance = 0;
          this.totalTransaction = 0;
          this.totalClosingBalance = 0;
          this.reportList.forEach(item => {
            this.totalOpeningBalance += item.openingBalance;
            this.totalTransaction += item.topupAmount;
            this.totalClosingBalance += item.closingBalance;
          })
          console.log(res);
        },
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
  clearForm() {
    this.reportForm.reset();
    this.reportForm.controls.pageSize.setValue(30);
  }
  customEvent(flag, data) {
    console.log(flag)
    switch (flag) {
      case 'historyEvent':
        {
          let fromDate = this.reportForm.controls.fromDate.value;
          let toDate = this.reportForm.controls.toDate.value;
          this.router.navigate(['/reports/bankwise-topup-details/' + data.fromOfPaymentTypeId + ',' + data.depositedInAccountId + ',' + fromDate + ',' + toDate]);
        }
        break;
    }
  }

  fileDownloadExcel = (fileName) => {
    var obj = {
      fromDate: this.reportForm.controls.fromDate.value,
      toDate: this.reportForm.controls.toDate.value,
    }
    console.log(obj)
    this.commonService.fileDownload(environment.bankWiseTopUPExcelExport + `?type=${fileName}&fromDate=${obj.fromDate}&toDate=${obj.toDate}`).subscribe((event:any) => {
      console.log(event)
      if (event != undefined && event.type === HttpEventType.UploadProgress) {
        console.log("download in progress");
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
    a.download = 'Bank wise Topup Report ' + this.datePipe.transform(new Date, 'yyyy-MM-dd hh:mm');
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
    this.BoundMethods();
  }

  // GetTotalReport() {
  //   this.commonService.postData(environment.bankWiseTopupTotal, this.reportForm.value).subscribe(
  //     (res: any) => {
  //       console.log('adminLedgerDetailsTotal: ', res)
  //       this.bankWiseTopupTotal = res.data;
  //     },
  //   );
  // }

  BoundMethods() {
    this.getReport();
    // this.GetTotalReport();
  }
}
