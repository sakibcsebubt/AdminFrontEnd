import { Component, OnInit } from "@angular/core";
import { Router } from "@angular/router";
import { CommonService } from "src/app/shared/service/common.service";
import { NotificationService } from "src/app/shared/service/notification.service";
import { environment } from "src/environments/environment";
import { SharedTicketDataService } from "src/app/shared/service/shareTicketData.service";
import { DatePipe } from '@angular/common';

@Component({
  selector: 'app-upload-reconciliation',
  templateUrl: './upload-reconciliation.component.html',
  styleUrls: ['./upload-reconciliation.component.scss']
})
export class UploadReconciliationComponent implements OnInit {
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
  missingGDSTicket: any[] = [];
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
  constructor
    (
      public commonService: CommonService,
      private notifyService: NotificationService,
      private sharedTicketDataService: SharedTicketDataService) {
  }

  ngOnInit(): void {
    this.setDate(1);
    this.isReconciliateConfirm = false;
    this.getSupplierList();
    this.setMaxDate();
    this.isPassengerInfoChecked = false;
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

      this.commonService.postDataWithImage(environment.reconciliationFileUpload, formData)
        .subscribe((response) => {
          if (response.isSuccess === true) {
            this.isFileUploaded = true;
            this.notifyService.showSuccess(response.message, 'Success');
            this.fileName = response.data.fileName;
            this.isUploadedOnS3 = response.data.isUploaded
          }
          else {
            this.notifyService.showWarning(response.message, 'Failed');
          }
        },
          () => {
            this.notifyService.showError('Something Went Wrong', 'Fail!');
          });
    }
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

