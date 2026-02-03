import {DatePipe} from '@angular/common';
import { HttpEventType, HttpResponse } from '@angular/common/http';
import {Component, HostListener, OnInit} from '@angular/core';
import {FormBuilder, FormGroup} from '@angular/forms';
import {ActivatedRoute, Router} from '@angular/router';
import {ModalDismissReasons, NgbCalendar, NgbModal} from '@ng-bootstrap/ng-bootstrap';
import {CommonService} from 'src/app/shared/service/common.service';
import {NotificationService} from 'src/app/shared/service/notification.service';
import {environment} from 'src/environments/environment';
import {ClientSettings} from 'src/settings/clientSettings';
import { DataValidationService } from 'src/app/shared/service/data-validation.service';

@Component({
  selector: 'app-ticket-refundadjusted',
  templateUrl: './ticket-refundadjusted.component.html',
  styleUrls: ['./ticket-refundadjusted.component.scss']
})
export class TicketRefundadjustedComponent implements OnInit {
  client: ClientSettings = new ClientSettings();
  clientInfo: any;
  public reportForm: FormGroup;
  public userList = [];
  public agentList = [];
  public airportList = [];
  public airlineList = [];
  public reportList = [];
  public closeResult: string;
  public statusList = [];
  public modalForm: FormGroup;
  public cancellationServiceCharge = 0;
  public ticketingPrice = 0;
  public adjustmentDate = {year: 0, month: 0, day: 0};
  public currentBalance = 0;
  public creditNote;
  public toDate = '';
  pageNo = 1;
  public urlStatus:string='';
  pageSize = 30;
  totalRecords: number;
  isPageLoading = false;
  isCollapsed = false;
  pageSizeList = [];
  searchValueChanged = false;
  pageNoChanged = false;
  exportTypeList = [];

  constructor(private calendar: NgbCalendar, public dateValidation: DataValidationService, private modalService: NgbModal, private datePipe: DatePipe,
              private formBuilder: FormBuilder, private router: Router, private route: ActivatedRoute,
              private commonService: CommonService, private notifyService: NotificationService) {
    this.createForm();
    this.clientInfo = this.client.getClientInfo();
    this.urlStatus = this.route.snapshot.params.status;
  }

  createForm() {

    this.reportForm = this.formBuilder.group({
      agentId: [null],
      refundStatus: ['In Process'],
      fromDate: [''],
      toDate: [''],
      pnr: [''],
      uniqueTransId: [''],
      pageSize: [30],
      pageNo: [1]
    });
    this.modalForm = this.formBuilder.group({
      agentId: [null],
      pnr: [''],
      transactionId: [''],
      ticketNumbers: [''],
      cancellationCharge: [0],
      amount: [0],
      isInstantAdjustment: [true],
      adjustmentDate: [''],
      remarks: ['']
    });
  }

  ngOnInit(): void {
    this.setDate(0);
    this.pageSizeList = this.commonService.GetItemPerPage();
    this.statusList = [
      {id: 'In Process', name: 'In Process'}
    ];
    this.reportForm.controls.refundStatus.setValue('In Process');
    this.getAgentList();
    this.getReport();
    this.reportForm.valueChanges.subscribe(() => {
      this.searchValueChanged = true;
    });
    this.onResize(null);
    this.exportTypeList = this.commonService.GetExportType();
  }

  getCreditNote(uniqueTransID) {
    this.commonService.getData(environment.creditNoteByUniqueTransId + '/' + uniqueTransID).subscribe(
      (res: any) => {
        this.creditNote = res[0];
        console.log(this.creditNote);
        this.modalForm.controls.amount.setValue(this.creditNote.refundAmount);
        this.modalForm.controls.remarks.setValue(this.creditNote.remarks);
        this.modalForm.controls.cancellationCharge.setValue(this.creditNote.cancellationCharge);
        if (this.creditNote.adjustmentDate !== undefined) {

          const datePartsE = this.creditNote.adjustmentDate.split('-');
          console.log(this.creditNote.adjustmentDate);
          this.adjustmentDate.year = Number(datePartsE[0]);
          this.adjustmentDate.month = Number(datePartsE[1]);
          this.adjustmentDate.day = Number(datePartsE[2].split('T')[0]);
          this.modalForm.controls.adjustmentDate.setValue(this.adjustmentDate);
        }
      },
      error => {
        // this.notifyService.showError("Data Not Found.", "Please Try again!");
      }
    );
  }

