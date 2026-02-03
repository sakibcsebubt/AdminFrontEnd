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
  selector: 'app-flight-type-wise-ticket',
  templateUrl: './flight-type-wise-ticket.component.html',
  styleUrls: ['./flight-type-wise-ticket.component.scss']
})
export class FlightTypeWiseTicketComponent implements OnInit {
  @HostListener('document:keydown.enter')
  onDocumentKeydownEnter() {
    this.boundMethods();
  }
  public reportForm: FormGroup;
  public reportList = [];
  public isCollapsed = false;
  public fromDate = '';
  public toDate = '';
  pageNo = 1;
  pageSize = 30;
  totalRecords: number;
  searchValueChanged = false;
  pageNoChanged = false;
  pageSizeList = [];
  totalTickets = 0;
  totalBuyingPrice = 0;
  totalSellingPrice = 0;
  flightTypeWiseTicketSummeryTotal;
  grandTotalApiCallFlag = true;
  exportTypeList = [];

  constructor(private modalService: NgbModal,
    private datePipe: DatePipe,
    private formBuilder: FormBuilder,
    private router: Router,
    private route: ActivatedRoute,
    private dateValidation: DataValidationService,
    private commonService: CommonService,
    private notifyService: NotificationService) {
    this.createForm();
  }

  createForm() {
    this.reportForm = this.formBuilder.group({
      fromDate: [''],
      toDate: [''],
      pageSize: [30],
      pageNo: [1]
    });
  }

  ngOnInit(): void {
    this.setDate(0);
    this.pageSizeList = this.commonService.GetItemPerPage();
    this.exportTypeList = this.commonService.GetExportType();
    // this.getReport();
    this.reportForm.valueChanges.subscribe(() => {
      this.searchValueChanged = true;
    });
    this.onResize(null);

    for (const controlElement in this.reportForm.controls) {
      if (controlElement === 'pageSize' || controlElement === 'pageNo') {
        continue;
      }
      this.reportForm.controls[controlElement].valueChanges.subscribe(() => {
        this.grandTotalApiCallFlag = true;
      });
    }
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
    const pageNoToSend = this.searchValueChanged && !this.pageNoChanged ? 1 : this.reportForm.get('pageNo').value ?? 1;
    const pageSizeToSend = this.searchValueChanged ? this.reportForm.get('pageSize').value ?? 30 : this.pageSize;
    this.reportForm.patchValue({
      pageNo: pageNoToSend
    });
    console.log(this.reportForm.value);
    this.commonService.postData(environment.flightTypeWiseTicketSummery + `?pageNumber=${pageNoToSend}&pageSize=${pageSizeToSend}`,
      this.reportForm.value).subscribe(
        (res: any) => {
          console.log(res);
          this.totalTickets = 0;
          this.totalBuyingPrice = 0;
          this.totalSellingPrice = 0;
          this.reportList = res.data.data;
          this.flightTypeWiseTicketSummeryTotal = res.data.grandTotal;
          console.log('reportList', this.reportList);
          this.totalRecords = res.data.totalRecords;
          this.reportList.forEach((item, index) => {
            this.totalTickets += item.ticketCount;
            this.totalBuyingPrice += item.totalBuyingPrice;
            this.totalSellingPrice += item.totalSellingPrice;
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

  clearForm() {
    this.reportForm.reset();
    this.reportForm.controls.pageSize.setValue(30);
  }

  showDetails(data) {
    console.log(data);
    const obj: any = {
      // zoneId: data.zoneId,
      flightType: data.flightType,
      fromDate: this.reportForm.get('fromDate').value,
      toDate: this.reportForm.get('toDate').value,
    };
    console.log(obj);
    localStorage.setItem('rowData', JSON.stringify(obj));
    this.router.navigate(['/reports/flight-type-wise-ticket/details']);
  }

  monthlySearch(data) {
    const toDate = new Date();
    const fromDate = new Date();
    fromDate.setMonth(fromDate.getMonth() - Number(data));
    this.reportForm.patchValue({
      toDate: this.datePipe.transform(toDate, 'yyyy-MM-dd'),
      fromDate: this.datePipe.transform(fromDate, 'yyyy-MM-dd')
    });
    this.getReport();
  }
  exportSearch(event) {
    if (event === undefined) { return false };
    console.log('Event value ', event);
    this.fileDownloadExcel(event);
  }
  fileDownloadExcel = (fileName) => {
    this.fromDate = this.reportForm.controls.fromDate.value;
    this.toDate = this.reportForm.controls.toDate.value;

    this.commonService.fileDownload(environment.flightTypeWiseTicketSummeryExcel + `?type=${fileName}&fromDate=${this.fromDate}&toDate=${this.toDate}`).subscribe((event:any) => {
      console.log(event);
      if (event !== undefined && event.type === HttpEventType.UploadProgress) {
        console.log('download in progress');
      } else if (event !== undefined && event.type === HttpEventType.Response) {
        if (event.body.type === 'application/json') {
          this.notifyService.showWarning('We could not find any data to build ' + fileName + '  File', 'No Data Found!!');
        } else {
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
    a.href = URL.createObjectURL(downloadedFile);
    a.download = 'Flight Typewise Ticket Report ' + this.datePipe.transform(new Date(), 'yyyy-MM-dd hh:mm');
    a.target = '_blank';
    a.click();
    document.body.removeChild(a);
  }

  searchCollapse() {
    this.isCollapsed = !this.isCollapsed;
    this.onResize(null);
  }

  setDate(day) {
    var tempFromDate = this.datePipe.transform(new Date().setDate(new Date().getDate() - Number(day)), 'yyyy-MM-dd');
    var tempToDate = this.datePipe.transform(new Date(), 'yyyy-MM-dd');
    if (tempFromDate != this.reportForm.controls.fromDate.value || tempToDate != this.reportForm.controls.toDate.value) {
      this.reportForm.patchValue({
        fromDate: this.datePipe.transform(new Date().setDate(new Date().getDate() - Number(day)), 'yyyy-MM-dd'),
        toDate: this.datePipe.transform(new Date(), 'yyyy-MM-dd')
      });
    }
    this.reportForm.controls.pageNo.setValue(1);
    this.boundMethods();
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

  // getTotalReport() {
  //   this.commonService.postData(environment.flightTypeWiseTicketSummeryTotal, this.reportForm.value).subscribe(
  //     (res: any) => {
  //       console.log('flightTypeWiseTicketSummeryTotal: ', res)
  //       this.flightTypeWiseTicketSummeryTotal = res.data;
  //     },
  //   );
  // }

  boundMethods() {
    this.getReport();
    // if (this.grandTotalApiCallFlag) {
    //   this.getTotalReport();
    //   this.grandTotalApiCallFlag = false;
    // }
  }
}
