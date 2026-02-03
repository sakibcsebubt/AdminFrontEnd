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
  selector: 'app-bankwise-topup-details',
  templateUrl: './bankwise-topup-details.component.html',
  styleUrls: ['./bankwise-topup-details.component.scss']
})
export class BankwiseTopupDetailsComponent implements OnInit {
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
  bankId = ''
  fromOfPaymentType = 0;
  depositedInAccountId = 0;
  totalOpeningBalence = 0;
  totalDuringBalance = 0;
  totalClosingBalance = 0;
  pageSizeList = [];
  searchValueChanged = false;
  pageNoChanged = false;
  bankWiseTopupDetailsTotal;
  exportTypeList = [];


  constructor(private modalService: NgbModal, private datePipe: DatePipe,
    private formBuilder: FormBuilder, private dateValidation: DataValidationService, private router: Router, private route: ActivatedRoute,
    private commonService: CommonService, private notifyService: NotificationService) {
    this.createForm();
  }
  createForm() {
    this.reportForm = this.formBuilder.group({
      Id: [0],
      fromDate: [''],
      toDate: [''],
      fromOfPaymentTypeId: [0],
      depositedInAccountId: [0],
      pageSize: [30],
      pageNo: [1]
    })
  }

  ngOnInit(): void {
    let routeData = this.route.snapshot.paramMap.get('data');
    let splitData = routeData.split(',');
    this.fromOfPaymentType = Number(splitData[0]);
    this.depositedInAccountId = Number(splitData[1]);
    this.fromDate = splitData[2];
    this.toDate = splitData[3];
    this.reportForm.controls.fromDate.setValue(this.fromDate);
    this.reportForm.controls.toDate.setValue(this.toDate);
    this.reportForm.controls.fromOfPaymentTypeId.setValue(this.fromOfPaymentType);
    this.reportForm.controls.depositedInAccountId.setValue(this.depositedInAccountId);
    this.pageSizeList = this.commonService.GetItemPerPage();
    console.log(splitData)
    this.BoundMethods();
    this.reportForm.valueChanges.subscribe(() => {
      this.searchValueChanged = true;
    });
    this.onResize(null);
    this.exportTypeList = this.commonService.GetExportType();
  }
  getReport() {
    console.log('this.reportForm.value', this.reportForm.value);
    this.fromDate = this.reportForm.get('fromDate').value;
    this.toDate = this.reportForm.get('toDate').value;

    const dateDiff = this.dateValidation.DateDifference(this.fromDate, this.toDate)

    if(!dateDiff){
      this.dateValidation.InvalidDateError();
      return false;
    }

    const pageNoToSend = this.searchValueChanged && !this.pageNoChanged ? 1 : this.reportForm.get('pageNo').value ?? 1;
    const pageSizeToSend = this.searchValueChanged ? this.reportForm.get('pageSize').value ?? 30 : this.pageSize;

    this.reportForm.patchValue({
      pageNo: pageNoToSend
    });
    this.commonService.postData(environment.bankWiseDetails + `?pageNumber=${pageNoToSend}&pageSize=${pageSizeToSend}`,
      this.reportForm.value).subscribe(
        (res: any) => {
          this.totalOpeningBalence = 0;
          this.totalDuringBalance = 0;
          this.totalClosingBalance = 0;
          this.pageSize = res.bankWisetopupDetails.pageSize;
          this.pageNo = res.bankWisetopupDetails.currentPageNumber;
          this.reportList = res.bankWisetopupDetails.data;
          this.bankWiseTopupDetailsTotal = res.bankWisetopupDetails.grandTotal;

          this.totalRecords = res.bankWisetopupDetails.totalRecords;
          this.reportList.forEach(item => {
            this.totalOpeningBalence += item.openingBalance;
            this.totalDuringBalance += item.topupAmount;
            this.totalClosingBalance += item.closingBalance;
          })
          console.log(this.reportList);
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
    this.reportForm.controls.fromOfPaymentTypeId.setValue(this.fromOfPaymentType);
    this.reportForm.controls.depositedInAccountId.setValue(this.depositedInAccountId);
    this.reportForm.controls.pageSize.setValue(30);
  }

  backToList() {
    this.router.navigate(['/reports/bankwise-topup']);
  }
  fileDownloadExcel = (fileName) => {
    var obj = {
      fromDate: this.reportForm.controls.fromDate.value,
      toDate: this.reportForm.controls.toDate.value,
    }
    console.log(obj)
    this.commonService.fileDownload(environment.bankWiseTopUDetailsPExcelExport + `?type=${fileName}&fromOfPaymentId=${this.fromOfPaymentType}&depositedinAccId=${this.depositedInAccountId}&fromDate=${obj.fromDate}&toDate=${obj.toDate}`).subscribe((event:any) => {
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
    a.href = URL.createObjectURL(downloadedFile);
    a.download = 'Bank wise Topup Report Details ' + this.datePipe.transform(new Date(), 'yyyy-MM-dd hh:mm');
    a.target = '_blank';
    a.click();
    document.body.removeChild(a);
  }

  SetDate(day) {
    this.reportForm.patchValue({
      fromDate: this.datePipe.transform(new Date().setDate(new Date().getDate() - Number(day)), 'yyyy-MM-dd'),
      toDate: this.datePipe.transform(new Date(), 'yyyy-MM-dd')
    });
    this.getReport();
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

  // GetTotalReport() {
  //   this.commonService.postData(environment.bankWiseDetailsTotal, this.reportForm.value).subscribe(
  //     (res: any) => {
  //       console.log('adminLedgerDetailsTotal: ', res)
  //       this.bankWiseTopupDetailsTotal = res.data;
  //     },
  //   );
  // }

  BoundMethods() {
    this.getReport();
    // this.GetTotalReport();
  }
}
