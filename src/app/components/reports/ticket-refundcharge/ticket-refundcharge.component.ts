import {DatePipe} from '@angular/common';
import {Component, HostListener, OnInit} from '@angular/core';
import {FormBuilder, FormGroup} from '@angular/forms';
import {ActivatedRoute, Router} from '@angular/router';
import {ModalDismissReasons, NgbCalendar, NgbModal} from '@ng-bootstrap/ng-bootstrap';
import {CommonService} from 'src/app/shared/service/common.service';
import {NotificationService} from 'src/app/shared/service/notification.service';
import {environment} from 'src/environments/environment';
import { DataValidationService } from 'src/app/shared/service/data-validation.service';

@Component({
  selector: 'app-ticket-refundcharge',
  templateUrl: './ticket-refundcharge.component.html',
  styleUrls: ['./ticket-refundcharge.component.scss']
})
export class TicketRefundchargeComponent implements OnInit {
  public reportForm: FormGroup;
  pageNo: number = 1;
  pageSize: number = 30;
  totalRecords: number;
  isPageLoading: boolean = true;
  isCollapsed: boolean = false;
  agentList = [];
  reportList = [];
  pageSizeList = [];
  searchValueChanged = false;
  pageNoChanged = false;

  constructor(private calendar: NgbCalendar, private dateValidation: DataValidationService, private modalService: NgbModal, private datePipe: DatePipe,
              private formBuilder: FormBuilder, private router: Router, private route: ActivatedRoute,
              private commonService: CommonService, private notifyService: NotificationService) {
    this.createForm();
  }

  ngOnInit(): void {
    this.setDate(0);
    this.pageSizeList = this.commonService.GetItemPerPage();
    this.getAgentList();
    this.reportForm.valueChanges.subscribe(() => {
      this.searchValueChanged = true;
    });
    this.onResize(null);
  }

  createForm() {
    this.reportForm = this.formBuilder.group({
      agentId: [null],
      refundStatus: ["Adjust"],
      fromDate: [''],
      toDate: [''],
      pnr: [''],
      uniqueTransId: [''],
      ticketNumber: [''],
      pageSize: [30],
      pageNo: [1]
    });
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

  search() {
    this.isPageLoading = false;
    this.getReport()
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
    this.commonService.postData(environment.refundChargedTicketList + `?isPageLoading=${false}&pageNumber=${pageNoToSend}&pageSize=${pageSizeToSend}`,
      this.reportForm.value).subscribe(
      (res: any) => {
        this.reportList = res.data;
        this.totalRecords = res.totalRecords;
        this.pageSize = res.pageSize;
        this.pageNo = res.currentPageNumber;
        console.log(this.reportList)
      },
      error => {
        // this.notifyService.showError("Data Not Found.", "Please Try again!");
      }
    );
    this.pageNoChanged = false;
    this.searchValueChanged = false;
  }

  clearForm() {
    this.reportForm.reset();
    this.reportForm.controls.pageSize.setValue(30);
  }

  customEvent(flag, data) {
    switch (flag) {
      case 2:
        window.open('/reports/ticketdetails/' + data.uniqueTransID+'/Confirmed', '_blank');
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
    var tempFromDate = this.datePipe.transform(new Date().setDate(new Date().getDate() - Number(day)), 'yyyy-MM-dd');
    var tempToDate = this.datePipe.transform(new Date(), 'yyyy-MM-dd');
    if (tempFromDate != this.reportForm.controls.fromDate.value || tempToDate !== this.reportForm.controls.toDate.value) {
      this.reportForm.patchValue({
        fromDate: this.datePipe.transform(new Date().setDate(new Date().getDate() - Number(day)), 'yyyy-MM-dd'),
        toDate: this.datePipe.transform(new Date(), 'yyyy-MM-dd')
      });
    }
    this.reportForm.controls.pageNo.setValue(1);
    this.search();
  }
  fileDownloadExcel = (filetype) => { 
 
    const obj={
      agentId :this.reportForm.controls.agentId?.value ?? null, 
      fromDate: this.reportForm.controls.fromDate?.value,
      pnr :this.reportForm.controls.pnr?.value,
      refundStatus:this.reportForm.controls.refundStatus?.value,
      toDate: this.reportForm.controls.toDate?.value, 
      uniqueTransId: this.reportForm.controls.uniqueTransId?.value
    } 

    let url = environment.TicketrefundCharge_ExcelExport + `?isPageLoading=${false}&type=${filetype}`;
    
    if (obj.agentId?.trim() !== '' && obj.agentId !== null && obj.agentId !== undefined) {
      url += `&agentId=${obj?.agentId}`;
    }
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
    console.log(url);
    this.commonService.nativeDownload(url);
  } 
}
