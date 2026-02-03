import { DatePipe } from '@angular/common';
import { Component, OnInit, Input } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { NgbModal, NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
import { CommonService } from 'src/app/shared/service/common.service';
import { NotificationService } from 'src/app/shared/service/notification.service';
import { SharedTicketDataService } from 'src/app/shared/service/shareTicketData.service';
import { environment } from 'src/environments/environment';
// import { ResolveFormComponent } from '../resolve-form/resolve-form.component';
import { ActivatedRoute, Router } from '@angular/router';
import { ConfirmationService } from 'src/app/shared/service/confirmation.service';
// import { AutoResolveComponent } from '../auto-resolve/auto-resolve.component';
import { UpdateTicketInfoService } from 'src/app/shared/service/update-ticket.service';
import { Subscription } from 'rxjs';
// import { ReconciliationManualResolveComponent } from '../manual-resolve/manual-resolve.component';
// import { PortalTicketRefundAdjustmentComponent } from '../portalRefundAdjustment/portalRefundAdjustment.component';

@Component({
  selector: 'app-bsp-ticket-resolved',
  templateUrl: './bsp-ticket-resolved.component.html',
  styleUrls: ['./bsp-ticket-resolved.component.scss'],
})
export class BspTicketResolvedComponent implements OnInit {
  [x: string]: any;
  @Input() data: any;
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
  ticketList: any[] = [];
  pageNo: number = 1;
  pageSize: number = 30;
  totalRecords: number;
  urlGroupId: null;
  pageNoChanged = false;
  isResolved = 0;
  BSPTicketResolveSubmitForm: FormGroup;

  constructor(
    private fb: FormBuilder,
    public commonService: CommonService,
    private notifyService: NotificationService,
    private sharedTicketDataService: SharedTicketDataService,
    private modalService: NgbModal,
    private route: ActivatedRoute,
    private datePipe: DatePipe,
    private confirmationService: ConfirmationService,
    private updateTicketInfoService: UpdateTicketInfoService,
    private activeModal: NgbActiveModal,
  ) { }

  ngOnInit(): void {

    this.urlGroupId = this.route.snapshot.params.GroupId;
    this.pageSizeList = this.commonService.GetItemPerPage();
    this.getSupplierList();
    this.initializeForm();
    //this.viewBSMistmatchData();
    this.mistmatchDataDetails = this.data;
    this.getUserAdminPin();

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
    this.BSPTicketResolveSubmitForm = this.fb.group({
      id: 0,
      ticketNumber: null,
      pnr: null,
      paxName: null,
      ticketRemark: null,
      adminPin: null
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
    const apiUrl = `${environment.findingBSPMTicketData}?isPageLoading=false&pageNumber=${1}&pageSize=${500}&isResolved=${this.isResolved}`;
    this.commonService.postData(apiUrl, obj).subscribe(
      (response: any) => {
        console.log('response = ', response);
        if (response.isSuccess === true) {
          this.ticketList = response.data.data;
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


  getTicketInformation() {
    let pnr = this.BSPTicketResolveSubmitForm.value.pnr.trim();

    if (pnr !== '') {
      this.commonService.getData(environment.globalSearch + '/' + pnr).subscribe((res: any) => {
        if (res.status === 200) {
          this.ticketList = res.data.searchResult;
        } else {
          this.commonService.MessageHandler(res);
          this.ticketList = [];
        }
        console.log(res);
      },
        (error) => {
          console.log(error);
        });
    }
  }
  convertToUppercase(field: string) {
    let value = this.BSPTicketResolveSubmitForm.get(field)?.value;
    this.BSPTicketResolveSubmitForm.get(field)?.setValue(value.toUpperCase(), { emitEvent: false });
  }
  search(): void {
    this.supplierId = this.reportForm.value.supplierId;
    this.ReconciliationTypeId = this.reportForm.value.reconciliationTypeId;
    this.pageSize = this.reportForm.value.pageSize;
    this.ticketNumber = this.reportForm.value.ticketNumber ?? '';
    this.date = this.reportForm.value.fromDate;
    this.dateTo = this.reportForm.value.toDate;
    this.isResolved = this.reportForm.value.isResolved ?? 0;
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
    this.BSPTicketResolveSubmitForm.reset();
  }

  pageChangeEvent(pageNo: number) {
    this.reportForm.patchValue({
      pageNo,
    });
    this.pageNo = pageNo;
    this.pageNoChanged = true;
    this.viewBSMistmatchData();
  }

  public decline() {
    this.activeModal.close(false);
  }
  public async submit() {
    let subObj = {
      id: this.data.id,
      ticketNumber: this.data.ticketNumber,
      pnr: this.BSPTicketResolveSubmitForm.value.pnr,
      paxName: this.BSPTicketResolveSubmitForm.value.paxName,
      ticketRemarks: this.BSPTicketResolveSubmitForm.value.ticketRemark
    };

    if (subObj.pnr == undefined || subObj.pnr.trim() == null) {
      this.notifyService.showWarning('Please Input Valid PNR.', 'PNR Required');
      return;
    }

    var userAdminPin = await this.getUserAdminPin();
    let adminPin = this.BSPTicketResolveSubmitForm.value.adminPin ?? "0";
    if (adminPin != userAdminPin) {
      this.notifyService.showWarning('Invalid Admin Pin. Please Submit Valid admin pin', 'Wrong PIN');
      return;
    }
    this.commonService.postData(environment.ResolveMissingBSPTickets, subObj).
      subscribe((res: any) => {
        if (res.isSuccess) {
          this.notifyService.showSuccess(res.message, 'Thank you');
        }
        else {
          this.notifyService.showWarning(res.message, 'Ops!');
        }
      },
        (error) => {
          this.notifyService.showError("Something went wrong", 'Ops!');
        });
    console.log(subObj);
    this.activeModal.close(false);
  }
  getPaxName(paxName) {
    console.log(paxName);
    this.BSPTicketResolveSubmitForm.patchValue({ paxName: paxName });
  }
  customEvent(e, flag, data) {
    switch (flag) {
      case 3:
        if (data.status === 'Cancelled') {
          window.open('/reports/ticketdetails-cancel/' + data.uniqueTransID + '/' + data.status, '_blank');
        } else {
          window.open('/reports/ticketdetails/' + data.uniqueTransID + '/' + data.status, '_blank');
        }
        break;
    }
  }
  doAction(num) {
    if (this.pinForm.controls.adminpin.value === this.adminPin) {
      this.Approve(num);
      this.intendedAction = null;
    } else {
      this.notifyService.showError('Invalid admin pin', 'Error');
    }
  }

  getUserAdminPin(): Promise<string> {
    return new Promise((resolve, reject) => {
      this.commonService.getData(environment.adminpinByUser).subscribe(
        (res: any) => {
          if (res) {
            resolve(res.pin);
          } else {
            reject('No pin found');
          }
        },
        (error) => reject(error)
      );
    });
  }
}