      this.commonService.postDataWithImage(environment.reconciliationFileUpload, formData)
        .subscribe((response) => {
          if (response.isSuccess === true) {
            this.isFileUploaded = true;
            this.notifyService.showSuccess(response.message, 'Success');
            this.bspFileName = response.data.fileName;
            this.isUploadedOnS3 = response.data.isUploaded
          }
          else {
            this.notifyService.showWarning(response.message, 'Failed');
          }
        },
          () => {
            this.notifyService.showError('Something Went Wrong', 'Fail!');
          });
    }
  }

  setFileSourceValue(value) {
    this.fileSource = value;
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
      attachmnetName: this.fileName
    }

    this.commonService.postData(environment.reconciliationConfirm, obj).subscribe(
      (response: any) => {
        if (response.isSuccess === true) {
          this.passengerInfo = response.data;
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
    let supplier = this.supplierList.find(s => s.id === this.supplierId);
    if (supplier) {
      this.supplierName = supplier.name?.trim();
      this.supplierCode = supplier.code?.trim();
    }
    if (this.supplierCode !== 'Sabre' && this.supplierCode !== 'Amadeus' && this.supplierCode !== 'UApiGalileo' && this.supplierCode !== 'Verteil' && this.supplierCode !== 'Jazeera') {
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
        bspAttachmentName: this.bspFileName
      }

      this.commonService.postData(environment.uploadReconciliationFileExtractStep1, obj).subscribe(
        (response: any) => {
          if (response.isSuccess === true) {
            this.isPNRWise = response.data.isPNRWise ?? false;
            this.passengerInfo = response.data.missmatchDetailsVm;
            this.missingGDSTicket = response.data.missingGDSTicketVm;
            this.isFullMatched = response.data.isFullMatch;
            this.summeryReport = response.data.summeryReportVm;
            this.totalPNR = response.data.summeryReportVm?.totalPNR ?? 0;
            this.totalTickets = response.data.summeryReportVm?.totalTickets ?? 0;
            this.totalMissMatchTickets = response.data.summeryReportVm?.totalMismatchedTicket ?? 0;
            this.totalBuyingPrice = response.data?.summeryReportVm?.totalBSPSellingPrice ?? 0;
            this.totalPortalSellingPrice = response.data?.summeryReportVm?.totalSellingPortal ?? 0;
            this.ActualTotalBSPSellingAmount = response.data?.summeryReportVm?.actualTotalBSPSellingAmount ?? 0;
            this.ActualTotalPortalPortalAmount = response.data?.summeryReportVm?.actualTotalPortalPortalAmount ?? 0;
            this.ActualTotalBSPRefundAmount = response.data?.summeryReportVm?.actualTotalBSPRefundAmount ?? 0;
            this.ActualTotalPortalRefundAmount = response.data?.summeryReportVm?.actualTotalPortalRefundAmount ?? 0;
            this.totalRefundTicket = response.data?.summeryReportVm?.totalRefundTicket ?? 0;
            this.TotalBSPRefundAmount = response.data?.summeryReportVm?.totalBSPRefundAmount ?? 0;
            this.TotalPoltalRefundAmount = response.data?.summeryReportVm?.totalPoltalRefundAmount ?? 0;
            this.TotalProfitLossRefund = response.data?.summeryReportVm?.totalProfitLossRefund ?? 0;
            this.totalMismatchedRefundTicket = response.data?.summeryReportVm?.totalMismatchedRefundTicket ?? 0;
            this.totalMatchedRefundTicket = response.data?.summeryReportVm?.totalMatchedRefundTicket ?? 0;
            this.isSummeryReport = true;
            console.log('bsp refund: ', this.TotalBSPRefundAmount, ' portal refund: ', this.TotalPoltalRefundAmount);
            if (response.data.length < 1) {
              this.isPassengerInfoChecked = true;
            }
          }
          else {
            //this.resetRecordList();
            this.notifyService.showWarning(response.message, 'Fail!');
          }
        },
        () => {
          //this.resetRecordList();
          this.notifyService.showWarning('Something Went Wrong', 'Fail!');
        }
      );
    }
  }
  resetRecordList() {
    this.passengerInfo = [];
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
    // this.isSummeryReport = false;
    this.TotalProfitLossRefund = 0;
    this.isFullMatched = false;
    //this.summeryReport = null;
    this.TotalPoltalRefundAmount = 0;
    this.TotalBSPRefundAmount = 0;
    this.TotalProfitLossRefund = 0;
    this.ActualTotalBSPSellingAmount = 0;
    this.ActualTotalPortalPortalAmount = 0;
    this.ActualTotalBSPRefundAmount = 0;
    this.ActualTotalPortalRefundAmount = 0;
    this.isPNRWise = false;
  }
  pageChangeEvent(pageNo: number) {
    this.pageNo = pageNo;
  }

  clear(fileInput: any) {
    this.fileName = '';
    this.bspFileName = '';
    this.fileSource = null;
    this.supplierId = null;
    this.supplierName = '';
    this.date = null;
    this.isUploadedOnS3 = false;
    this.isFileUploaded = false;
    this.passengerInfo = [];
    this.pageNo = 1;
    this.pageSize = 30;
    this.totalRecords = 0;
    this.isResultTableOpen = false;
    this.setDate(1);
    fileInput.value = '';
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
        issueDate: data.tkT_IssueDate
      }

      this.commonService.postData(environment.reconciliateMissingData, obj).subscribe(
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
              localStorage.setItem("ticketData", JSON.stringify(data));
              if (localStorage.getItem("ticketData")) {
                window.open('/reconciliation/manual-ticket-entry', '_blank');
              } else {
                console.log("Failed to set ticketData in localStorage.");
                this.notifyService.showWarning('Failed to navigate to Manual Ticket Entry page.', 'Fail!');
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
    const yesterdayDate = new Date(new Date().setDate(new Date().getDate() - Number(day)));
    this.date = yesterdayDate;
    this.dateTo = new Date(new Date().getDate());
  }

  detailsView() {
    this.isResultTableOpen = this.isDetailsViewButtonText;
    this.isDetailsViewButtonText = !this.isDetailsViewButtonText;
  }
}