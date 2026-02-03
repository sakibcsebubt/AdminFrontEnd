//import { Component, OnInit } from '@angular/core';
import { HttpClient, HttpEventType, HttpResponse } from '@angular/common/http';
import { Component, OnDestroy, HostListener, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { CommonService } from 'src/app/shared/service/common.service';
import { NotificationService } from 'src/app/shared/service/notification.service';
import { environment } from 'src/environments/environment';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { DatePipe, DecimalPipe } from '@angular/common';
import { ConfirmationService } from 'src/app/shared/service/confirmation.service';
import { NgxSpinnerService } from 'ngx-spinner';
import { ClientSettings } from 'src/settings/clientSettings';
import { TopupDeleteComponent } from '../../modals/topup-delete/topup-delete.component';
import { Subscription } from 'rxjs';
import { DataValidationService } from 'src/app/shared/service/data-validation.service';
import { toWords } from 'number-to-words';
import { DomSanitizer, SafeResourceUrl } from '@angular/platform-browser';

declare const responsiveVoice: any;

@Component({
  selector: 'app-reconciliation-topup',
  templateUrl: './reconciliation-topup.component.html',
  styleUrls: ['./reconciliation-topup.component.scss']
})
export class ReconciliationTopupComponent implements OnInit {
  paramsSubscription: Subscription;
  public searchForm: FormGroup;
  public approvalForm: FormGroup;
  public agentList = [];
  accountManagerList: any[] = [];
  zoneList: any[] = [];
  fopList: any[] = [];
  pageSizeList = [];
  exportTypeList = [];
  public agentBalanceList = [];
  isCollapsed = false;
  pageNoChanged = false;
  pageNo = 1;
  pageSize = 30;
  totalRecords: number;
  public toDate = '';
  public fromDate = '';
  searchValueChanged = false;
  grandTotalApiCallFlag = true;
  public isDashboardDetails = false;
  receiptType = 0;
  adminPin: any;
  public actionPermission_list = [];

  public staticURL = 'wwwroot/Uploads/Agent/Balance/';
  public localURL = '';
  public baseApiURL = '';
  
  totalRequestedAmount;
  totalChargeAmount;
  totalTopupAmount;
  subtotalRequestedAmount;
  subtotalChargeAmount;
  subtotalTopupAmount;

  public pinForm: FormGroup;

  onResize() {
    setTimeout(() => {
      const style = window.getComputedStyle(
        document.getElementById('main-page-body')
      );
      const searchElement = document.getElementById('search');
      const targetDiv = document.getElementById('auto-height');
      if (targetDiv) {
        targetDiv.style.maxHeight = searchElement
          ? `calc(100vh - ${style.marginTop} - ${searchElement.clientHeight}px - 300px)`
          : `calc(100vh - ${style.marginTop} - 10px`;
      }
    }, 0.5);
  }

  constructor(
    private datePipe: DatePipe,
    public commonService: CommonService,
    private formBuilder: FormBuilder,
    private dateValidation: DataValidationService,
    private route: ActivatedRoute,
    private router: Router,
  ) { 
    this.localURL = environment.baseUrl + this.staticURL;
    this.createForm();
    this.baseApiURL = environment.baseApiURL;
    this.paramsSubscription = this.route.params.subscribe(() => {
      this.pageNo = 1;
      this.getMenuPermissionList();
      this.receiptType = Number(this.route.snapshot.params.type);
      this.isDashboardDetails = this.receiptType === 5;
      const currentDate = new Date();
      this.toDate = this.datePipe.transform(currentDate, 'yyyy-MM-dd');
      this.searchForm.controls.fromDate.setValue(this.toDate);
      this.searchForm.controls.toDate.setValue(this.toDate);
      const searchValue = JSON.parse(localStorage.getItem('searchValue'));
      if (searchValue) {
        this.loadReportByStatus();
      }
      this.pageNo = 1;
      this.agentbalanceList();
      this.boundMethods();
    });
    this.getUserAdminPin();
  }

  createForm() {
    this.searchForm = this.formBuilder.group({
      agentId: [null],
      fromDate: [null],
      toDate: [null],
      pageSize: [30],
      pageNo: [1],
      //purposeTypeId: [null],
      accountManagerId: [null],
      //zoneId: [null],
      //fopId: [null],
      //ledgerTnxNumber: [null],
      //sysTransId: [null]
    });

    this.approvalForm = this.formBuilder.group({
      id: [0],
      topupAmount: [0, [Validators.required]],
      bankCharge: [0],
      referenceNo: ['', Validators.maxLength(420)],
      status: [null, [Validators.required]],
      remarks: ['', Validators.maxLength(936)],
      fromOfPaymentType: [null],
      depositedInAccountId: [null],
      autoCashback: true,
      reasons: ['', Validators.maxLength(936)],
    });

    this.pinForm = this.formBuilder.group({
      adminpin: ['', Validators.required],
    });
  }

  ngOnInit(): void {
    this.getAgentList();
    this.getAccountManagerList();
    this.getZoneList();
    this.getFOPList();
    
    this.pageSizeList = this.commonService.GetItemPerPage();
    this.searchForm.valueChanges.subscribe(() => {
      this.searchValueChanged = true;
    });
  }

  searchCollapse() {
    this.isCollapsed = !this.isCollapsed;
    this.onResize();
  }

  getAgentList() {
    this.commonService
      .getData(environment.agentinfoDrpodownList)
      .subscribe((res: any) => {
        this.agentList = res;
      });
  }

  getAccountManagerList() {
    this.commonService
      .getData(environment.accountmanagerDrpodownList)
      .subscribe((res: any) => {
        this.accountManagerList = res;
        console.log(this.accountManagerList);
      });
  }

  getZoneList() {
    this.commonService
      .getData(environment.zoneDropdownList)
      .subscribe((res: any) => {
        this.zoneList = res;
        console.log(this.zoneList);
      });
  }

  getFOPList() {
    this.commonService
      .getData(environment.formOfPaymentTypeDropList)
      .subscribe((res: any) => {
        this.fopList = res;
        console.log(this.fopList);
      });
  }

  SetDate(day) {
    this.searchForm.patchValue({
      fromDate: this.datePipe.transform(
        new Date().setDate(new Date().getDate() - Number(day)),
        'yyyy-MM-dd'
      ),
      toDate: this.datePipe.transform(new Date(), 'yyyy-MM-dd'),
    });
    this.agentbalanceList();
    this.boundMethods();
  }

  agentbalanceList() {
    this.fromDate = this.searchForm.controls.fromDate.value;
    this.toDate = this.searchForm.controls.toDate.value;
    const agentId = this.searchForm.controls.agentId.value ?? 0;
    const accountManagerId = this.searchForm.controls.accountManagerId.value ?? 0;
    // const zoneId = this.searchForm.controls.zoneId.value ?? 0;
    // let purposeTypeId = this.searchForm.controls.purposeTypeId.value ?? 0;
    // let fop = this.searchForm.controls.fopId.value ?? 0;
    // const ledgerTnxNumber = this.searchForm.controls.ledgerTnxNumber.value ?? "";
    // const sysTransId = this.searchForm.controls.sysTransId.value ?? "";
    let status = 4;
    const pageNoToSend = this.searchValueChanged && !this.pageNoChanged ? 1 : this.searchForm.get('pageNo').value ?? 1;
    const pageSizeToSend = this.searchValueChanged ? this.searchForm.get('pageSize').value ?? 30 : this.pageSize;

    this.searchForm.patchValue({
      pageNo: pageNoToSend,
    });
    this.commonService
      .getData(
        environment.agentbalanceList_Reconciliation +
        `?isDashboardDetails=${this.isDashboardDetails}&agentId=${agentId}&pageNumber=${pageNoToSend}&pageSize=${pageSizeToSend}&status=${status}&fromDate=${this.fromDate}&toDate=${this.toDate}&accountManagerId=${accountManagerId}`
      )
      .subscribe((res: any) => {
        this.agentBalanceList = res.data;
        this.totalRecords = res.totalRecords;
        this.pageSize = res.pageSize;
        this.pageNo = res.currentPageNumber;
      });
    this.pageNoChanged = false;
    this.searchValueChanged = false;
  }

  boundMethods() {
    this.searchForm.controls.pageNo.setValue(1);
    if (this.grandTotalApiCallFlag) {
      this.grandTotalApiCallFlag = false;
    }
  }

  clearForm() {
    this.searchForm.reset();
    this.searchForm.patchValue({
      AgentId: 0,
      pageSize: 30,
    });
    this.agentbalanceList();
  }

  pageChangeEvent(pageNo: number) {
    this.searchForm.patchValue({
      pageNo,
    });
    this.pageNoChanged = true;
    this.agentbalanceList();
  }

  search() {
    this.searchForm.patchValue({
      pageNo: 1,
    });

    this.agentbalanceList();
    this.boundMethods();
  }

  exportSearch(event) {
    if (event === undefined) {
      return false;
    }
    const fromDate = this.searchForm.get('fromDate').value;
    const toDate = this.searchForm.get('toDate').value;
    const agentId = this.searchForm.get('agentId').value;
    //const zoneId = this.searchForm.get('zoneId').value;
    const accountManagerId = this.searchForm.get('accountManagerId').value;
    // const ledgerTnxNumber = this.searchForm.get('ledgerTnxNumber').value;
    // const sysTransId = this.searchForm.get('sysTransId').value;
    // const dateDiff = this.dateValidation.DateDifference(fromDate, toDate);
    // if (!agentId && !zoneId && !accountManagerId && !agentId && !dateDiff && !ledgerTnxNumber && !sysTransId) {
    //   this.dateValidation.InvalidDateError();
    //   return false;
    // }
    //this.fileDownloadExcel(event);
    
    const dateDiff = this.dateValidation.DateDifference(fromDate, toDate);
    if (!agentId && !accountManagerId && !agentId && !dateDiff ) {
      this.dateValidation.InvalidDateError();
      return false;
    }
  }

  loadReportByStatus() {
    this.searchForm.controls.fromDate.setValue(this.toDate);
    this.searchForm.controls.toDate.setValue(this.toDate);

    const searchValue = JSON.parse(localStorage.getItem('searchValue'));
    if (searchValue) {
      this.searchForm.patchValue({
        toDate: searchValue.toDate,
        fromDate: searchValue.fromDate,
      });
      localStorage.removeItem('searchValue');
    }
  }

  getMenuPermissionList() {
    this.commonService.GetRoleWiseActionsPermission(this.router.url).subscribe(
      (res: any) => {
        this.actionPermission_list = res;
        console.log('Menu Permission test :', this.actionPermission_list);
      },
      (error) => {
        console.log(error);
        this.actionPermission_list = [];
      }
    );
  }
  
  customEvent(agentId: number) {
    const url = this.router.serializeUrl(
      this.router.createUrlTree([`/reconciliation/topup-mismatch-details`, agentId])
    );
    window.open(url, '_blank');
  }

  getUserAdminPin() {
    this.commonService
      .getData(environment.adminpinByUser)
      .subscribe((res: any) => {
        if (res) {
          this.adminPin = res.pin;
        }
      });
  }

}
