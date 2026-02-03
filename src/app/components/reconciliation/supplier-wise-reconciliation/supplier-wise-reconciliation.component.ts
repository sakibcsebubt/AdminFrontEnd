import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { CommonService } from 'src/app/shared/service/common.service';
import { NotificationService } from 'src/app/shared/service/notification.service';
import { environment } from 'src/environments/environment';
import { SharedTicketDataService } from 'src/app/shared/service/shareTicketData.service';
import { DatePipe } from '@angular/common';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { PnrWiseDetailsComponent } from './pnrWiseDetails/pnrWiseDetails.component';
import { HttpEventType, HttpResponse } from '@angular/common/http';
import { ReportSummaryIconDetailsComponent } from '../report-summary-icon-details/report-summary-icon-details.component';
import { ConfirmationService } from 'src/app/shared/service/confirmation.service';
import { MarkupLogHistoryComponent } from '../markup-log-history/markup-log-history.component';
import { CollectCommentComponent } from '../collect-comment/collect-comment.component';

@Component({
  selector: 'app-supplier-wise-reconciliation',
  templateUrl: 'supplier-wise-reconciliation.component.html',
  styleUrls: ['supplier-wise-reconciliation.component.scss'],
})
export class SupplierWiseReconciliationComponent implements OnInit {
  supplierList: any[] = [];
  public fileName = '';
  public bspFileName = '';
  public fileSource: string = null;
  public maxDate: string;
  public supplierId: number = null;
  public supplierName: string = '';
  public supplierCode: string = '';
  public date: Date = null;
  public dateTo: Date = null;
  isUploadedOnS3: boolean = false;
  isFileUploaded: boolean = false;
  isResultTableOpen: boolean = false;
  passengerInfo: any[] = [];
  carryForwardTickets: any[] = [];
  fareMismatchTicketsInfo: any[] = [];
  matchedTicketsInfo: any[] = [];
  missingGDSTicket: any[] = [];
  reconciledTicketList: any[] = [];
  pageNo: number = 1;
  pageSize: number = 30;
  totalRecords: number;
  combinedDate: any[] = [];
  isCollapsed: boolean = false;
  isReconciliateConfirm: boolean;
  reconciliateConfirmData: any = null;
  isPassengerInfoChecked: boolean;
  isSummeryReport: boolean = false;
  totalPNR: number = 0;
  totalTickets: number = 0;
  totalMissMatchTickets: number = 0;
  totalRefundTicket: number = 0;
  totalMatchedRefundTicket: number = 0;
  totalMismatchedRefundTicket: number = 0;
  totalBuyingPrice: number = 0;
  totalPortalSellingPrice: number = 0;
  TotalPoltalRefundAmount: number = 0;
  TotalBSPRefundAmount: number = 0;
  TotalProfitLossRefund: number = 0;
  ActualTotalBSPSellingAmount: number = 0;
  ActualTotalPortalPortalAmount: number = 0;
  ActualTotalBSPRefundAmount: number = 0;
  ActualTotalPortalRefundAmount: number = 0;
  isDetailsViewButtonText: boolean = true;
  isFullMatched: boolean = false;
  summeryReport = null;
  isPNRWise: boolean = false;
  IsOpenUploadBox: boolean = false;
  typeId: number = 0;
  mismatchedTicketsCount: number = 0;
  carryForwardTicketsCount: number = 0;
  fareMismatchedTicketsCount: number = 0;
  reconciledTicketsCount: number = 0;
  matchedTicketsCount: number = 0;
  public attatchmentName = '';
  exportTypeList = [];
  uploadFile: boolean = false;
  constructor(
    private confirmationService: ConfirmationService,
    public commonService: CommonService,
    private notifyService: NotificationService,
    private sharedTicketDataService: SharedTicketDataService,
    private modalService: NgbModal,
    private datePipe: DatePipe
  ) { }

