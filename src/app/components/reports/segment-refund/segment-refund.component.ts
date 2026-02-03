import { DatePipe } from '@angular/common';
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
  selector: 'app-segment-refund-list',
  templateUrl: 'segment-refund.component..html',
  styleUrls: ['segment-refund.component.scss']
})
export class SegmentRefundComponent implements OnInit {
  @HostListener('document:keydown.enter')
  onDocumentKeydownEnter() {
    this.search();
  }
  gTotalInfo: any;
  exportTypeList = [];

  constructor(private modalService: NgbModal,
    private datePipe: DatePipe,
    private formBuilder: FormBuilder,
    private router: Router,
    private route: ActivatedRoute,
    private commonService: CommonService,
    private dateValidation: DataValidationService,
    private notifyService: NotificationService,
    private client: ClientSettings,
  ) {
    this.createForm();
    this.clientInfo = this.client.getClientInfo();
  }
  clientInfo: any;

  public reportForm: FormGroup;
  public agentList = [];
  public reportList = [];
  public fromDate = '';
  public toDate = '';
  oldFromDate = '';
  oldToDate = '';
  oldAgentId = null;
  pageSizeList = [];
  pageNo = 1;
  pageSize = 30;
  totalRecords: number;
  isCollapsed = false;
  searchValueChanged = false;
  pageNoChanged = false;
  public totalCancellationCharge = 0;
  public totalAdminFee = 0;
  public totalRefundAmount = 0;
  public refundReportTotal;
  grandTotalApiCallFlag = true;

  createForm() {
    this.reportForm = this.formBuilder.group({
      agentId: [null],
      fromDate: [''],
      toDate: [''],
      pageSize: [30],
      pageNo: [1],
      fileType: [null]
    });
  }

  ngOnInit(): void {
    this.SetDate(0);
    this.exportTypeList = this.commonService.GetExportType();
    this.pageSizeList = this.commonService.GetItemPerPage();
    this.reportForm.valueChanges.subscribe(() => {
      this.searchValueChanged = true;
    });
    this.getAgentList();
    this.getReports();
    this.boundMethods();
    this.onResize();
    for (const controlElement in this.reportForm.controls) {
      if (controlElement === 'pageSize' || controlElement === 'pageNo') {
        continue;
      }
      this.reportForm.controls[controlElement].valueChanges.subscribe(() => {
        this.grandTotalApiCallFlag = true;
      });
    }
  }

  getAgentList() {
    this.commonService.getData(environment.agentinfoDrpodownList).subscribe(
      (res: any) => {
        this.agentList = res;
      });
  }

  clearForm() {
    this.reportForm.controls.agentId.setValue(null);
    this.reportForm.controls.fromDate.setValue(null);
    this.reportForm.controls.toDate.setValue(null);
    this.reportForm.controls.pageSize.setValue(30);
    this.reportForm.controls.pageNo.setValue(1);
  }

  getReports() {
    const fromDate = this.reportForm.get('fromDate').value
    const toDate =  this.reportForm.get('toDate').value
    const agentId = this.reportForm.get('agentId').value

    const dateDiff = this.dateValidation.DateDifference(fromDate, toDate)

    if(agentId == null && !dateDiff){
      this.dateValidation.InvalidDateError();
      return false;
    }

    const pageNoToSend = this.searchValueChanged && !this.pageNoChanged ? 1 : this.reportForm.get('pageNo').value ?? 1;
    const pageSizeToSend = this.searchValueChanged ? this.reportForm.get('pageSize').value ?? 30 : this.pageSize;
    this.reportForm.patchValue({
      pageNo: pageNoToSend,
      pageSize: pageSizeToSend
    });
    this.oldFromDate = fromDate;
    this.oldToDate = toDate;
    this.oldAgentId = agentId;

    this.commonService.postData(environment.segmentRefundReport, this.reportForm.value)
      .subscribe(
        (res: any) => {
          this.reportList = res.data.data;
          this.totalRecords = res.data.totalRecords;
          this.gTotalInfo = res.data.grandTotal;
          this.pageSize = res.data.pageSize;
          this.pageNo = res.data.currentPageNumber;
          this.totalCancellationCharge = 0;
          this.totalAdminFee = 0;
          this.totalRefundAmount = 0;

          this.reportList.forEach(item => {
            this.totalCancellationCharge += item.cancellationCharge;
            this.totalAdminFee += item.adminFee;
            this.totalRefundAmount += item.refundAmount;
          });
        }
      );
    this.pageNoChanged = false;
    this.searchValueChanged = false;
  }

  search() {
    this.getReports();
    this.boundMethods();
  }

  pageChangeEvent(pageNo: number) {
    this.reportForm.patchValue({
      pageNo
    });
    this.pageNoChanged = true;
    this.getReports();
    this.boundMethods();
  }

  boundMethods() {
    this.reportForm.controls.pageNo.setValue(1);
    if (this.grandTotalApiCallFlag) {
      this.grandTotalApiCallFlag = false;
    }
  }

  fileDownloadExcel = (fileType) => {
    const obj = {
      agentId: this.reportForm.controls.agentId.value ?? 0,
      fromDate: this.reportForm.controls.fromDate.value,
      toDate: this.reportForm.controls.toDate.value,
    };
    this.commonService.nativeDownload(environment.segmentRefundReportExcel
      + `?type=${fileType}&agentId=${obj.agentId}&fromDate=${obj.fromDate}&toDate=${obj.toDate}`)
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

  searchCollapse() {
    this.isCollapsed = !this.isCollapsed;
    this.onResize();
  }

  getAgentName() {
    return this.agentList.find(x => x.id === this.oldAgentId)?.name;
  }

  SetDate(day) {
    this.reportForm.patchValue({
      fromDate: this.datePipe.transform(new Date().setDate(new Date().getDate() - Number(day)), 'yyyy-MM-dd'),
      toDate: this.datePipe.transform(new Date(), 'yyyy-MM-dd')
    });
    this.getReports();
    this.boundMethods();
  }
  exportSearch(event) {
    if (event === undefined) { return false; }
    console.log('Event value ', event);
    this.fileDownloadExcel(event);
  }

  OpenTicket(data) {
    window.open('/reports/ticketdetails/' + data.bookingId + '/' + 'Confirmed', '_blank');
  }
}
