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
  selector: 'app-unticketed-pnr',
  templateUrl: './unticketed-pnr.component.html',
  styleUrls: ['./unticketed-pnr.component.scss']
})
export class UnticketedPnrComponent implements OnInit {
  @HostListener('document:keydown.enter')
  onDocumentKeydownEnter() {
    this.getReport();
  }
  client: ClientSettings = new ClientSettings();
  clientInfo: any;

  public reportForm: FormGroup;
  public reportList = [];
  public isCollapsed = false;
  public fromDate = '';
  public toDate = '';
  agentId = null;
  pageNo = 1;
  pageSize = 30;
  totalRecords: number;
  agentList = [];
  searchValueChanged = false;
  pageNoChanged = false;
  pageSizeList = [];
  exportTypeList = [];

  constructor(private modalService: NgbModal,
    private datePipe: DatePipe,
    private formBuilder: FormBuilder,
    private router: Router,
    private route: ActivatedRoute,
    private commonSevice: CommonService,
    private dateValidation: DataValidationService,
    private notifyService: NotificationService) {
    this.createForm();
    this.clientInfo = this.client.getClientInfo();
  }

  createForm() {
    this.reportForm = this.formBuilder.group({
      fromDate: [''],
      toDate: [''],
      uniqueTransID: [''],
      pnr: [''],
      agentId: [null],
      pageSize: [30],
      pageNo: [1]
    });
  }

  ngOnInit(): void {
    this.SetDate(0);
    this.getAgentList();
    this.pageSizeList = this.commonSevice.GetItemPerPage();
    this.exportTypeList = this.commonSevice.GetExportType();
    // this.reportForm.controls.fromDate.setValue(this.toDate);
    // this.reportForm.controls.toDate.setValue(this.toDate);
    this.getReport();
    this.reportForm.valueChanges.subscribe(() => {
      this.searchValueChanged = true;
    });
    this.onResize(null);
  }

  getReport() {
    const fromDate = this.reportForm.get('fromDate').value
    const toDate =  this.reportForm.get('toDate').value
    const agentId = this.reportForm.get('agentId').value
    const pnr = this.reportForm.get('pnr').value
    const bookingId = this.reportForm.get('uniqueTransID').value

    const dateDiff = this.dateValidation.DateDifference(fromDate, toDate)

    if (
      !agentId && !pnr && !bookingId && !dateDiff
    ) {
      this.dateValidation.InvalidDateError();
      return false;
    }
    
    this.fromDate = fromDate;
    this.toDate = toDate;
    this.agentId = agentId;

    const pageNoToSend = this.searchValueChanged && !this.pageNoChanged ? 1 : this.reportForm.get('pageNo').value ?? 1;
    const pageSizeToSend = this.searchValueChanged ? this.reportForm.get('pageSize').value ?? 30 : this.pageSize;
    this.reportForm.patchValue({
      pageNo: pageNoToSend
    });
    console.log(this.reportForm.value);
    this.commonSevice.postData(environment.unticketedPnrSummery + `?pageNumber=${pageNoToSend}&pageSize=${pageSizeToSend}`,
      this.reportForm.value).subscribe(
        (res: any) => {
          console.log(res);
          this.reportList = res.unticketedPNR.data;
          this.totalRecords = res.unticketedPNR.totalRecords;
          this.pageSize = res.unticketedPNR.pageSize;
          this.pageNo = res.unticketedPNR.currentPageNumber;
          console.log(this.totalRecords);
          console.log(this.reportList);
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
    this.reportForm.controls['pageSize'].setValue(30);
    // this.getReport();
  }

  showDetails(data) {
    console.log(data);
    const obj: any = {
      airlineId: data.platingCarrier,
      fromDate: this.reportForm.get('fromDate').value,
      toDate: this.reportForm.get('toDate').value,
    };
    console.log(obj);
    localStorage.setItem('rowData', JSON.stringify(obj));
    this.router.navigate(['/reports/airline-sals/details']);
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

  getAgentList() {
    this.commonSevice.getData(environment.agentinfoDrpodownList).subscribe(
      (res: any) => {
        this.agentList = res;
        console.log(this.agentList);
      },
    );
  }
  exportSearch(event) {
    if (event === undefined) { return false };
    console.log('Event value ', event);
    this.fileDownloadExcel(event);
  }
  fileDownloadExcel = (fileName) => {
    const obj = {
      agentId: this.reportForm.controls.agentId.value ?? 0,
      fromDate: this.reportForm.controls.fromDate.value,
      toDate: this.reportForm.controls.toDate.value,
      pnr: this.reportForm.controls.pnr.value,
      bookingId: this.reportForm.controls.uniqueTransID.value,
    };
    this.commonSevice.fileDownload(environment.unticketedPnrExcelExport + `?type=${fileName}&agentId=${obj.agentId}&fromDate=${obj.fromDate}&toDate=${obj.toDate}&pnr=${obj.pnr}&bookingId=${obj.bookingId}`).subscribe((event:any) => {
      console.log(event);
      if (event !== undefined && event.type === HttpEventType.UploadProgress) {
        console.log('download in progress');
      } else if (event !== undefined && event.type === HttpEventType.Response) {
        if (event.body.type === 'application/json') {
          //this.spinner.hide();
          this.notifyService.showWarning('We could not find any data to build File', 'No Data Found!!')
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
    a.download = 'Unticketed PNR Report ' + this.datePipe.transform(new Date(), 'yyyy-MM-dd hh:mm');
    a.href = URL.createObjectURL(downloadedFile);
    a.target = '_blank';
    a.click();
    document.body.removeChild(a);
  }

  getAgentName() {
    return this.agentList.find(x => x.id === this.agentId)?.name;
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
    this.getReport();
  }
}