  ngOnInit(): void {
    this.setDate(1);
    this.isReconciliateConfirm = false;
    this.getSupplierList();
    this.setMaxDate();
    this.isPassengerInfoChecked = false;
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

  onFileSelected(event) {
    const file: File = event.target.files[0];
    if (file) {
      this.fileName = file.name;
      const formData = new FormData();
      formData.append(`file`, file);

      const reader = new FileReader();
      reader.onload = (e: any) => {
        this.setFileSourceValue(e.target.result);
      };
      reader.readAsDataURL(event.target.files[0]);

      this.commonService
        .postDataWithImage(environment.reconciliationFileUpload, formData)
        .subscribe(
          (response) => {
            if (response.isSuccess === true) {
              this.isFileUploaded = true;
              this.notifyService.showSuccess(response.message, 'Success');
              this.fileName = response.data.fileName;
              this.isUploadedOnS3 = response.data.isUploaded;
            } else {
              this.notifyService.showWarning(response.message, 'Failed');
            }
          },
          () => {
            this.notifyService.showError('Something Went Wrong', 'Fail!');
          }
        );
    }
  }
  openIconDetails(title: string) {
    let supplier = this.supplierList.find((s) => s.id === this.supplierId);
    if (supplier) {
      this.supplierCode = supplier.code?.trim();
    }
    const obj = {
      supplierId: this.supplierId,
      supplierCode: this.supplierCode,
      columnTitle: title,
    };
    const modalRef = this.modalService.open(ReportSummaryIconDetailsComponent, {
      //size: 'lg',
      //backdrop: 'static',
      scrollable: true,
    });
    modalRef.componentInstance.detailsData = obj;
    console.log('supplierId = ', obj);
  }

  onBSPFileSelected(event) {
    const file: File = event.target.files[0];
    if (file) {
      this.bspFileName = file.name;
      const formData = new FormData();
      formData.append(`file`, file);

      const reader = new FileReader();
      reader.onload = (e: any) => {
        this.setFileSourceValue(e.target.result);
      };
      reader.readAsDataURL(event.target.files[0]);

      this.commonService
        .postDataWithImage(environment.reconciliationFileUpload, formData)
        .subscribe(
          (response) => {
            if (response.isSuccess === true) {
              this.isFileUploaded = true;
              this.notifyService.showSuccess(response.message, 'Success');
              this.bspFileName = response.data.fileName;
              this.isUploadedOnS3 = response.data.isUploaded;
            } else {
              this.notifyService.showWarning(response.message, 'Failed');
            }
          },
          () => {
            this.notifyService.showError('Something Went Wrong', 'Fail!');
          }
        );
    }
  }

  setFileSourceValue(value) {
    this.fileSource = value;
  }

  checkPortalMistmatch() {
    // debugger;
    const obj = {
      supplierId: this.supplierId,
      issueDateFrom: this.date,
      issueDateTo: this.dateTo,
      attachmnetName: this.fileName,
    };

    this.confirmationService
      .confirm(
        'md',
        'Proceed To Confirm',
        'You Are About To Send Data Findings',
        'Proceed',
        'Cancel',
        '#FF4D53'
      )
      .then((confirmed) => {
        if (confirmed === true) {
          this.commonService
            .postData(environment.checkPortalMismatchData, obj)
            .subscribe(
              (response: any) => {
                if (response.isSuccess === true) {
                  const successMessage = `Send Findings for ${this.supplierName} From Date: ${this.date} to ${this.dateTo}`;
                  this.notifyService.showSuccess(successMessage, 'Success!');
                } else {
                  this.notifyService.showWarning(response.message, 'Fail!');
                }
              },
              () => {
                this.notifyService.showWarning('Something Went Wrong', 'Fail!');
              }
            );
        }
      });
  }

  openMarkupLogHistory(data) {
    console.log("data == ", data)
    const modalRef = this.modalService.open(MarkupLogHistoryComponent, {
      size: 'xl',
      //backdrop: 'static',
      scrollable: true
    });

    modalRef.componentInstance.data = data;
    modalRef.result.then(() => {
    });
  }

  checkSupplierMistmatch() {
    const obj = {
      supplierId: this.supplierId,
      issueDateFrom: this.date,
      issueDateTo: this.dateTo,
      attachmnetName: this.fileName,
    };

    this.confirmationService
      .confirm(
        'md',
        'Proceed To Confirm',
        'You Are About To Send Data in Carry Forward',
        'Proceed',
        'Cancel',
        '#0F9B9B'
      )
      .then((confirmed) => {
        if (confirmed === true) {
          this.commonService
            .postData(environment.checkSupplierMismatchData, obj)
            .subscribe(
              (response: any) => {
                if (response.isSuccess === true) {
                  const successMessage = `Send Carry Forward for ${this.supplierName} From Date: ${this.date} to ${this.dateTo}`;
                  this.notifyService.showSuccess(successMessage, 'Success!');
                } else {
                  this.notifyService.showWarning(response.message, 'Fail!');
                }
              },
              () => {
                this.notifyService.showWarning('Something Went Wrong', 'Fail!');
              }
            );
        }
      });
  }

  setMaxDate() {
    const today = new Date();
    const yyyy = today.getFullYear();
    const mm = String(today.getMonth() + 1).padStart(2, '0'); // Months are zero-indexed
    const dd = String(today.getDate()).padStart(2, '0');
    this.maxDate = `${yyyy}-${mm}-${dd}`;
  }

  reconciliationConfirm() {
    const obj = {
      supplierId: this.supplierId,
      issueDateFrom: this.date,
      issueDateTo: this.dateTo,
      attachmnetName: this.fileName,
    };

    this.commonService
      .postData(environment.reconciliationConfirm, obj)
      .subscribe(
        (response: any) => {
          if (response.isSuccess === true) {
            this.fileName = response.data.attachmentName
            this.isPNRWise = response.data.isPNRWise ?? false;
            this.passengerInfo = response.data.missmatchDetailsVm;
            this.carryForwardTickets = response.data.carryForwardTicketListVm;
            this.mismatchedTicketsCount =
              response.data.missmatchDetailsVm?.length ?? 0;
            this.carryForwardTicketsCount =
              response.data.carryForwardTicketListVm?.length ?? 0;
            this.carryForwardTickets = response.data.carryForwardTicketListVm;
            this.fareMismatchTicketsInfo =
              response.data.fareMismatchedTicketList;
            this.fareMismatchedTicketsCount =
              response.data.fareMismatchedTicketList?.length ?? 0;

            this.matchedTicketsInfo = response.data.matchedTicketList;
            this.matchedTicketsCount =
              response.data.matchedTicketList?.length ?? 0;
            this.reconciledTicketsCount =
              response.data.reconciledTicketList?.length ?? 0;
            this.reconciledTicketList =
              response.data.reconciledTicketList ?? 0;

            this.missingGDSTicket = response.data.missingGDSTicketVm;
            this.isFullMatched = response.data.isFullMatch;
            this.summeryReport = response.data.summeryReportVm;
            this.totalPNR = response.data.summeryReportVm?.totalPNR ?? 0;
            this.totalTickets =
              response.data.summeryReportVm?.totalTickets ?? 0;
            this.totalMissMatchTickets =
              response.data.summeryReportVm?.totalMismatchedTicket ?? 0;
            this.totalBuyingPrice =
              response.data?.summeryReportVm?.totalBSPSellingPrice ?? 0;
            this.totalPortalSellingPrice =
              response.data?.summeryReportVm?.totalSellingPortal ?? 0;
            this.ActualTotalBSPSellingAmount =
              response.data?.summeryReportVm?.actualTotalBSPSellingAmount ?? 0;
            this.ActualTotalPortalPortalAmount =
              response.data?.summeryReportVm?.actualTotalPortalPortalAmount ??
              0;
            this.ActualTotalBSPRefundAmount =
              response.data?.summeryReportVm?.actualTotalBSPRefundAmount ?? 0;
            this.ActualTotalPortalRefundAmount =
              response.data?.summeryReportVm?.actualTotalPortalRefundAmount ??
              0;
            this.totalRefundTicket =
              response.data?.summeryReportVm?.totalRefundTicket ?? 0;
            this.TotalBSPRefundAmount =
              response.data?.summeryReportVm?.totalBSPRefundAmount ?? 0;
            this.TotalPoltalRefundAmount =
              response.data?.summeryReportVm?.totalPoltalRefundAmount ?? 0;
            this.TotalProfitLossRefund =
              response.data?.summeryReportVm?.totalProfitLossRefund ?? 0;
            this.totalMismatchedRefundTicket =
              response.data?.summeryReportVm?.totalMismatchedRefundTicket ?? 0;
            this.totalMatchedRefundTicket =
              response.data?.summeryReportVm?.totalMatchedRefundTicket ?? 0;
            this.isSummeryReport = true;
            this.isReconciliateConfirm = false;
            const successMessage = `Confirm Reconciliation done for ${this.supplierName} From Date: ${this.date} to ${this.dateTo}`;
            this.notifyService.showSuccess(successMessage, 'Success!');
          } else {
            this.notifyService.showWarning(response.message, 'Fail!');
          }
        },
        () => {
          this.notifyService.showWarning('Something Went Wrong', 'Fail!');
        }
      );
  }

  onSupplierChange() {
    this.resetRecordList();
    let supplier = this.supplierList.find((s) => s.id === this.supplierId);
    if (supplier) {
      this.supplierName = supplier.name?.trim();
      this.supplierCode = supplier.code?.trim();
    }
    if (
      this.supplierCode !== 'Sabre' &&
      this.supplierCode !== 'Amadeus' &&
      this.supplierCode !== 'UApiGalileo' &&
      this.supplierCode !== 'Verteil' &&
      this.supplierCode !== 'Jazeera' &&
      this.supplierCode !== 'EKNDC'
    ) {
      this.bspFileName = '';
    }
  }

  submit() {
    this.isDetailsViewButtonText = true;
    this.isFullMatched = false;
    this.isResultTableOpen = false;
    if (this.isFileUploaded == true) {
      const obj = {
        supplierId: this.supplierId,
        supplierName: this.supplierName,
        issueDateFrom: this.date,
        issueDateTo: this.dateTo,
        isUploadedOnS3: this.isUploadedOnS3,
        attachmentName: this.fileName,
        bspAttachmentName: this.bspFileName,
      };

      this.commonService
        .postData(environment.reconciliationFileExtractStep1, obj)
        .subscribe(
          (response: any) => {
            console.log('resp = ', response);
            if (response.isSuccess === true) {
              this.isPNRWise = response.data.isPNRWise ?? false;
              this.passengerInfo = response.data.missmatchDetailsVm;
              this.carryForwardTickets = response.data.carryForwardTicketListVm;
              this.mismatchedTicketsCount =
                response.data.missmatchDetailsVm?.length ?? 0;
              this.carryForwardTicketsCount =
                response.data.carryForwardTicketListVm?.length ?? 0;
              this.carryForwardTickets = response.data.carryForwardTicketListVm;
              this.fareMismatchTicketsInfo =
                response.data.fareMismatchedTicketList;
              this.fareMismatchedTicketsCount =
                response.data.fareMismatchedTicketList?.length ?? 0;
              this.reconciledTicketsCount =
                response.data.reconciledTicketList?.length ?? 0;
              this.reconciledTicketList =
                response.data.reconciledTicketList ?? 0;
              this.matchedTicketsInfo = response.data.matchedTicketList;
              this.matchedTicketsCount =
                response.data.matchedTicketList?.length ?? 0;

              this.missingGDSTicket = response.data.missingGDSTicketVm;
              this.isFullMatched = response.data.isFullMatch;
              this.summeryReport = response.data.summeryReportVm;
              this.totalPNR = response.data.summeryReportVm?.totalPNR ?? 0;
              this.totalTickets =
                response.data.summeryReportVm?.totalTickets ?? 0;
              this.totalMissMatchTickets =
                response.data.summeryReportVm?.totalMismatchedTicket ?? 0;
              this.totalBuyingPrice =
                response.data?.summeryReportVm?.totalBSPSellingPrice ?? 0;
              this.totalPortalSellingPrice =
                response.data?.summeryReportVm?.totalSellingPortal ?? 0;
              this.ActualTotalBSPSellingAmount =
                response.data?.summeryReportVm?.actualTotalBSPSellingAmount ??
                0;
              this.ActualTotalPortalPortalAmount =
                response.data?.summeryReportVm?.actualTotalPortalPortalAmount ??
                0;
              this.ActualTotalBSPRefundAmount =
                response.data?.summeryReportVm?.actualTotalBSPRefundAmount ?? 0;
              this.ActualTotalPortalRefundAmount =
                response.data?.summeryReportVm?.actualTotalPortalRefundAmount ??
                0;
              this.totalRefundTicket =
                response.data?.summeryReportVm?.totalRefundTicket ?? 0;
              this.TotalBSPRefundAmount =
                response.data?.summeryReportVm?.totalBSPRefundAmount ?? 0;
              this.TotalPoltalRefundAmount =
                response.data?.summeryReportVm?.totalPoltalRefundAmount ?? 0;
              this.TotalProfitLossRefund =
                response.data?.summeryReportVm?.totalProfitLossRefund ?? 0;
              this.totalMismatchedRefundTicket =
                response.data?.summeryReportVm?.totalMismatchedRefundTicket ??
                0;
              this.totalMatchedRefundTicket =
                response.data?.summeryReportVm?.totalMatchedRefundTicket ?? 0;
              this.isSummeryReport = true;
              console.log(
                'bsp refund: ',
                this.TotalBSPRefundAmount,
                ' portal refund: ',
                this.TotalPoltalRefundAmount
              );
              if (response.data.length < 1) {
                this.isPassengerInfoChecked = true;
              }

              this.onTabClick(1);
            } else {
              this.notifyService.showWarning(response.message, 'Fail!');
            }
          },
          () => {
            this.notifyService.showWarning('Something Went Wrong', 'Fail!');
          }
        );
    }
  }

  Search() {
    this.isDetailsViewButtonText = true;
    this.isFullMatched = false;
    this.isResultTableOpen = false;

    const obj = {
      supplierId: this.supplierId,
      supplierName: this.supplierName,
      issueDateFrom: this.date,
      issueDateTo: this.dateTo,
    };

    this.commonService
      .postData(environment.checkReconciliationStep1, obj)
      .subscribe(
        (response: any) => {
          console.log(response);
          if (response.isSuccess == true && response.status == 204) {
            this.IsOpenUploadBox = true;
          }
          else if (response.isSuccess === true) {
            this.fileName = response.data.attachmentName
            this.isPNRWise = response.data.isPNRWise ?? false;
            this.passengerInfo = response.data.missmatchDetailsVm;
            this.carryForwardTickets = response.data.carryForwardTicketListVm;
            this.mismatchedTicketsCount =
              response.data.missmatchDetailsVm?.length ?? 0;
            this.carryForwardTicketsCount =
              response.data.carryForwardTicketListVm?.length ?? 0;

            this.fareMismatchTicketsInfo =
              response.data.fareMismatchedTicketList;
            this.fareMismatchedTicketsCount =
              response.data.fareMismatchedTicketList?.length ?? 0;

            this.matchedTicketsInfo = response.data.matchedTicketList;
            this.matchedTicketsCount =
              response.data.matchedTicketList?.length ?? 0;
            this.reconciledTicketsCount =
              response.data.reconciledTicketList?.length ?? 0;
            this.reconciledTicketList =
              response.data.reconciledTicketList ?? 0;

            this.missingGDSTicket = response.data.missingGDSTicketVm;
            this.isFullMatched = response.data.isFullMatch;
            this.summeryReport = response.data.summeryReportVm;
            this.totalPNR = response.data.summeryReportVm?.totalPNR ?? 0;
            this.totalTickets =
              response.data.summeryReportVm?.totalTickets ?? 0;
            this.totalMissMatchTickets =
              response.data.summeryReportVm?.totalMismatchedTicket ?? 0;
            this.totalBuyingPrice =
              response.data?.summeryReportVm?.totalBSPSellingPrice ?? 0;
            this.totalPortalSellingPrice =
              response.data?.summeryReportVm?.totalSellingPortal ?? 0;
            this.ActualTotalBSPSellingAmount =
              response.data?.summeryReportVm?.actualTotalBSPSellingAmount ?? 0;
            this.ActualTotalPortalPortalAmount =
              response.data?.summeryReportVm?.actualTotalPortalPortalAmount ??
              0;
            this.ActualTotalBSPRefundAmount =
              response.data?.summeryReportVm?.actualTotalBSPRefundAmount ?? 0;
            this.ActualTotalPortalRefundAmount =
              response.data?.summeryReportVm?.actualTotalPortalRefundAmount ??
              0;
            this.totalRefundTicket =
              response.data?.summeryReportVm?.totalRefundTicket ?? 0;
            this.TotalBSPRefundAmount =
              response.data?.summeryReportVm?.totalBSPRefundAmount ?? 0;
            this.TotalPoltalRefundAmount =
              response.data?.summeryReportVm?.totalPoltalRefundAmount ?? 0;
            this.TotalProfitLossRefund =
              response.data?.summeryReportVm?.totalProfitLossRefund ?? 0;
            this.totalMismatchedRefundTicket =
              response.data?.summeryReportVm?.totalMismatchedRefundTicket ?? 0;
            this.totalMatchedRefundTicket =
              response.data?.summeryReportVm?.totalMatchedRefundTicket ?? 0;
            this.isSummeryReport = true;
            console.log(
              'bsp refund: ',
              this.TotalBSPRefundAmount,
              ' portal refund: ',
              this.TotalPoltalRefundAmount
            );
            if (response.data.length < 1) {
              this.isPassengerInfoChecked = true;
            }

            const lists: any[][] = [
              response?.data?.missmatchDetailsVm || [],
              response?.data?.missingGDSTicketVm || [],
              response?.data?.fareMismatchedTicketList || [],
              response?.data?.matchedTicketList || [],
              response?.data?.carryForwardTicketListVm || []
            ];

            this.attatchmentName =
              lists.find((list) => list?.length > 0)?.[0]?.attachmentName ||
              'No Attachment Found';

            console.log('Attachment Name:', this.attatchmentName);

            this.onTabClick(1);
          } else {
            this.notifyService.showWarning(response.message, 'Fail!');
          }
        },
        () => {
          this.notifyService.showWarning('Something Went Wrong', 'Fail!');
        }
      );
  }
  resetRecordList() {
    this.isSummeryReport = false;
    this.IsOpenUploadBox = false;
    this.passengerInfo = [];
    this.carryForwardTickets = [];
    this.summeryReport = [];
    this.missingGDSTicket = [];
    this.totalPNR = 0;
    this.totalTickets = 0;
    this.totalMissMatchTickets = 0;
    this.totalBuyingPrice = 0;
    this.totalPortalSellingPrice = 0;
    this.totalRefundTicket = 0;
    this.totalMismatchedRefundTicket = 0;
    this.totalMatchedRefundTicket = 0;
    this.bspFileName = null;
    this.fileName = null;
    this.isUploadedOnS3 = false;
    this.isFileUploaded = false;
    this.isResultTableOpen = false;
    this.isReconciliateConfirm = false;
    this.TotalProfitLossRefund = 0;
    this.isFullMatched = false;
    this.TotalPoltalRefundAmount = 0;
    this.TotalBSPRefundAmount = 0;
    this.TotalProfitLossRefund = 0;
    this.ActualTotalBSPSellingAmount = 0;
    this.ActualTotalPortalPortalAmount = 0;
    this.ActualTotalBSPRefundAmount = 0;
    this.ActualTotalPortalRefundAmount = 0;
    this.isPNRWise = false;
    this.uploadFile = false;
  }

  pageChangeEvent(pageNo: number) {
    this.pageNo = pageNo;
  }

  clear() {
    this.fileName = '';
    this.bspFileName = '';
    this.fileSource = null;
    this.supplierId = null;
    this.supplierName = '';
    this.date = null;
    this.isUploadedOnS3 = false;
    this.isFileUploaded = false;
    this.passengerInfo = [];
    this.carryForwardTickets = [];
    this.pageNo = 1;
    this.pageSize = 30;
    this.totalRecords = 0;
    this.isResultTableOpen = false;
    this.setDate(1);
    this.isResultTableOpen = false;
    this.isDetailsViewButtonText = false;
    this.totalPNR = 0;
    this.totalTickets = 0;
    this.totalMissMatchTickets = 0;
    this.totalBuyingPrice = 0;
    this.totalPortalSellingPrice = 0;
    this.resetRecordList();
  }

  submitFormCollapse() {
    this.isCollapsed = !this.isCollapsed;
  }

  reconciliateMissingData(data: any) {
    if (data !== null) {
      const obj = {
        pnr: data.pnr,
        supplierId: data.supplierId,
        attachmnetName: data.attachmentName,
        missingType: data.missingType,
        issueDate: data.tkT_IssueDate,
      };

      this.commonService
        .postData(environment.reconciliateMissingData, obj)
        .subscribe(
          (response: any) => {
            if (response.isSuccess === true) {
              this.notifyService.showSuccess(response.message, 'Success!');
              if (response.data.length == 0) {
                this.reconciliateConfirmData = obj;
                this.isReconciliateConfirm = true;
              }

              if (response.data.length > 0) {
                this.passengerInfo = response.data;
                this.sharedTicketDataService.setData(data);
                localStorage.setItem('ticketData', JSON.stringify(data));
                if (localStorage.getItem('ticketData')) {
                  window.open('/reconciliation/manual-ticket-entry', '_blank');
                } else {
                  console.log('Failed to set ticketData in localStorage.');
                  this.notifyService.showWarning(
                    'Failed to navigate to Manual Ticket Entry page.',
                    'Fail!'
                  );
                }
              }
            } else {
              this.notifyService.showWarning(response.message, 'Fail!');
            }
          },
          () => {
            this.notifyService.showWarning('Something Went Wrong', 'Fail!');
          }
        );
    }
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

  openPnrDetails(data: any) {
    const modalRef = this.modalService.open(PnrWiseDetailsComponent, {
      size: 'xl',
      backdrop: 'static',
      scrollable: true,
    });
    modalRef.componentInstance.data = data;

    modalRef.result.then(() => { });
  }

  onTabClick(tabNumber: number) {
    console.log('Tabl Number : ', tabNumber);
    this.pageNo = 1;
    this.typeId = tabNumber;
    if (tabNumber === 1) {
      this.totalRecords = this.passengerInfo?.length ?? 0;
    } else if (tabNumber === 2) {
      this.totalRecords = this.carryForwardTickets?.length ?? 0;
    } else if (tabNumber === 3) {
      this.totalRecords = this.fareMismatchTicketsInfo?.length ?? 0;
    } else if (tabNumber === 4) {
      this.totalRecords = this.matchedTicketsInfo?.length ?? 0;
    } else if (tabNumber === 5) {
      this.totalRecords = this.reconciledTicketList?.length ?? 0;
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

    // Return a promise that resolves with the modal result
    return modalRef.result.catch(() => {
      return null; // Handle modal dismissal
    });
  }
  onReadyForReconcile(data: any) {

    const obj = {
      udId: data.udId,
      supplierId: data.supplierId,
      AttachmnetName: this.fileName,
      issueDateFrom: this.date,
      issueDateTo: this.dateTo,
    };

    const totalDiff = data.agencyPayableDif + data.agencyRefundableDif;

    // Show confirmation modal
    this.confirmationService
      .confirm(
        'md',
        'Proceed To Confirm',
        'Your total Fair Dispute amount is: ' + totalDiff + '. Do you want to Reconcile?',
        'Proceed',
        'Cancel',
        '#FF4D53'
      )
      .then((confirmed) => {
        if (confirmed === true) {
          this.openCollectCommentComponent(data).then((responseFromComponent: any) => {
            if (responseFromComponent?.isSuccess) {

              obj['remarks'] = responseFromComponent.result;

              this.commonService.postData(environment.allowForReconciliation, obj).subscribe(
                (response: any) => {
                  if (response.isSuccess === true) {
                    this.isPNRWise = response.data.isPNRWise ?? false;
                    this.passengerInfo = response.data.missmatchDetailsVm;
                    this.carryForwardTickets = response.data.carryForwardTicketListVm;
                    this.mismatchedTicketsCount =
                      response.data.missmatchDetailsVm?.length ?? 0;
                    this.carryForwardTicketsCount =
                      response.data.carryForwardTicketListVm?.length ?? 0;
                    this.carryForwardTickets == response.data.carryForwardTicketListVm;
                    this.fareMismatchTicketsInfo =
                      response.data.fareMismatchedTicketList;
                    this.fareMismatchedTicketsCount =
                      response.data.fareMismatchedTicketList?.length ?? 0;
                    this.reconciledTicketsCount =
                      response.data.reconciledTicketList?.length ?? 0;
                    this.reconciledTicketList =
                      response.data.reconciledTicketList ?? 0;
                    this.matchedTicketsInfo = response.data.matchedTicketList;
                    this.matchedTicketsCount =
                      response.data.matchedTicketList?.length ?? 0;

                    this.missingGDSTicket = response.data.missingGDSTicketVm;
                    this.isFullMatched = response.data.isFullMatch;
                    this.summeryReport = response.data.summeryReportVm;
                    this.totalPNR = response.data.summeryReportVm?.totalPNR ?? 0;
                    this.totalTickets =
                      response.data.summeryReportVm?.totalTickets ?? 0;
                    this.totalMissMatchTickets =
                      response.data.summeryReportVm?.totalMismatchedTicket ?? 0;
                    this.totalBuyingPrice =
                      response.data?.summeryReportVm?.totalBSPSellingPrice ?? 0;
                    this.totalPortalSellingPrice =
                      response.data?.summeryReportVm?.totalSellingPortal ?? 0;
                    this.ActualTotalBSPSellingAmount =
                      response.data?.summeryReportVm?.actualTotalBSPSellingAmount ??
                      0;
                    this.ActualTotalPortalPortalAmount =
                      response.data?.summeryReportVm?.actualTotalPortalPortalAmount ??
                      0;
                    this.ActualTotalBSPRefundAmount =
                      response.data?.summeryReportVm?.actualTotalBSPRefundAmount ?? 0;
                    this.ActualTotalPortalRefundAmount =
                      response.data?.summeryReportVm?.actualTotalPortalRefundAmount ??
                      0;
                    this.totalRefundTicket =
                      response.data?.summeryReportVm?.totalRefundTicket ?? 0;
                    this.TotalBSPRefundAmount =
                      response.data?.summeryReportVm?.totalBSPRefundAmount ?? 0;
                    this.TotalPoltalRefundAmount =
                      response.data?.summeryReportVm?.totalPoltalRefundAmount ?? 0;
                    this.TotalProfitLossRefund =
                      response.data?.summeryReportVm?.totalProfitLossRefund ?? 0;
                    this.totalMismatchedRefundTicket =
                      response.data?.summeryReportVm?.totalMismatchedRefundTicket ??
                      0;
                    this.totalMatchedRefundTicket =
                      response.data?.summeryReportVm?.totalMatchedRefundTicket ?? 0;
                    this.isSummeryReport = true;


                    this.notifyService.showSuccess('Update Successful', 'Success!');
                  } else {
                    this.notifyService.showWarning('Something Went Wrong', 'Fail!');
                  }
                },
                () => {
                  this.notifyService.showWarning('Something Went Wrong', 'Fail!');
                }
              );
            } else {
              //nop
            }
          });
        }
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
      if (this.typeId === 1) {
        fileName =
          'Finding Tickets - Supplier Wise Reconciliation ' + this.supplierName;
      } else if (this.typeId === 2) {
        fileName =
          'Carry Forward Tickets - Supplier Wise Reconciliation ' +
          this.supplierName;
      }
      else if (this.typeId === 3) {
        fileName =
          'Finding Tickets Fare - Supplier Wise Reconciliation ' +
          this.supplierName;
      } else if (this.typeId === 4) {
        fileName =
          'Full Matched Tickets - Supplier Wise Reconciliation' +
          this.supplierName;
      } else {
        fileName =
          'Reconciled Tickets - Supplier Wise Reconciliation' +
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
      issueDateFrom: this.date,
      issueDateTo: this.dateTo,
      isUploadedOnS3: this.isUploadedOnS3,
      attachmentName: this.attatchmentName,
      bspAttachmentName: this.bspFileName,
      typeId: this.typeId ?? 0,
      downloadType: fileName,
    };
    console.log(this.attatchmentName);
    console.log(obj);

    this.commonService
      .fileDownloadPost(environment.reconciliationExtractedFileExport, obj)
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

  onCheckboxChange(): void {
    if (this.uploadFile) {
      this.IsOpenUploadBox = true;
    } else {
      this.IsOpenUploadBox = false;
    }
  }
}