  getUserList() {
    this.commonService.getData(environment.userList).subscribe(
      (res: any) => {
        this.userList = res;
        console.log(this.userList);
      },
      error => {
        // this.notifyService.showError("Data Not Found.", "Please Try again!");
      }
    );
  }

  getAgentList() {
    this.commonService.getData(environment.agentinfoDrpodownList).subscribe(
      (res: any) => {
        this.agentList = res;
      },
      error => {
        // this.notifyService.showError("Data Not Found.", "Please Try again!");
      }
    );
  }

  getServiceCharge() {
    this.commonService.getData(environment.serviceCharge).subscribe(
      (res: any) => {
        this.cancellationServiceCharge = res.cancellation;
      },
      error => {
        // this.notifyService.showError("Data Not Found.", "Please Try again!");
      }
    );
  }

  clearForm() {
    this.reportForm.reset();
    this.reportForm.controls.refundStatus.setValue('In Process');
    this.reportForm.controls.pageSize.setValue(30);
  }

  search() {
    this.isPageLoading = false;
    this.getReport();
  }

  getReport() {
    const fromDate = this.reportForm.get('fromDate').value;
    const toDate = this.reportForm.get('toDate').value;
    const agentId = this.reportForm.get('agentId').value;
    const bookingId = this.reportForm.get('uniqueTransId').value;
    const pnr = this.reportForm.get("pnr").value;

    const dateDiff = this.dateValidation.DateDifference(fromDate, toDate)

    if(!agentId && !bookingId && !pnr && !agentId && !dateDiff){
      this.dateValidation.InvalidDateError();
      return false;
    }

    const pageNoToSend = this.searchValueChanged && !this.pageNoChanged ? 1 : this.reportForm.get('pageNo').value ?? 1;
    const pageSizeToSend = this.searchValueChanged ? this.reportForm.get('pageSize').value ?? 30 : this.pageSize;
    this.reportForm.patchValue({
      pageNo: pageNoToSend
    });
    console.log(this.reportForm.value);
    this.commonService.postData(environment.refundAdjustedTicketList + `?isPageLoading=${false}&pageNumber=${pageNoToSend}&pageSize=${pageSizeToSend}`,
      this.reportForm.value).subscribe(
      (res: any) => {
        this.reportList = res.data;
        this.totalRecords = res.totalRecords;
        this.pageSize = res.pageSize;
        this.pageNo = res.currentPageNumber;
        console.log(this.reportList);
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
      case 2:
        window.open('/reports/ticketdetails-cancel/' + data.uniqueTransID + '/Cancelled', '_blank');
        break;
    }
  }

  openPT(content, data) {
    this.getCreditNote(data.uniqueTransID);
    this.modalForm.controls.transactionId.setValue(data.uniqueTransID);
    this.modalForm.controls.pnr.setValue(data.pnr);
    this.modalForm.controls.ticketNumbers.setValue(data.ticketNumbers);

    console.log(this.creditNote);

    this.ticketingPrice = data.ticketingPrice;

    console.log(data);
    const agent = this.agentList.find(f => f.name === '(' + data.agentCode + ') ' + data.agentName);
    this.modalForm.controls.agentId.setValue(agent.id);

    this.modalService.open(content, {size: 'xl', ariaLabelledBy: 'modal-basic-title'}).result.then((result) => {
      this.closeResult = `Closed with: ${result}`;
    }, (reason) => {
      this.closeResult = `Dismissed ${this.getDismissReason(reason)}`;
    });

  }

  private getDismissReason(reason: any): string {
    if (reason === ModalDismissReasons.ESC) {
      return 'by pressing ESC';
    } else if (reason === ModalDismissReasons.BACKDROP_CLICK) {
      return 'by clicking on a backdrop';
    } else {
      return `with: ${reason}`;
    }
  }

  onSubmit() {
    console.log(this.modalForm.value);
    const adjustmentDate = this.modalForm.controls.adjustmentDate.value;
    const sendObj = {
      agentId: this.modalForm.controls.agentId.value,
      uniqueTransID: this.modalForm.controls.transactionId.value,
      pnr: this.modalForm.controls.pnr.value,
      cancellationCharge: this.modalForm.controls.cancellationCharge.value,
      serviceCharge: this.cancellationServiceCharge,
      amount: this.modalForm.controls.amount.value,
      isInstantAdjustment: this.modalForm.controls.isInstantAdjustment.value,
      adjustmentDate: adjustmentDate.year + '/' + adjustmentDate.month + '/' + adjustmentDate.day,
      remarks: this.modalForm.controls.remarks.value
    };

    this.commonService.postData(environment.ticketRefundProcess, sendObj).subscribe(
      (res: any) => {
        if (res > 0) {
          this.notifyService.showSuccess('Data successfully updated..', 'Thanks!');
          this.getReport();
          this.modalForm.reset();
        } else {
          this.notifyService.showWarning('Data not updated..', 'Fail!');
        }
      },
      (error) => {
        console.log(error);
        this.notifyService.showWarning('Data not updated..', 'Fail!');
      }
    );


  }

  calculateAmount(e) {
    const amount = this.ticketingPrice - this.cancellationServiceCharge - e.target.value;
    this.modalForm.controls.amount.setValue(amount);
  }

  onAdjustmentDateChange(event) {
    console.log(event);
    const currentDate = this.calendar.getToday();
    if (event.day + '' + event.month + '' + event.year === currentDate.day + '' + currentDate.month + '' + currentDate.year) {
      this.modalForm.controls.isInstantAdjustment.setValue(true);
    } else {
      this.modalForm.controls.isInstantAdjustment.setValue(false);
    }
  }

  onIsInstantAdjustmentChange(event) {
    if (event.target.checked === true) {
      const currentDate = this.calendar.getToday();
      this.modalForm.controls.adjustmentDate.setValue(currentDate);
    } else {
      const currentDate = this.calendar.getToday();
      const nextDate = this.calendar.getNext(this.calendar.getToday(), 'd', 1);
      this.modalForm.controls.adjustmentDate.setValue(nextDate);
    }
  }

  pageChangeEvent(pageNo: number) {
    this.reportForm.patchValue({
      pageNo
    });
    this.pageNoChanged = true;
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

  setDate(day) {
    const tempFromDate = this.datePipe.transform(new Date().setDate(new Date().getDate() - Number(day)), 'yyyy-MM-dd');
    const tempToDate = this.datePipe.transform(new Date(), 'yyyy-MM-dd');
    if (tempFromDate !== this.reportForm.controls.fromDate.value || tempToDate !== this.reportForm.controls.toDate.value) {
      this.reportForm.patchValue({
        fromDate: this.datePipe.transform(new Date().setDate(new Date().getDate() - Number(day)), 'yyyy-MM-dd'),
        toDate: this.datePipe.transform(new Date(), 'yyyy-MM-dd')
      });
    }
    this.reportForm.controls.pageNo.setValue(1);
    this.search();
  }

  onClickRefundAdjustHistoryLog(data) {
    localStorage.setItem('refundLogHistory', JSON.stringify(data));
    window.open('/reports/refundslog-history/' + data.ticketId, '_blank');
  } 
  fileDownloadExcel = (filetype) => { 
    const obj={
      agentId :this.reportForm.controls.agentId?.value ?? 0, 
      fromDate: this.reportForm.controls.fromDate?.value,
      pageNo :this.searchValueChanged && !this.pageNoChanged ? 1 : this.reportForm.get('pageNo').value ?? 1,
      pageSize: this.searchValueChanged ? this.reportForm.get('pageSize').value ?? 30 : this.pageSize,
      pnr :this.reportForm.controls.pnr?.value,
      refundStatus:this.reportForm.controls.refundStatus?.value,
      toDate: this.reportForm.controls.toDate?.value, 
      uniqueTransId: this.reportForm.controls.uniqueTransId?.value
    } 
    let url = environment.refundAdjustedTicketList_ExcelExport + `?isPageLoading=${false}&type=${filetype}&agentId=${obj.agentId}`;
    if (obj.pnr?.trim() !== '' && obj.pnr !== null && obj.pnr !== undefined) {
      url += `&pnr=${obj?.pnr}`;
    }
    if (obj.uniqueTransId?.trim() !== '' && obj.uniqueTransId !== null && obj.uniqueTransId !== undefined) {
      url += `&uniqueTransId=${obj.uniqueTransId}`;
    }

    if (obj.fromDate?.trim() !== '' && obj.fromDate !== null && obj.fromDate !== undefined) {
      url += `&fromDate=${obj.fromDate}`;
    }
    if (obj.toDate?.trim() !== '' && obj.toDate !== null && obj.toDate !== undefined) {
      url += `&toDate=${obj.toDate}`;
    }
    this.commonService.nativeDownload(url);
  } 
}
