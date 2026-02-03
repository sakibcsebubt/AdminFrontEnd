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

@Component({
  selector: 'app-view-supplier-mismatch',
  templateUrl: './view-supplier-mismatch.component.html',
  styleUrls: ['./view-supplier-mismatch.component.scss'],
})
export class ViewSupplierMismatchComponent implements OnInit {
  supplierList: any[] = [];
  public supplierCode: string = '';
  public bspFileName = '';
  pageSizeList = [];
  reportForm: FormGroup;
  public supplierId: number = null;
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

  constructor(
    private fb: FormBuilder,
    public commonService: CommonService,
    private notifyService: NotificationService,
    private sharedTicketDataService: SharedTicketDataService,
    private modalService: NgbModal,
    private route: ActivatedRoute,
    private datePipe: DatePipe
  ) {}

  ngOnInit(): void {
    this.urlGroupId = this.route.snapshot.params.GroupId;
    this.pageSizeList = this.commonService.GetItemPerPage();
    // this.getSupplierList();
    this.initializeForm();
    this.viewMistmatchData();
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
      fromDate: null,
      toDate: null,
      isResolved: 0,
      pageNo: 1,
    });
  }
  submitFormCollapse() {
    this.isCollapsed = !this.isCollapsed;
  }
  viewMistmatchData() {
    const pageNoToSend = this.pageNo;
    const pageSizeToSend = this.pageSize;
    const obj = {
      supplierId: this.supplierId,
      issueDateFrom: this.date,
      issueDateTo: this.dateTo,
      attachmnetName: this.fileName,
      groupId: this.urlGroupId,
      ReconciliationTypeId: this.ReconciliationTypeId,
    };
    const apiUrl = `${environment.viewSupplierMismatchData}?isPageLoading=false&pageNumber=${pageNoToSend}&pageSize=${pageSizeToSend}&isResolved=${this.isResolved}`;
    this.commonService.postData(apiUrl, obj).subscribe(
      (response: any) => {
        console.log('response = ', response);
        if (response.isSuccess === true) {
          this.mistmatchDataDetails = response.data.data;
          this.totalRecords = response.data.totalRecords;
          this.pageSize = response.data.pageSize;
          this.pageNo = response.data.currentPageNumber;
        } else {
          this.notifyService.showWarning(response.message, 'Fail!');
        }
      },
      () => {
        this.notifyService.showWarning('Something Went Wrong', 'Fail!');
      }
    );
    this.pageNoChanged = false;
  }

  customEvent(data) {
    {
      const obj = {
        supplierId: this.supplierId,
        issueDateFrom: this.date,
        issueDateTo: this.dateTo,
        attachmnetName: this.fileName,
      };

      this.commonService
        .postData(environment.resolveMismatchData, obj)
        .subscribe(
          (response: any) => {
            if (response.isSuccess === true) {
              this.mistmatchDataDetails = response.data;
              // console.log("Data ==== ", this.mistmatchDataDetails)
              //this.isReconciliateConfirm = false;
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
  }

  openResolveForm(data) {
    // console.log("Data from = ", data)
    const modalRef = this.modalService.open(ResolveFormComponent, {
      size: 'xl',
      ariaLabelledBy: 'modal-basic-title',
      //backdrop: 'static',
    });
    modalRef.componentInstance.data = data;
    modalRef.result.then((response) => {
      //debugger
      if (response === true) {
        this.viewMistmatchData();
      }
    });
  }

  openSupplierResolveForm(data) {
    // console.log("Data from = ", data)
    const modalRef = this.modalService.open(ResolveFormComponent, {
      size: 'xl',
      ariaLabelledBy: 'modal-basic-title',
      //backdrop: 'static',
    });
    modalRef.componentInstance.data = data;
    modalRef.result.then((response) => {
      //debugger
      if (response === true) {
        this.viewMistmatchData();
      }
    });
  }

  search(): void {
    this.supplierId = this.reportForm.value.supplierId;
    this.ReconciliationTypeId = this.reportForm.value.reconciliationTypeId;
    this.pageSize = this.reportForm.value.pageSize;
    this.date = this.reportForm.value.fromDate;
    this.dateTo = this.reportForm.value.toDate;
    this.isResolved = this.reportForm.value.isResolved ?? 0;
    // console.log(this.date, " " + this.dateTo)
    this.viewMistmatchData(); // Reuse the method to fetch data with updated date filters
  }

  onSupplierChange() {
    // this.resetRecordList();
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
    // this.mistmatchDataDetails = [];
    this.notifyService.showInfo('Form cleared', 'Info');
  }

  pageChangeEvent(pageNo: number) {
    this.reportForm.patchValue({
      pageNo,
    });
    this.pageNo = pageNo;
    this.pageNoChanged = true;
    this.viewMistmatchData();
  }
}
