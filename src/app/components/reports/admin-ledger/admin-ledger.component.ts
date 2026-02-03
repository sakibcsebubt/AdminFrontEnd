import {DatePipe} from '@angular/common';
import {HttpEventType, HttpResponse} from '@angular/common/http';
import {Component, HostListener, OnInit} from '@angular/core';
import {FormBuilder, FormGroup} from '@angular/forms';
import {ActivatedRoute, Router} from '@angular/router';
import {NgbModal} from '@ng-bootstrap/ng-bootstrap';
import {CommonService} from 'src/app/shared/service/common.service';
import {NotificationService} from 'src/app/shared/service/notification.service';
import {environment} from 'src/environments/environment';
import { DataValidationService } from 'src/app/shared/service/data-validation.service';

@Component({
  selector: 'app-admin-ledger',
  templateUrl: './admin-ledger.component.html',
  styleUrls: ['./admin-ledger.component.scss']
})
export class AdminLedgerComponent implements OnInit {
  @HostListener('document:keydown.enter')
  onDocumentKeydownEnter() {
    this.search();
  }

  public reportForm: FormGroup;
  public reportList = [];
  public agentList = [];
  public openingBalance = 0;
  public debitAmount = 0;
  public creditAmount = 0;
  public totalBasePriceSelling = 0;
  public totalTaxSelling = 0;
  public totalPriceSelling = 0;
  public totalProfit = 0;
  public urlStatus = '';
  pageNo = 1;
  pageSize = 30;
  totalRecords: number;
  isCollapsed = false;
  public reportDetailsList = [];
  currentDate = this.datePipe.transform(new Date(), 'yyyy-MM-dd');
  closingAmount = 0;
  oldFromDate = '';
  oldToDate = '';
  searchValueChanged = false;
  pageNoChanged = false;
  pageSizeList = [];
  public adminLedgerSummaryTotal;
  agentId = null;
  exportTypeList = [];

  typeList = [{id: 1, name: 'Positive'}, {id: -1, name: 'Negative'}, {id: 0, name: 'All'}];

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

  constructor(private modalService: NgbModal,
              private datePipe: DatePipe,
              private formBuilder: FormBuilder,
              private router: Router,
              private route: ActivatedRoute,
              private commonService: CommonService,
              private notifyService: NotificationService,
              private dateValidation: DataValidationService,
              private commonSevice: CommonService) {
    this.createForm();
    this.urlStatus = this.route.snapshot.params.data;
    if (this.urlStatus === 'All') {
      this.getReports();
    } else if (this.urlStatus === 'Details') {
      this.BoundMethods();
    }
  }

  ngOnInit(): void {
    this.pageSizeList = this.commonSevice.GetItemPerPage();
    const searchValue = JSON.parse(localStorage.getItem('searchValue'));
    if (searchValue) {
      this.reportForm.patchValue({
        toDate: searchValue.toDate,
        fromDate: searchValue.fromDate
      });
      localStorage.removeItem('searchValue');
    } else {
      this.SetDate(0);
    }
    this.getAgentList();
    this.reportForm.valueChanges.subscribe(() => {
      this.searchValueChanged = true;
    });
    this.BoundMethods();
    this.onResize(null);
    this.exportTypeList = this.commonSevice.GetExportType();
  }

  loadRowClick(data) {
    this.reportList.forEach((item, index) => {
      if (data.uniqueTransID !== item.uniqueTransID) {
        item.isExpand = false;
      }
    });
    if (data.isExpand === false) {
      this.commonService.getData(environment.salesreportPaxwise + '/' + data.uniqueTransID).subscribe(
        (res: any) => {
          this.reportDetailsList = res.data;
          console.log(res.data);
        },
      );
    }
    return data.isExpand = !data.isExpand;
  }

  createForm() {
    this.reportForm = this.formBuilder.group({
      fromDate: [this.currentDate],
      toDate: [this.currentDate],
      pageSize: [30],
      pageNo: [1],
      agentId: [null],
      balanceType: [0],
    });
  }

  clearForm() {
    this.reportForm.reset();
    this.reportForm.controls.pageSize.setValue(30);
    this.reportForm.controls.balanceType.setValue(0);
  }

  showDetails(data) {
    const obj: any = {
      agentId: data.agentId,
      fromDate: this.reportForm.get('fromDate').value,
      toDate: this.reportForm.get('toDate').value,
    };
    console.log(obj);
    localStorage.setItem('rowData', JSON.stringify(obj));
    this.router.navigate(['/reports/admin-ledger/details']);
  }

