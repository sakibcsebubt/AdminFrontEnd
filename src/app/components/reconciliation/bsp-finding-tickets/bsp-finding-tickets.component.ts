import { DatePipe } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup } from '@angular/forms';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { CommonService } from 'src/app/shared/service/common.service';
import { NotificationService } from 'src/app/shared/service/notification.service';
import { SharedTicketDataService } from 'src/app/shared/service/shareTicketData.service';
import { environment } from 'src/environments/environment';
import { ResolveFormComponent } from '../resolve-form/resolve-form.component';
import { ActivatedRoute, Router } from '@angular/router';
import { ConfirmationService } from 'src/app/shared/service/confirmation.service';
import { AutoResolveComponent } from '../auto-resolve/auto-resolve.component';
import { UpdateTicketInfoService } from 'src/app/shared/service/update-ticket.service';
import { ReconciliationManualResolveComponent } from '../manual-resolve/manual-resolve.component';
import { PortalTicketRefundAdjustmentComponent } from '../portalRefundAdjustment/portalRefundAdjustment.component';
import { BspTicketResolvedComponent } from './bsp-ticket-resolved/bsp-ticket-resolved.component';

@Component({
  selector: 'app-bsp-finding-tickets',
  templateUrl: './bsp-finding-tickets.component.html',
  styleUrls: ['./bsp-finding-tickets.component.scss'],
})
export class BspFindingTicketsComponent implements OnInit {
  supplierList: any[] = [];
  public supplierCode: string = '';
  public bspFileName = '';
  pageSizeList = [];
  reportForm: FormGroup;
  public supplierId: number = null;
  ticketNumber: string = '';
  public ReconciliationTypeId: number = null;
  public supplierName: string = '';
  public date: Date = null;
  public dateTo: Date = null;
  public fileName = '';
  isCollapsed: boolean = false;
  mistmatchDataDetails: any[] = [];
  pageNo: number = 1;
  pageSize: number = 30;
  totalRecords: number;
  urlGroupId: null;
  pageNoChanged = false;
  isResolved = 0;
  public adminPin = '';

  constructor(
    private fb: FormBuilder,
    public commonService: CommonService,
    private notifyService: NotificationService,
    private sharedTicketDataService: SharedTicketDataService,
    private modalService: NgbModal,
    private route: ActivatedRoute,
    private datePipe: DatePipe,
    private confirmationService: ConfirmationService,
    private updateTicketInfoService: UpdateTicketInfoService
  ) { }

