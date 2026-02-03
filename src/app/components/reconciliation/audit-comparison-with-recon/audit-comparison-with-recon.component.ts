import { Component, OnInit } from '@angular/core';
import { CommonService } from 'src/app/shared/service/common.service';
import { NotificationService } from 'src/app/shared/service/notification.service';
import { environment } from 'src/environments/environment';
import { DatePipe } from '@angular/common';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { HttpEventType, HttpResponse } from '@angular/common/http';

import { CollectCommentComponent } from '../collect-comment/collect-comment.component';

@Component({
  selector: 'app-audit-comparison-with-recon',
  templateUrl: './audit-comparison-with-recon.component.html',
  styleUrls: ['./audit-comparison-with-recon.component.scss']
})
export class AuditComparisonWithReconComponent implements OnInit {
  supplierList: any[] = [];
  public fileName = '';
  public maxDate: string;
  public supplierId: number = null;
  public supplierName: string = '';
  public supplierCode: string = '';
  public date: Date = null;
  public dateTo: Date = null;
  isResultTableOpen: boolean = false;
  pageNo: number = 1;
  pageSize: number = 30;
  totalRecords: number;
  isCollapsed: boolean = false;
  isSummeryReport: boolean = false;
  isDetailsViewButtonText: boolean = true;
  isFullMatched: boolean = false;
  tabId: number = 0;
  public attatchmentName = '';
  exportTypeList = [];
  /////////////////////////////////////
  totalAuditSalesTickets: number = 0;
  totalReconSalesTickets: number = 0;
  totalAuditSellingAmounts: number = 0;
  totalReconSellingAmounts: number = 0;
  totalAuditRefundTickets: number = 0;
  totalReconRefundTickets: number = 0;
  totalAuditRefundAmounts: number = 0;
  totalReconRefundAmounts: number = 0;
  totalMatchedSalesTickets: number = 0;
  totalMatchedRefundTickets: number = 0;
  auditFindingsTickets: any[] = [];
  reconFindingsTickets: any[] = [];
  fareMisMatchedTickets: any[] = [];
  fullMatchedTickets: any[] = [];
  auditFindingsTicketsCount: number = 0;
  reconFindingsTicketsCount: number = 0;
  fareMisMatchedTicketsCount: number = 0;
  fullMatchedTicketsCount: number = 0;

  constructor(
    public commonService: CommonService,
    private notifyService: NotificationService,
    private modalService: NgbModal,
    private datePipe: DatePipe
  ) { }

  ngOnInit(): void {
    this.setDate(1);

    this.getSupplierList();
    this.setMaxDate();

    this.exportTypeList = this.commonService.GetExportType();
  }

  getSupplierList() {
    this.commonService.getData(environment.apiDrpodownList).subscribe(
      (response: any) => {
        this.supplierList = response;
      },
      () => {
        this.notifyService.showError('Something Went Wrong', 'Error');
      }
    );
  }

  setMaxDate() {
    const today = new Date();
    const yyyy = today.getFullYear();
    const mm = String(today.getMonth() + 1).padStart(2, '0'); // Months are zero-indexed
    const dd = String(today.getDate()).padStart(2, '0');
    this.maxDate = `${yyyy}-${mm}-${dd}`;
  }


  onSupplierChange() {
    this.resetRecordList();
    let supplier = this.supplierList.find((s) => s.id === this.supplierId);
    if (supplier) {
      this.supplierName = supplier.name?.trim();
      this.supplierCode = supplier.code?.trim();
    }
  }

  Search() {
    this.isDetailsViewButtonText = true;
    this.isFullMatched = false;
    this.isResultTableOpen = false;

    const obj = {
      supplierId: this.supplierId,
      supplierName: this.supplierName,
      fromDate: this.date,
      toDate: this.dateTo,
    };

    this.commonService
      .postData(environment.auditComparisonWithRecon, obj)
      .subscribe(
        (response: any) => {
          console.log(response);

         if (response.isSuccess === true) {
                this.isSummeryReport = true;
                this.totalAuditSalesTickets = response.data.auditComparismSummeryVm.totalAuditSalesTickets;
                this.totalReconSalesTickets = response.data.auditComparismSummeryVm.totalReconSalesTickets;
                this.totalAuditSellingAmounts = response.data.auditComparismSummeryVm.totalAuditSellingAmounts;
                this.totalReconSellingAmounts = response.data.auditComparismSummeryVm.totalReconSellingAmounts;
                this.totalAuditRefundTickets = response.data.auditComparismSummeryVm.totalAuditRefundTickets;
                this.totalReconRefundTickets = response.data.auditComparismSummeryVm.totalReconRefundTickets;
                this.totalAuditRefundAmounts = response.data.auditComparismSummeryVm.totalAuditRefundAmounts;
                this.totalReconRefundAmounts = response.data.auditComparismSummeryVm.totalReconRefundAmounts;
                this.totalMatchedSalesTickets = response.data.auditComparismSummeryVm.totalMatchedSalesTickets;
                this.totalMatchedRefundTickets = response.data.auditComparismSummeryVm.totalMatchedRefundTickets;

                this.auditFindingsTickets = response.data.auditFindingsTickets;
                this.reconFindingsTickets = response.data.reconFindingsTickets;
                this.fareMisMatchedTickets = response.data.fareMisMatchedTickets;
                this.fullMatchedTickets = response.data.fullMatchedTickets;
                this.auditFindingsTicketsCount = response.data.auditFindingsTickets?.length ?? 0;
                this.reconFindingsTicketsCount = response.data.reconFindingsTickets?.length ?? 0;
                this.fareMisMatchedTicketsCount = response.data.fareMisMatchedTickets?.length ?? 0;
                this.fullMatchedTicketsCount = response.data.fullMatchedTickets?.length ?? 0;
          }
        },
        () => {
          this.notifyService.showWarning('Something Went Wrong', 'Fail!');
        }
      );
  }
  resetRecordList() {
    this.isSummeryReport = false;
    this.fileName = null;
    this.isResultTableOpen = false;

    this.totalAuditSalesTickets = 0;
    this.totalReconSalesTickets = 0;
    this.totalAuditSellingAmounts = 0;
    this.totalReconSellingAmounts = 0;
    this.totalAuditRefundTickets =0;
    this.totalReconRefundTickets =0;
    this.totalAuditRefundAmounts = 0;
    this.totalReconRefundTickets =0;
    this.totalMatchedSalesTickets = 0;
    this.totalMatchedRefundTickets = 0;
    this.auditFindingsTickets =[];
    this.reconFindingsTickets = [];
    this.fareMisMatchedTickets = [];
    this.fullMatchedTickets =[];
    this.auditFindingsTicketsCount = 0;
    this.reconFindingsTicketsCount =  0;
    this.fareMisMatchedTicketsCount =  0;
    this.fullMatchedTicketsCount = 0;
  }

