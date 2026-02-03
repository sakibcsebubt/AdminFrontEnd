import { DatePipe } from '@angular/common';
import { Component, HostListener, OnInit } from '@angular/core';
import { FormBuilder, FormGroup } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import {
  NgbCalendar,
  NgbDateStruct,
  NgbModal,
} from '@ng-bootstrap/ng-bootstrap';
import { CommonService } from 'src/app/shared/service/common.service';
import { NotificationService } from 'src/app/shared/service/notification.service';
import { environment } from 'src/environments/environment';
import { ClientSettings } from '../../../../settings/clientSettings';
import { HttpResponse } from '@angular/common/http';
import { Subscription } from 'rxjs';

@Component({
  selector: 'app-duplicate-passengers',
  templateUrl: './duplicate-passengers.component.html',
  styleUrls: ['./duplicate-passengers.component.scss'],
})
export class DuplicatePassengersComponent implements OnInit {
  paramsSubscription: Subscription;

  @HostListener('document:keydown.enter')
  onDocumentKeydownEnter() {
    this.search();
  }

  client: ClientSettings = new ClientSettings();
  public reportForm: FormGroup;
  public reportList = [];
  pageNo = 1;
  pageSize = 30;
  totalRecords: number;
  isPageLoading = false;
  isCollapsed = false;
  public closeResult: string;
  public toDate = '';
  clientInfo: any;
  public now = new Date();
  currentDate: NgbDateStruct = {
    year: this.now.getFullYear(),
    month: this.now.getMonth() + 1,
    day: this.now.getDate(),
  };
  pageSizeList = [];
  // searchValueChanged = false;
  pageNoChanged = false;
  exportTypeList = [];

  @HostListener('window:resize', ['$event'])
  onResize() {
    setTimeout(() => {
      const style = window.getComputedStyle(
        document.getElementById('main-page-body')
      );
      const searchElement = document.getElementById('search');
      const targetDiv = document.getElementById('auto-height');
      if (targetDiv) {
        targetDiv.style.maxHeight = searchElement
          ? `calc(100vh - ${style.marginTop} - ${searchElement.clientHeight}px - 80px)`
          : `calc(100vh - ${style.marginTop} - 80px`;
      }
    }, 0.5);
  }

  constructor(
    private calendar: NgbCalendar,
    private modalService: NgbModal,
    private datePipe: DatePipe,
    private formBuilder: FormBuilder,
    private router: Router,
    private route: ActivatedRoute,
    private commonService: CommonService,
    private notifyService: NotificationService
  ) {
    this.createForm();
  }

  createForm() {
    const currentDate = this.datePipe.transform(new Date(), 'yyyy-MM-dd');

    this.reportForm = this.formBuilder.group({
      flightNumber: [null],
      fromDate: [currentDate],
      toDate: [currentDate],
      pageSize: [30],
      pageNo: [1],
    });
  }

  ngOnInit(): void {
    this.pageSizeList = this.commonService.GetItemPerPage();
    this.setDate(0);
    this.onResize();
    this.isPageLoading = true;
    this.clientInfo = this.client.getClientInfo();
    this.exportTypeList = this.commonService.GetExportType();
    // console.log('client information :', this.clientInfo);
  }

  clearForm() {
    this.reportForm.reset();
    this.reportForm.controls.pageSize.setValue(30);
  }

  search() {
    this.isPageLoading = false;
    this.getReport();
  }

  getReport() {
    console.log(this.reportForm.value);
    this.reportList = [];
    this.totalRecords = 0;
    // const pageNoToSend =
    //   this.searchValueChanged && !this.pageNoChanged
    //     ? 1
    //     : this.reportForm.get('pageNo').value ?? 1;
    const pageNoToSend = this.reportForm.get('pageNo').value ?? 1;
    // const pageSizeToSend = this.searchValueChanged
    //   ? this.reportForm.get('pageSize').value ?? 30
    //   : this.pageSize;
    const pageSizeToSend = this.reportForm.get('pageSize').value;

    this.reportForm.patchValue({
      pageNo: pageNoToSend,
    });

    if(this.reportForm.controls.flightNumber.value) {
      this.reportForm.controls.flightNumber.setValue(this.reportForm.controls.flightNumber.value.trim());
    }

    this.commonService
      .postData(environment.duplicatePassengerList + `?isPageLoading=${false}&pageNumber=${pageNoToSend}&pageSize=${pageSizeToSend}`, this.reportForm.value)
      .subscribe((res: any) => {
        this.reportList = res.data.data;
        this.totalRecords = res.data.totalRecords;
        this.pageSize = res.data.pageSize;
        this.pageNo = res.data.currentPageNumber;
      });
    this.pageNoChanged = false;
    // this.searchValueChanged = false;
  }

  pageChangeEvent(pageNo: number) {
    this.reportForm.patchValue({
      pageNo,
    });
    this.pageNoChanged = true;
    this.getReport();
  }

  searchCollapse() {
    this.isCollapsed = !this.isCollapsed;
    this.onResize();
  }

  setDate(day) {
    const tempFromDate = this.datePipe.transform(
      new Date().setDate(new Date().getDate() - Number(day)),
      'yyyy-MM-dd'
    );
    const tempToDate = this.datePipe.transform(new Date(), 'yyyy-MM-dd');
    if (
      tempFromDate !== this.reportForm.controls.fromDate.value ||
      tempToDate !== this.reportForm.controls.toDate.value
    ) {
      this.reportForm.patchValue({
        fromDate: this.datePipe.transform(
          new Date().setDate(new Date().getDate() - Number(day)),
          'yyyy-MM-dd'
        ),
        toDate: this.datePipe.transform(new Date(), 'yyyy-MM-dd'),
      });
    }
    this.reportForm.controls.pageNo.setValue(1);
    this.getReport();
  }

  exportSearch(event) {
    if (event === undefined) {
      return false;
    }
    console.log('Event value ', event);
    this.fileDownloadExcel(event);
  }

  fileDownloadExcel = (fileType) => {
    const obj = {
        flightNumber: this.reportForm.controls.flightNumber.value,
        fromDate: this.reportForm.controls.fromDate?.value,
        toDate: this.reportForm.controls.toDate?.value
    };

    let url = environment.duplicatePassengerListExcel + `?isPageLoading=${false}`;

    if(obj.flightNumber) {
      url += `&flightNumber=${obj.flightNumber}`
    }

    if(obj.fromDate) {
      url += `&fromDate=${obj.fromDate}`
    }

    if(obj.toDate) {
      url += `&toDate=${obj.toDate}`
    }

    if(fileType) {
      url += `&type=${fileType}`
    }

    this.commonService.nativeDownload(url);
  };

  // private downloadFile = (data: HttpResponse<Blob>) => {
  //   const downloadedFile = new Blob([data.body], { type: data.body.type });
  //   const a = document.createElement('a');
  //   a.setAttribute('style', 'display:none;');
  //   document.body.appendChild(a);
  //   a.download =
  //     'Ticketing Report ' +
  //     this.datePipe.transform(new Date(), 'yyyy-MM-dd hh-mm');

  //   a.href = URL.createObjectURL(downloadedFile);
  //   a.target = '_blank';
  //   a.click();
  //   document.body.removeChild(a);
  // };
}