  getAgentList() {
    this.commonService.getData(environment.agentinfoDrpodownList).subscribe(
      (res: any) => {
        this.agentList = res;
        console.log(this.agentList);
      },
    );
  }

  search() {
    this.BoundMethods();
  }

  getReports() {
    const fromDate = this.reportForm.get('fromDate').value;
    const toDate = this.reportForm.get('toDate').value;
    const agentId = this.reportForm.get('agentId').value;


    // const dateDiff = this.dateValidation.DateDifference(fromDate, toDate)

    // if(!agentId && !dateDiff){
    //   this.dateValidation.InvalidDateError();
    //   return false;
    // }

    this.oldFromDate = fromDate;
    this.oldToDate = toDate;
    this.agentId = agentId;

    const pageNoToSend = this.searchValueChanged && !this.pageNoChanged ? 1 : this.reportForm.get('pageNo').value ?? 1;
    const pageSizeToSend = this.searchValueChanged ? this.reportForm.get('pageSize').value ?? 30 : this.pageSize;
    this.reportForm.patchValue({
      pageNo: pageNoToSend
    });
    this.commonService.postData(environment.adminLedgerSummary + `?pageNumber=${pageNoToSend}&pageSize=${pageSizeToSend}`,
      this.reportForm.value).subscribe(
      (res: any) => {
        this.reportList = res.ledgerSummary.data;
        this.adminLedgerSummaryTotal = res.ledgerSummary.grandTotal;
        this.totalRecords = res.ledgerSummary.totalRecords;
        this.pageSize = res.ledgerSummary.pageSize;
        this.pageNo = res.ledgerSummary.currentPageNumber;

        this.openingBalance = 0;
        this.debitAmount = 0;
        this.creditAmount = 0;
        this.closingAmount = 0;
        if (this.reportList) {
          this.reportList.forEach((item, index) => {
            this.openingBalance += Number(item.openingBalance);
            this.debitAmount += Number(item.debitAmount);
            this.creditAmount += Number(item.creditAmount);
            this.closingAmount += Number(item.balanceAmount);
          });
        }
      },
    );
    this.pageNoChanged = false;
    this.searchValueChanged = false;
  }

  fileDownloadExcel = (fileName) => {
    this.commonService.fileDownloadPost(environment.adminLadgerSummeryExcelExport_v2 + `?type=${fileName}`,
      this.reportForm.value).subscribe((event:any) => {
      if (event !== undefined && event.type === HttpEventType.UploadProgress) {
        console.log('download in progress');
      } else if (event !== undefined && event.type === HttpEventType.Response) {
        if (event.body.type === 'application/json') {
          this.notifyService.showWarning('We could not find any data to build Excel File', 'No Data Found!!');
        } else {
          this.downloadFile(event);          
        }
      }     
    });
  }

  exportSearch(event) {
    if (event === undefined) {
      return false
    }
    ;
    console.log('Event value ', event);
    this.fileDownloadExcel(event);
  }

  private downloadFile = (data: HttpResponse<Blob>) => {
    const downloadedFile = new Blob([data.body], {type: data.body.type});
    const a = document.createElement('a');
    a.setAttribute('style', 'display:none;');
    document.body.appendChild(a);
    a.href = URL.createObjectURL(downloadedFile);
    a.download = 'Agency Balance Summary (Admin Ledger) ' + this.datePipe.transform(new Date(), 'yyyy-MM-dd hh:mm');
    a.target = '_blank';
    a.click();
    document.body.removeChild(a);
  }

  pageChangeEvent(pageNo: number) {
    this.reportForm.patchValue({
      pageNo
    });
    this.pageNoChanged = true;
    this.getReports();
  }

  searchCollapse() {
    this.isCollapsed = !this.isCollapsed;
    this.onResize(null);
  }

  SetDate(day) {
    this.reportForm.patchValue({
      fromDate: this.datePipe.transform(new Date().setDate(new Date().getDate() - Number(day)), 'yyyy-MM-dd'),
      toDate: this.datePipe.transform(new Date(), 'yyyy-MM-dd')
    });
    this.BoundMethods();
  }

  BoundMethods() {
    this.getReports();
  }

  getAgentName() {
    return this.agentList.find(x => x.id === this.agentId)?.name;
  }

}