  pageChangeEvent(pageNo: number) {
    this.pageNo = pageNo;
  }

  clear() {
    this.fileName = '';
    this.supplierId = null;
    this.supplierName = '';
    this.date = null;
    this.pageNo = 1;
    this.pageSize = 30;
    this.totalRecords = 0;
    this.isResultTableOpen = false;
    this.setDate(1);
    this.isResultTableOpen = false;
    this.isDetailsViewButtonText = false;
    this.resetRecordList();
  }

  submitFormCollapse() {
    this.isCollapsed = !this.isCollapsed;
  }

  setDate(day: number) {
    const yesterdayDate = new Date(
      new Date().setDate(new Date().getDate() - Number(day))
    );
    this.date = yesterdayDate;
    this.dateTo = new Date(new Date().getDate());
  }

  detailsView() {
    this.isResultTableOpen = this.isDetailsViewButtonText;
    this.isDetailsViewButtonText = !this.isDetailsViewButtonText;
  }


  onTabClick(tabNumber: number) {
    console.log('Tabl Number : ',tabNumber);
    this.pageNo = 1;
    this.tabId = tabNumber;
    if (tabNumber === 1) {
      this.totalRecords = this.auditFindingsTickets?.length ?? 0;
    } else if (tabNumber === 2) {
      this.totalRecords = this.reconFindingsTickets?.length ?? 0;
    } else if (tabNumber === 3) {
      this.totalRecords = this.fareMisMatchedTickets?.length ?? 0;
    } else if (tabNumber === 4) {
      this.totalRecords = this.fullMatchedTickets?.length ?? 0;
    }
    else {
      this.totalRecords = 0;
    }
  }

  openCollectCommentComponent(data: any): Promise<any> {
    const modalRef = this.modalService.open(CollectCommentComponent, {
      size: 'xl',
      ariaLabelledBy: 'modal-basic-title',
    });
    modalRef.componentInstance.data = data;

    return modalRef.result.catch(() => {
      return null; // Handle modal dismissal
    });
  }

  exportSearch(event) {
    if (event === undefined) {
      return false;
    }
    console.log('Event value ', event);
    this.downloadFile(event);
  }

  private downloadData = (data: HttpResponse<Blob>) => {
    if (data.body instanceof Blob) {
      const downloadedFile = new Blob([data.body], { type: data.body.type });

      const a = document.createElement('a');
      a.setAttribute('style', 'display:none;');
      document.body.appendChild(a);
      let fileName = '';
      if (this.tabId === 1) {
        fileName =
          'Audit Findings Tickets ' + this.supplierName;
      } else if (this.tabId === 2) {
        fileName =
          'Recon Findings Tickets ' +
          this.supplierName;
      }
      else if (this.tabId === 3) {
        fileName =
          'Fare Mismatched Tickets ' +
          this.supplierName;
      } else if (this.tabId === 4) {
        fileName =
          ' Full Match Tickets' +
          this.supplierName;
      }
      this.datePipe.transform(new Date(), 'yyyy-MM-dd hh-mm') + '.xlsx';

      a.download = fileName;

      a.href = URL.createObjectURL(downloadedFile);
      a.target = '_blank';

      a.click();

      document.body.removeChild(a);
    } else {
      console.error('The response body is not a valid Blob');
    }
  };

  downloadFile = (fileName) => {
    const obj = {
      supplierId: this.supplierId ?? 0,
      supplierName: this.supplierName,
      fromDate: this.date,
      toDate: this.dateTo,
      tabId: this.tabId ?? 0,
      downloadType: fileName,
    };
    console.log(this.attatchmentName);
    console.log(obj);

    this.commonService
      .fileDownloadPost(environment.AuditComparisonWithReconDownload, obj)
      .subscribe((event: any) => {
        console.log(event);
        if (
          event !== undefined &&
          event.type === HttpEventType.DownloadProgress
        ) {
          console.log('download in progress');
        } else if (
          event !== undefined &&
          event.type === HttpEventType.Response
        ) {
          if (event.body.type === 'application/json') {
            this.notifyService.showWarning(
              'We could not find any data to build ' + fileName + ' File',
              'No Data Found!!'
            );
          } else {
            this.downloadData(event);
          }
        }
      });
  };
}
