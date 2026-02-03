import { DatePipe } from '@angular/common';
import { Component, HostListener, OnDestroy, OnInit, TemplateRef } from '@angular/core';
import { FormBuilder, FormGroup } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { NgbCalendar, NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { CommonService } from 'src/app/shared/service/common.service';
import { NotificationService } from 'src/app/shared/service/notification.service';
import { environment } from 'src/environments/environment';
import { ClientSettings } from 'src/settings/clientSettings';
import { StatusChangeComponent } from "../../modals/status-change/status-change.component";
import { ConfirmationService } from 'src/app/shared/service/confirmation.service';
import { from, Subscription } from "rxjs";
import { HttpEventType, HttpResponse } from '@angular/common/http';
import { DataValidationService } from 'src/app/shared/service/data-validation.service';
import { BookingFormComponent } from '../booking-form/booking-form.component';

@Component({
  selector: 'app-booking-list',
  templateUrl: './booking-list.component.html',
  styleUrls: ['./booking-list.component.scss']
})
export class BookingListComponent implements OnInit {

  public searchForm: FormGroup;
  public clientInfo;
  public client: ClientSettings = new ClientSettings();
  public isCollapsed = false;
  public agentList = [];
  public bookingList = [];
  public exportTypeList = [];
  public statusList = [];
  public pageSize = 30;
  public pageNo = 1;
  public totalRecords = 0;

  public pageSizeList = [15, 30, 50];


  constructor(
    private modalService: NgbModal,
    private calendar: NgbCalendar,
    private datePipe: DatePipe,
    private formBuilder: FormBuilder,
    private router: Router,
    private dateValidation: DataValidationService,
    private route: ActivatedRoute,
    private confirmationService: ConfirmationService,
    public commonService: CommonService,
    private notifyService: NotificationService
  ) {
    this.clientInfo = this.client.getClientInfo();
    const currentDate = this.datePipe.transform(new Date(), 'yyyy-MM-dd');

    this.searchForm = this.formBuilder.group({
      agentCode: [null],
      fromDate: [null],
      toDate: [null],
      pnr: [null],
      bookingId: [null],
      status: [null],
      pageSize: [30],
      pageNumber: [1]
    });

    this.searchForm.controls.pageSize.valueChanges.subscribe(() => {
      this.searchForm.controls.pageNumber.setValue(1);
    })
  }

  ngOnInit(): void {
    this.getAgentList();
    this.getBookings();
    this.exportTypeList = this.commonService.GetExportType().filter(item => item.id != "CSV");
    this.statusList = this.getStatusList();
  }

  getBookings() {
    this.commonService.getDataUsingModel(environment.groupFareBookings, this.searchForm.value).subscribe(
      (res: any) => {
        if (res && res.data) {
          this.bookingList = res.data;

          this.totalRecords = res.totalRecords;
          this.pageNo = res.currentPageNumber;
          this.pageSize = res.pageSize;
        } else {
          this.bookingList = [];
        }
      });
  }

  getAgentList() {
    this.commonService.getData(environment.agentinfoDrpodownList).subscribe(
      (res: any) => {
        this.agentList = res;
      });
  }

  clearForm() {
    this.searchForm.reset();
    this.searchForm.controls.pageNumber.setValue(1);
    this.searchForm.controls.pageSize.setValue(30);

    this.search();
  }

  search() {
    this.getBookings();
  }

  setDate(day) {
    const tempFromDate = this.datePipe.transform(new Date().setDate(new Date().getDate() - Number(day)), 'yyyy-MM-dd');
    const tempToDate = this.datePipe.transform(new Date(), 'yyyy-MM-dd');
    if (tempFromDate !== this.searchForm.controls.fromDate.value || tempToDate !== this.searchForm.controls.toDate.value) {
      this.searchForm.patchValue({
        fromDate: this.datePipe.transform(new Date().setDate(new Date().getDate() - Number(day)), 'yyyy-MM-dd'),
        toDate: this.datePipe.transform(new Date(), 'yyyy-MM-dd')
      });
    }
    // this.searchForm.controls.pageNo.setValue(1);
    this.getBookings();
  }

  searchCollapse() {
    this.isCollapsed = !this.isCollapsed;
    this.onResize();
  }

  @HostListener('window:resize', ['$event'])
  onResize() {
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

  getBookingStatus(bookingStatusId) {
    switch (bookingStatusId) {
      case 0:
        return "Booked";
      case 1:
        return "Booking Cancelled";
      case 2:
        return "Ticket Confirmed";
      case 3:
        return "Booked (Partially Paid)";
      default:
        return "Unknown";
    }
  }

  getStatusList() {
    return [
      { id: 0, name: "Booked" },
      { id: 1, name: "Booking Cancelled" },
      { id: 2, name: "Ticket Confirmed" },
      { id: 3, name: "Booked (Partially Paid)" }
    ];
  }

  openBookingForm(data) {
    const modalRef = this.modalService.open(BookingFormComponent, {
      size: 'xl',
      ariaLabelledBy: 'modal-basic-title',
      backdrop: 'static',
    });
    modalRef.componentInstance.booking = data;

    modalRef.componentInstance.closeEvent.subscribe(() => {
      this.getBookings();
    });
  }

  addDays(date, days) {
  var result = new Date(date);
  result.setDate(result.getDate() + days);
  return result;
}

 extractDate(inputDate) {
    const datePart = new Date(inputDate).toDateString();
    return new Date(datePart);
}

  exportSearch(event) {
    if (event === undefined) {
      return false
    } 
    this.fileDownloadExcel(event);
  } 

  fileDownloadExcel = (fileName) => {
    const obj={
      agentCode :this.searchForm.controls.agentCode.value ?? "", 
      bookingId: this.searchForm.controls.bookingId.value ?? "",
      pnr :this.searchForm.controls.pnr.value ?? "",
      fromDate: this.searchForm.controls.fromDate.value ?? "",
      toDate: this.searchForm.controls.toDate.value ?? "", 
      pageNumber: this.searchForm.controls.pageNumber.value ?? 1,
      pageSize: this.searchForm.controls.pageSize.value ?? 30,
    } 

    let url = environment.groupFareBookingExcel + `?type=${fileName}&agentCode=${obj.agentCode}&bookingId=${obj.bookingId}&pnr=${obj.pnr}&bookingId=${obj.bookingId}&fromDate=${obj.fromDate}&toDate=${obj.toDate}&pageNumber=${obj.pageNumber}&pageSize=${obj.pageSize}`;

    this.commonService.nativeDownload(url);
  }

  pageChangeEvent(pageNo: number) {
    this.searchForm.controls.pageNumber.setValue(pageNo);
    this.getBookings();
  }
}