  ngOnInit(): void {
    this.urlGroupId = this.route.snapshot.params.GroupId;
    this.pageSizeList = this.commonService.GetItemPerPage();
    this.getSupplierList();
    this.initializeForm();
    this.viewBSMistmatchData();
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
  initializeForm(): void {
    this.reportForm = this.fb.group({
      reconciliationTypeId: null,
      pageSize: 30,
      supplierId: null,
      ticketNumber: null,
      fromDate: null,
      toDate: null,
      isResolved: 0,
      pageNo: 1,
    });
  }
  submitFormCollapse() {
    this.isCollapsed = !this.isCollapsed;
  }
  viewBSMistmatchData() {
    const pageNoToSend = this.pageNo;
    const pageSizeToSend = this.pageSize;
    const obj = {
      supplierId: this.supplierId,
      issueDateFrom: this.date,
      issueDateTo: this.dateTo,
      attachmnetName: this.fileName,
      groupId: this.urlGroupId,
      ticketNumber: this.ticketNumber.trim(),
      ReconciliationTypeId: this.ReconciliationTypeId,
    };
    const apiUrl = `${environment.findingBSPMTicketData}?isPageLoading=false&pageNumber=${pageNoToSend}&pageSize=${pageSizeToSend}&isResolved=${this.isResolved}`;
    this.commonService.postData(apiUrl, obj).subscribe(
      (response: any) => {
        console.log('response = ', response);
        if (response.isSuccess === true) {
          this.mistmatchDataDetails = response.data.data;
          this.totalRecords = response.data.totalRecords;
          this.pageSize = response.data.pageSize;
          this.pageNo = response.data.currentPageNumber;
          this.totalRecords = response.data.totalRecords;
        } else {
          this.totalRecords = 0;
          this.mistmatchDataDetails = [];
        }
      },
      () => {
        this.totalRecords = 0;
        this.mistmatchDataDetails = [];
        this.notifyService.showWarning('Something Went Wrong', 'Fail!');
      }
    );
    this.pageNoChanged = false;
  }

  openResolveForm(data: any, operationId: number) {
    let confirmationModalString: string = '';

    if (operationId == 1) confirmationModalString = 'Resolve';
    if (operationId == 2) confirmationModalString = 'Auto Resolve';
    this.openPortal6TicketRefundAdjustmentModal(data);

    // this.confirmationService
    //   .confirm(
    //     'md',
    //     'Confirm to proceed',
    //     `Are you sure you want to ${confirmationModalString} this ticket?`,
    //     'Proceed',
    //     'Cancel',
    //     'green'
    //   )
    //   .then((confirmed) => {
    //     if (confirmed) {
    //       if (operationId == 1) {
    //         if (data.reconciliationTypeId == 1 && data.missingType == 1) {
    //           this.openManualBookingComponent(data);
    //         }
    //         if (data.reconciliationTypeId == 1 && data.missingType == 3) {
    //           this.openTicketInfoUpdaterModal(data);
    //         }

    //         if (data.reconciliationTypeId == 2 && data.missingType == 1) {
    //           this.notifyService.showWarning(
    //             'This function is coming soon!',
    //             'Fail!'
    //           );
    //         }
    //         if (data.reconciliationTypeId == 2 && data.missingType == 3) {
    //           this.openTicketInfoUpdaterModal(data);
    //         }
    //       }

    //       if (operationId == 2 && data.missingType == 4) {
    //         this.openAutoResolveModal(data);
    //       }
    //     }
    //   })
    //   .catch(() => {});
  }

  openPortal6TicketRefundAdjustmentModal(data: any) {
    const modalRef = this.modalService.open(
      BspTicketResolvedComponent,
      {
        size: 'xl',
        ariaLabelledBy: 'modal-basic-title',
      }
    );
    console.log("sads", data)
    modalRef.componentInstance.data = data;
    modalRef.result.then((response) => {
      if (response === true) {
        this.viewBSMistmatchData();
      }
    });
  }

  openPortalTicketRefundAdjustmentModal(data: any) {
    const modalRef = this.modalService.open(
      PortalTicketRefundAdjustmentComponent,
      {
        size: 'xl',
        ariaLabelledBy: 'modal-basic-title',
      }
    );
    modalRef.componentInstance.data = data;
    modalRef.result.then((response) => {
      if (response === true) {
        this.viewBSMistmatchData();
      }
    });
  }

  async openTicketInfoUpdaterModal(data) {
    const response = await this.getManualresolveComponent(data);
  }

  async getManualresolveComponent(data: any) {
    const modalReference = this.modalService.open(
      ReconciliationManualResolveComponent,
      { size: 'lg' }
    );
    modalReference.componentInstance.data = data;
    return modalReference.result;
  }

  openManualBookingComponent(data: any) {
    if (data) {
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
  }

  openAutoResolveModal(data: any) {
    const modalRef = this.modalService.open(AutoResolveComponent, {
      size: 'xl',
      ariaLabelledBy: 'modal-basic-title',
    });
    modalRef.componentInstance.data = data;
    modalRef.result.then((response) => {
      if (response === true) {
        this.viewBSMistmatchData();
      }
    });
  }

  openIgnoreModal(data: number, operationId: number) {
    this.confirmationService
      .confirm(
        'md',
        'Confirm to proceed',
        `Are you sure you want to Ignore this ticket?`,
        'Proceed',
        'Cancel',
        'red'
      )
      .then((confirmed) => {
        if (confirmed) {
          const modalRef = this.modalService.open(ResolveFormComponent, {
            size: 'xl',
            ariaLabelledBy: 'modal-basic-title',
          });
          modalRef.componentInstance.data = data;
          modalRef.result.then((response) => {
            if (response === true) {
              this.viewBSMistmatchData();
            }
          });
        }
      })
      .catch(() => { });
  }

  search(): void {
    this.supplierId = this.reportForm.value.supplierId;
    this.ReconciliationTypeId = this.reportForm.value.reconciliationTypeId;
    this.pageSize = this.reportForm.value.pageSize;
    this.ticketNumber = this.reportForm.value.ticketNumber ?? '';
    this.date = this.reportForm.value.fromDate;
    this.dateTo = this.reportForm.value.toDate;
    this.isResolved = this.reportForm.value.isResolved ?? 0;
    this.pageNo = 1;
    this.viewBSMistmatchData();
  }

  onSupplierChange() {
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
      this.supplierCode !== 'Jazeera'
    ) {
      this.bspFileName = '';
    }
  }
  clear(): void {
    this.reportForm.reset({
      pageSize: 30,
    });
    this.supplierId = null;
    this.ReconciliationTypeId = null;
    this.date = null;
    this.dateTo = null;
    this.pageNo = 1;
    this.pageSize = 30;
    this.ticketNumber = null;
  }

  pageChangeEvent(pageNo: number) {
    this.reportForm.patchValue({
      pageNo,
    });
    this.pageNo = pageNo;
    this.pageNoChanged = true;
    this.viewBSMistmatchData();
  }
}
