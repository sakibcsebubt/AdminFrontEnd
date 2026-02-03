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
  selector: 'app-agentbalance-list',
  templateUrl: './agent-balance-list.component.html',
  styleUrls: ['./agent-balance-list.component.scss'],
})
export class AgentBalanceListComponent implements OnInit, OnDestroy {
  paramsSubscription: Subscription;

  public searchForm: FormGroup;
  public approvalForm: FormGroup;
  public agentList = [];
  public agentBalanceList = [];
  public statusList = [];
  public toDate = '';
  public fromDate = '';
  public topupLoghistorylist = [];
  public topupLoghistoryheader = '';
  public isDashboardDetails = false;
  public topupstatus = "";
  public pageStatus = "";
  public topupstatusId = 0;
  searchValueChanged = false;
  pageNoChanged = false;
  pageNo = 1;
  pageSize = 30;
  totalRecords: number;
  isCollapsed = false;
  receiptType = 0;
  closeResult = '';
  currentItem;
  checkApprovalStatus = 0;
  public baseApiURL = '';
  public staticURL = 'wwwroot/Uploads/Agent/Balance/';
  public localURL = '';
  clientInfo: any;
  client: ClientSettings = new ClientSettings();

  totalRequestedAmount;
  totalChargeAmount;
  totalTopupAmount;
  subtotalRequestedAmount;
  subtotalChargeAmount;
  subtotalTopupAmount;

  pageSizeList = [];
  agentBalanceListTotal;
  grandTotalApiCallFlag = true;
  public actionPermission_list = [];
  modalTitle = '';
  statusType: string;
  inWords: string;
  purposeTypeList = [];
  receiptBalancetypeId = '1';
  purposeTypeId: any;
  exportTypeList = [];
  depositType = null;
  bankAccounts: any;
  accountManagerList: any[] = [];
  zoneList: any[] = [];
  fopList: any[] = [];
  cashBackToShow = 0;
  bankchargeAdmin = 0;
  adminRemarks = "";
  adminReference = "";
  cashbackPercentageToShow = 0;
  safePdfUrl: SafeResourceUrl;
  public reasonHeader = '';
  public reasonBody = '';
  public depositTypes = [
    { id: '1', name: 'Cheque' },
    { id: '2', name: 'Bank Deposit' },
    { id: '3', name: 'Bank Transfer' },
    { id: '4', name: 'Cash' },
    { id: '5', name: 'BKash' },
    { id: '6', name: 'Nagad' },
    { id: '7', name: 'POS Machine' },
  ];
  public requestedAmountWithComma = '0.00';
  public topUpAmountWithComma = '0.00';
  public maxAllowedRemarksChar = 936;
  public usedRemarksChar = 0;
  public depositTypeString: string = '';
  adminPin: any; // TODO: FIX

  public intendedAction?: number = null;

  public pinForm: FormGroup;

  public currentItemBankAccountName = '';
  public currentItemBankAccountNumber = '';

  @HostListener('window:resize', ['$event'])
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
    private modalService: NgbModal,
    private route: ActivatedRoute,
    private formBuilder: FormBuilder,
    public commonService: CommonService,
    private dateValidation: DataValidationService,
    private router: Router,
    private notifyService: NotificationService,
    private spinner: NgxSpinnerService,
    private decimalPipe: DecimalPipe,
    public sanitizer: DomSanitizer // TODO: REMOVE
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
      this.pageStatus = this.receiptType == 6 ? "Status" : this.receiptType == 1 ? "Approved " : this.receiptType == 3 ? "Rejected " : "";
      if (searchValue) {
        this.loadReportByStatus();
      }
      this.pageNo = 1;
      this.agentbalanceList();
      this.boundMethods();
    });
    this.getUserAdminPin();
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

  createForm() {
    this.searchForm = this.formBuilder.group({
      agentId: [null],
      fromDate: [null],
      toDate: [null],
      pageSize: [30],
      pageNo: [1],
      purposeTypeId: [null],
      accountManagerId: [null],
      zoneId: [null],
      fopId: [null],
      ledgerTnxNumber: [null],
      sysTransId: [null]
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

  ngOnInit() {
    this.getMenuPermissionList();
    this.pageSizeList = this.commonService.GetItemPerPage();
    this.exportTypeList = this.commonService.GetExportType();
    this.getAgentList();
    this.getAccountManagerList();
    this.getZoneList();
    this.getFOPList();
    this.statusList = [
      // { id: 2, name: "Cancel" },
      { id: 3, name: 'Reject' },
      { id: 4, name: 'Approve' },
    ];
    this.clientInfo = this.client.getClientInfo();
    this.agentbalanceList();
    this.searchForm.valueChanges.subscribe(() => {
      this.searchValueChanged = true;
    });
    this.onResize();
    this.getPurposeTypeList();

    for (const controlElement in this.searchForm.controls) {
      if (controlElement === 'pageSize' || controlElement === 'pageNo') {
        continue;
      }
      this.searchForm.controls[controlElement].valueChanges.subscribe(() => {
        this.grandTotalApiCallFlag = true;
      });
    }
    this.boundMethods();
    this.getBankAccount();
    this.SetDate(0);

    // this.approvalForm.controls.topupAmount.valueChanges.subscribe((value) => {
    //   if (value) {
    //     this.topUpAmountWithComma = this.formatNumberWithCommas(value);
    //   }
    // });

    this.approvalForm.controls.remarks.valueChanges.subscribe((value) => {
      if (value) {
        this.usedRemarksChar = value.length;
      } else {
        this.usedRemarksChar = 0;
      }
    });
  }

  getAgentList() {
    this.commonService
      .getData(environment.agentinfoDrpodownList)
      .subscribe((res: any) => {
        this.agentList = res;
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
    const accountManagerId =
      this.searchForm.controls.accountManagerId.value ?? 0;
    const zoneId = this.searchForm.controls.zoneId.value ?? 0;
    let purposeTypeId = this.searchForm.controls.purposeTypeId.value ?? 0;
    let fop = this.searchForm.controls.fopId.value ?? 0;
    const ledgerTnxNumber = this.searchForm.controls.ledgerTnxNumber.value ?? "";
    const sysTransId = this.searchForm.controls.sysTransId.value ?? "";
    const isAdmin = this.receiptType === 2;
    if (this.receiptType === 1) {
      purposeTypeId = 1;
    }
    //console.log(purposeTypeId, isAdmin, this.receiptType, 'alskdfjlsajfdl')
    let status = 1;
    if (this.receiptType === 1 || this.receiptType === 2) {
      status = 4;
      this.statusType = 'Approved';
    }
    if (this.receiptType === 3) {
      status = 3;
      this.statusType = 'Rejected';
    }
    if (this.receiptType === 5) {
      status = 4;
      this.purposeTypeId = 1;
      this.statusType = 'Approved';
    }
    if (this.receiptType === 6) {
      status = 0; // 0 means all type data return
      this.statusType = '';
    }
    if (this.receiptType === 0) {
      this.statusType = 'Requested';
    }
    const pageNoToSend =
      this.searchValueChanged && !this.pageNoChanged
        ? 1
        : this.searchForm.get('pageNo').value ?? 1;
    const pageSizeToSend = this.searchValueChanged
      ? this.searchForm.get('pageSize').value ?? 30
      : this.pageSize;

    this.searchForm.patchValue({
      pageNo: pageNoToSend,
    });
    this.commonService
      .getData(
        environment.agentbalanceList_V2 +
        `?isDashboardDetails=${this.isDashboardDetails}&purposeTypeId=${purposeTypeId}&agentId=${agentId}&pageNumber=${pageNoToSend}&pageSize=${pageSizeToSend}&isAdmin=${isAdmin}&status=${status}&fromDate=${this.fromDate}&toDate=${this.toDate}&accountManagerId=${accountManagerId}&zoneId=${zoneId}&formOfPaymentId=${fop}&ledgerTnxNumber=${ledgerTnxNumber}&sysTransId=${sysTransId}`
      )
      .subscribe((res: any) => {
        this.agentBalanceList = res.data;
        console.log('AgentbalnceList', this.agentBalanceList);
        this.totalRecords = res.totalRecords;
        this.pageSize = res.pageSize;
        this.pageNo = res.currentPageNumber;

        this.totalRequestedAmount = 0;
        this.totalChargeAmount = 0;
        this.totalTopupAmount = 0;

        this.totalRequestedAmount = res.data.length > 0 ? res.data[0].totalRequestedAmount : 0;
        this.totalChargeAmount = res.data.length > 0 ? res.data[0].totalChargeAmount : 0;
        this.totalTopupAmount = res.data.length > 0 ? res.data[0].totalTopupAmount : 0;


        this.subtotalRequestedAmount = 0;
        this.subtotalChargeAmount = 0;
        this.subtotalTopupAmount = 0;

        this.agentBalanceList.forEach((item) => {
          this.subtotalRequestedAmount += item.requestedAmount;
          this.subtotalChargeAmount += item.chargeAmount;
          this.subtotalTopupAmount += item.topupAmount;
        });
      });
    this.pageNoChanged = false;
    this.searchValueChanged = false;
  }

  pageChangeEvent(pageNo: number) {
    this.searchForm.patchValue({
      pageNo,
    });
    this.pageNoChanged = true;
    this.agentbalanceList();
  }

  clearForm() {
    this.searchForm.reset();
    this.searchForm.patchValue({
      purposeTypeId: 0,
      pageSize: 30,
    });
  }

  search() {
    const fromDate = this.searchForm.get('fromDate').value;
    const toDate = this.searchForm.get('toDate').value;
    const agentId = this.searchForm.get('agentId').value;
    const zoneId = this.searchForm.get('zoneId').value;
    const accountManagerId = this.searchForm.get('accountManagerId').value;
    const ledgerTnxNumber = this.searchForm.get('ledgerTnxNumber').value;
    const sysTransId = this.searchForm.get('sysTransId').value;
    const dateDiff = this.dateValidation.DateDifference(fromDate, toDate);

    if (!agentId && !zoneId && !accountManagerId && !agentId && !dateDiff && !ledgerTnxNumber && !sysTransId) {
      this.dateValidation.InvalidDateError();
      return false;
    }

    this.agentbalanceList();
    this.boundMethods();
  }

  createEvent() {
    localStorage.setItem('rowData', '');
    this.router
      .navigate(['/apis/agentbalance-deposit/Approved/1'])
      .then(() => { });
  }

  deleteConfirm(data) {
    if (data.status === 4) {
      this.commonService
        .getData(environment.removeableObjectListForTopup + '/' + data.id)
        .subscribe(
          (res: any) => {
            if (res.isSuccess === true) {
              const modalRef = this.modalService.open(TopupDeleteComponent, {
                size: 'xl',
                backdrop: 'static',
                scrollable: true,
              });
              modalRef.componentInstance.title = 'Delete Top-up';
              modalRef.componentInstance.btnOkText = 'Delete';
              modalRef.componentInstance.btnCancelText = 'Abort';
              modalRef.componentInstance.data = res.data;
              modalRef.componentInstance.topupId = data.id;
              modalRef.result.then((result) => {
                if (result) {
                  this.agentbalanceList();
                }
              });
            } else {
              this.notifyService.showWarning(res.message, 'Warning');
            }
          },
          () => {
            this.notifyService.showError('Something Went Wrong', 'Error');
          }
        );
    }
  }

  getPurposeTypeList() {
    this.commonService
      .getData(
        environment.purposeTypeDrpodownList +
        `?balancetypeid=${this.receiptBalancetypeId}`
      )
      .subscribe((res: any) => {
        this.purposeTypeList = res;
        if (
          this.receiptType === 0 ||
          this.receiptType === 1 ||
          this.receiptType === 3
        ) {
          this.searchForm.controls.purposeTypeId.setValue(1);
        }
      });
  }

  checkReferenceAdmin() {
    if (this.modalTitle === 'Approve') {
      const obj = {
        referenceAdmin: this.approvalForm.controls.referenceNo.value,
      };
      this.commonService
        .postData(environment.checkReferenceAdminexist, obj)
        .subscribe(
          (res: any) => {
            if (res) {
              this.notifyService.showWarning(
                'Reference Already exists. Please try Another',
                'Fail!'
              );
            } else {
              this.checkStatus();
            }
          },
          (error) => {
            console.log(error);
          }
        );
    } else {
      this.checkStatus();
    }
  }

  checkStatus() {
    this.commonService
      .getData(environment.agentbalanceList + '/' + this.currentItem.id)
      .subscribe(
        (res: any) => {
          this.checkApprovalStatus = Number(res.status);
          this.approveConfirm();
        },
        (error) => {
          console.log(error);
        }
      );
  }

  approveConfirm() {
    if (
      this.modalTitle === 'Approve' &&
      (this.approvalForm.controls.referenceNo.value == null ||
        this.approvalForm.controls.referenceNo.value === '')
    ) {
      this.notifyService.showWarning('Please type reference..', 'Sorry!');
      this.spinner.hide().then(() => { });
      return;
    }
    if (this.checkApprovalStatus > 2) {
      this.notifyService.showWarning(
        'Already someone approved/rejected..',
        'Sorry!'
      );
      this.spinner.hide().then(() => { });
      return;
    } else {
      const sendObj = {
        id: this.currentItem.id,
        status: this.approvalForm.controls.status.value,
        topupAmountAdmin: this.approvalForm.controls.topupAmount.value,
        bankChargeAdmin: this.approvalForm.controls.bankCharge.value,
        referenceAdmin: this.approvalForm.controls.referenceNo.value,
        remarksAdmin: this.approvalForm.controls.remarks.value,
        fromOfPaymentType: this.approvalForm.controls.fromOfPaymentType.value,
        depositedInAccountId:
          this.approvalForm.controls.depositedInAccountId.value,
        autoCashback: this.approvalForm.controls.autoCashback.value,
        reasons: this.approvalForm.controls.reasons.value,
      };

      console.log('send obj', sendObj);

      if (sendObj.status != null && sendObj.status == 9) {
        this.commonService
          .putData(environment.approveStep1AgentBalance, sendObj)
          .subscribe(
            (res: any) => {
              if (res.isSuccess === true) {
                if (this.modalTitle === 'Approve') {
                  this.notifyService.showSuccess(
                    'Top-up successfully approved..',
                    'Success'
                  );
                } else {
                  this.notifyService.showSuccess(
                    'Top-up successfully rejected..',
                    'Success'
                  );
                }
                this.agentbalanceList();
                this.modalService.dismissAll();
              } else {
                this.notifyService.showError(res.message, 'Fail');
              }
            },
            () => {
              if (this.modalTitle === 'Approve') {
                this.notifyService.showWarning(
                  'Top-up not approved..',
                  'Fail!'
                );
              } else {
                this.notifyService.showWarning(
                  'Top-up not rejected..',
                  'Fail!'
                );
              }
            }
          );
      } else {
        this.commonService
          .putData(environment.approveAgentBalance_V2, sendObj)
          .subscribe(
            (res: any) => {
              if (res.isSuccess === true) {
                if (this.modalTitle === 'Approve') {
                  this.notifyService.showSuccess(
                    'Top-up successfully approved..',
                    'Success'
                  );
                } else {
                  this.notifyService.showSuccess(
                    'Top-up successfully rejected..',
                    'Success'
                  );
                }
                this.agentbalanceList();
                this.modalService.dismissAll();
              } else {
                this.notifyService.showError(res.message, 'Fail');
              }
            },
            () => {
              if (this.modalTitle === 'Approve') {
                this.notifyService.showWarning(
                  'Top-up not approved..',
                  'Fail!'
                );
              } else {
                this.notifyService.showWarning(
                  'Top-up not rejected..',
                  'Fail!'
                );
              }
            }
          );
      }
    }
  }

  openApprove(content, data) {
    this.topUpAmountWithComma = this.formatNumberWithCommas(data.topupAmount);

    this.bankchargeAdmin = 0;
    console.log(content, '   ', data);
    this.approvalForm.reset();
    this.currentItem = data;
    this.safePdfUrl = this.sanitizer.bypassSecurityTrustResourceUrl(
      this.attachmentLink
    );
    this.topupstatus = data?.statusName ?? "";
    this.topupstatusId = data?.status ?? 1;
    this.adminRemarks = data?.adminRemarks ?? "";
    this.adminReference = data?.referenceAdmin ?? "";
    console.log('Data of current ite :', this.currentItem);
    this.approvalForm.controls.autoCashback.setValue(true);
    this.approvalForm.controls.status.setValue(4);
    this.approvalForm.controls.fromOfPaymentType.setValue(
      data?.fromOfPaymentType?.toString()
    );
    this.approvalForm.controls.depositedInAccountId.setValue(
      data.depositInAccountId
    );
    this.depositType = data?.fromOfPaymentType?.toString();
    //this.approvalForm.controls.status.setValue(3);
    //this.approvalForm.controls.status.setValue(2);
    if (data.fromOfPaymentType === 5 || data.fromOfPaymentType === 6) {
      this.approvalForm.controls.bankCharge.setValue(data.bankChargeAdmin);
      this.approvalForm.controls.topupAmount.setValue(
        data.requestedAmount - data.chargeAmount
      );
    } else {
      this.approvalForm.controls.topupAmount.setValue(data.requestedAmount);
    }
    this.approvalForm.controls.depositedInAccountId.setValue(
      data.depositedAtId
    );
    this.GetInWords(0);
    this.speak();

    this.currentItemBankAccountName =
      this.parseBankInfo(
        this.getBankAccountStringById(
          this.approvalForm.controls.depositedInAccountId.value
        )?.name
      )?.bankAccountInfo ?? '';

    this.currentItemBankAccountNumber =
      this.parseBankInfo(
        this.getBankAccountStringById(
          this.approvalForm.controls.depositedInAccountId.value
        )?.name
      )?.bankAccountNumber ?? '';

    this.modalService
      .open(content, { size: 'xl', backdrop: 'static' })
      .result.then(
        () => { },
        () => { }
      );

    // if (data.chargeAmount) {
    this.approvalForm.controls.bankCharge.setValue(data.chargeAmount);
    // }

    if (data.requestedAmount) {
      this.requestedAmountWithComma = this.formatNumberWithCommas(
        data.requestedAmount
      );
    }

    if (data.depositType) {
      this.depositTypeString = data.depositType;
    }
    if (data.chargeAmount) {
      this.bankchargeAdmin = data.chargeAmount;
    }
  }

  onClickTopupHistoryLog(data) {
    localStorage.setItem('topUpLogHistory', JSON.stringify(data));
    window.open('/apis/topuplog-history', '_blank');
  }

  public viewRecept(data) {
    if (data.status === 4) {
      this.router.navigate(['/accounts/view-recept/' + data.id]).then(() => { });
    }
  }

  calculateTopupAmount(value) {
    if (Number(value) >= 0) {
      const calculatedTopupAmount =
        this.currentItem.requestedAmount - Number(value);
      const roundedAmount = calculatedTopupAmount.toFixed(2);
      this.approvalForm.controls.topupAmount.setValue(Number(roundedAmount));
      this.GetInWords(0);
    }
  }

  exportSearch(event) {
    if (event === undefined) {
      return false;
    }
    const fromDate = this.searchForm.get('fromDate').value;
    const toDate = this.searchForm.get('toDate').value;
    const agentId = this.searchForm.get('agentId').value;
    const zoneId = this.searchForm.get('zoneId').value;
    const accountManagerId = this.searchForm.get('accountManagerId').value;
    const ledgerTnxNumber = this.searchForm.get('ledgerTnxNumber').value;
    const sysTransId = this.searchForm.get('sysTransId').value;
    const dateDiff = this.dateValidation.DateDifference(fromDate, toDate);
    if (!agentId && !zoneId && !accountManagerId && !agentId && !dateDiff && !ledgerTnxNumber && !sysTransId) {
      this.dateValidation.InvalidDateError();
      return false;
    }
    this.fileDownloadExcel(event);
  }

  fileDownloadExcel = (fileName) => {
    this.fromDate = this.searchForm.controls.fromDate.value;
    this.toDate = this.searchForm.controls.toDate.value;
    const agentId = this.searchForm.controls.agentId.value ?? 0;
    const accountManagerId =
      this.searchForm.controls.accountManagerId.value ?? 0;
    const zoneId = this.searchForm.controls.zoneId.value ?? 0;
    const ledgerTnxNumber = this.searchForm.controls.ledgerTnxNumber.value ?? "";
    const sysTransId = this.searchForm.controls.sysTransId.value ?? "";
    let purposeTypeId = this.searchForm.controls.purposeTypeId.value ?? 0;
    let fop = this.searchForm.controls.fopId.value ?? 0;
    const isAdmin = this.receiptType === 2;
    if (this.receiptType === 1) {
      purposeTypeId = 1;
    }
    //console.log(purposeTypeId, isAdmin, this.receiptType, 'alskdfjlsajfdl')
    let status = 1;
    if (this.receiptType === 1 || this.receiptType === 2) {
      status = 4;
      this.statusType = 'Approved';
    }
    if (this.receiptType === 3) {
      status = 3;
      this.statusType = 'Rejected';
    }
    if (this.receiptType === 5) {
      status = 4;
      this.purposeTypeId = 1;
      this.statusType = 'Approved';
    }
    if (this.receiptType === 6) {
      status = 0; // 0 means all type data return
      this.statusType = '';
    }
    if (this.receiptType === 0) {
      this.statusType = 'Requested';
    }
    this.commonService
      .fileDownload(
        environment.agentbalanceListExport_V2 +
        `?type=${fileName}&isDashboardDetails=${this.isDashboardDetails}&purposeTypeId=${purposeTypeId}
      &agentId=${agentId}&pageNumber=${this.pageNo}&pageSize=${this.pageSize}&isAdmin=${isAdmin}
      &status=${status}&fromDate=${this.fromDate}&toDate=${this.toDate}&accountManagerId=${accountManagerId}
      &zoneId=${zoneId}&formOfPaymentId=${fop}&ledgerTnxNumber=${ledgerTnxNumber}&sysTransId=${sysTransId}`
      )
      .subscribe((event: any) => {
        if (
          event !== undefined &&
          event.type === HttpEventType.UploadProgress
        ) {
        } else if (
          event !== undefined &&
          event.type === HttpEventType.Response
        ) {
          if (event.body.type === 'application/json') {
            this.spinner.hide().then(() => { });
            this.notifyService.showWarning(
              'We could not find any data to build ' + fileName + ' File',
              'No Data Found!!'
            );
          } else {
            this.downloadFile(event);
          }
        }
      });
  };
  private downloadFile = (data: HttpResponse<Blob>) => {
    const downloadedFile = new Blob([data.body], { type: data.body.type });
    const a = document.createElement('a');
    a.setAttribute('style', 'display:none;');
    document.body.appendChild(a);
    a.href = URL.createObjectURL(downloadedFile);
    a.download =
      'Topup Report ' + this.datePipe.transform(new Date(), 'dd-MM-yyyy hh:mm');
    a.target = '_blank';
    a.click();
    document.body.removeChild(a);
  };

  ngOnDestroy() {
    this.paramsSubscription.unsubscribe();
  }

  searchCollapse() {
    this.isCollapsed = !this.isCollapsed;
    this.onResize();
  }

  boundMethods() {
    this.searchForm.controls.pageNo.setValue(1);
    if (this.grandTotalApiCallFlag) {
      this.grandTotalApiCallFlag = false;
    }
  }

  GetInWords(value = 0) {
    if (value === 0) {
      value = this.approvalForm.controls.topupAmount.value;
    }
    let valueToReturn = '';
    const million = Math.floor(value / 1000000);
    if (million > 0) {
      value -= million * 1000000;
      valueToReturn += ' ' + million + ' million';
    }
    const thousand = Math.floor(value / 1000);
    if (thousand > 0) {
      value -= thousand * 1000;
      valueToReturn += ' ' + thousand + ' thousand';
    }
    const hundred = Math.floor(value / 100);
    if (hundred > 0) {
      value -= hundred * 100;
      valueToReturn += ' ' + hundred + ' hundred';
    }
    if (value > 0) {
      valueToReturn += ' and ' + this.decimalPipe.transform(value, '1.0-2');
    }

    if (valueToReturn === '') {
      valueToReturn = '0';
    }
    this.inWords = valueToReturn;
    return valueToReturn;
  }

  speak() {
    this.getCashbackAmount();
    if (this.clientInfo.topUpVoiceNotification) {
      responsiveVoice.speak(this.currentItem.topupAmount + ' Taka', 'UK English Female');
    }
  }
  getCashbackAmount() {
    this.cashBackToShow = 0;
    this.cashbackPercentageToShow = 0;
    const topupAmount = this.approvalForm.controls.topupAmount.value;
    const fromOfPaymentType =
      this.approvalForm.controls.fromOfPaymentType.value;
    const agentId = this.currentItem.agentId ?? 0;
    this.commonService
      .getData(
        environment.getApproxCashBackAmount_V2 +
        `?amount=${this.topUpAmountWithComma}&agentId=${agentId}&fromOfPaymentType=${fromOfPaymentType}&tnxNo=${this.currentItem.sysTransId}`
      )
      .subscribe((res: any) => {
        if (res.isSuccess === true) {
          console.log(res.data.amount);
          this.cashBackToShow = res.data.amount;
          this.cashbackPercentageToShow = res.data.percentage;
        }
      });
  }

  doAction(num) {
    if (this.pinForm.controls.adminpin.value === this.adminPin) {
      this.Approve(num);
      this.intendedAction = null;
    } else {
      this.notifyService.showError('Invalid admin pin', 'Error');
    }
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

  open(content, num) {
    let referenceAdmin = '';
    console.log('Balance num');
    if (num === 4) {
      referenceAdmin = this.approvalForm.get('referenceNo').value;
      if (
        referenceAdmin?.trim() == '' ||
        referenceAdmin?.trim() == null ||
        referenceAdmin?.trim() == undefined
      ) {
        return this.notifyService.showWarning(
          'Reference field is mandatory!',
          'Warning'
        );
      }
    }
    const remarks = this.approvalForm.get('remarks').value;
    if (
      remarks?.trim() == '' ||
      remarks?.trim() == null ||
      remarks?.trim() == undefined
    ) {
      return this.notifyService.showWarning(
        'Remarks field is mandatory!',
        'Warning'
      );
    }

    this.pinForm.reset();

    this.intendedAction = num;

    this.modalService
      .open(content, { size: 'xxl', ariaLabelledBy: 'modal-basic-title' })
      .result.then(
        () => { },
        () => { }
      );
  }

  Approve(num: number) {
    this.approvalForm.controls.status.setValue(num);
    if (num == 2 || num == 3) {
      this.approvalForm.controls.referenceNo.setValue(null);
    }
    console.log('Status: ', this.approvalForm.controls.status.value);
    console.log('Num: ', num);
    const sendObj = {
      id: this.currentItem.id,
      status: this.approvalForm.controls.status.value,
      ApprovalAmount: this.currentItem.topupAmount,
      bankChargeAdmin: this.approvalForm.controls.bankCharge.value,
      referenceAdmin: this.approvalForm.controls.referenceNo.value,
      remarksAdmin: this.approvalForm.controls.remarks.value,
      fromOfPaymentType: this.approvalForm.controls.fromOfPaymentType.value,
      depositedInAccountId:
        this.approvalForm.controls.depositedInAccountId.value,
      autoCashback: this.approvalForm.controls.autoCashback.value,
      reasons: this.approvalForm.controls.reasons.value,
    };

    this.commonService
      .postData(environment.topupRequestStatusChange, sendObj)
      .subscribe(
        (res: any) => {
          if (res.isSuccess === true) {
            if (this.modalTitle === 'Approve') {
              this.notifyService.showSuccess(
                'Top-up successfully approved..',
                'Success'
              );
            } else {
              this.notifyService.showSuccess(
                'Top-up Status successfully Changed..',
                'Success'
              );
            }
            this.agentbalanceList();
            this.modalService.dismissAll();
          } else {
            this.notifyService.showError(res.message, 'Fail');
          }
        },
        () => {
          if (this.modalTitle === 'Approve') {
            this.notifyService.showWarning('Top-up not approved..', 'Fail!');
          }
        }
      );
  }

  depositTypeChangeEvent(event) {
    this.depositType = event;
    this.getCashbackAmount();
  }

  getBankAccount() {
    this.commonService
      .getData(environment.BankAccountDropdown)
      .subscribe((res: any) => {
        this.bankAccounts = res;
      });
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

  get attachmentLink() {
    if (this.currentItem && this.currentItem.isAttachmentS3) {
      return this.clientInfo.s3URL + this.currentItem.attachmentFileName;
    } else {
      return (
        environment.baseUrl +
        'wwwroot/Uploads/Agent/' +
        this.currentItem.attachmentFileName
      );
    }
  }

  get numberToWord() {
    let toWordString = toWords(this.currentItem.topupAmount);

    if (toWordString.length > 0) {
      toWordString =
        toWordString.charAt(0).toUpperCase() + toWordString.slice(1) + ' taka';
    }

    return toWordString;
  }

  formatNumberWithCommas(num: number): string {
    console.log(num);
    const roundedNum = num.toFixed(2);

    const parts = roundedNum.split('.');
    parts[0] = parts[0].replace(/\B(?=(\d{3})+(?!\d))/g, ',');

    return parts.join('.');
  }

  getFileExtension(filename: string): string | null {
    const lastDotIndex = filename?.lastIndexOf('.') ?? -1;
    if (lastDotIndex === -1) {
      return null;
    }
    return filename.slice(lastDotIndex + 1);
  }

  parseBankInfo(
    inputString: string
  ): { bankAccountInfo: string; bankAccountNumber: string } | null {
    if (inputString) {
      const openingParenIndex = inputString.indexOf('(');
      if (openingParenIndex === -1) {
        return null;
      }

      const bankAccountInfo = inputString
        .substring(0, openingParenIndex)
        .trim();

      const closingParenIndex = inputString.indexOf(')', openingParenIndex);
      if (closingParenIndex === -1) {
        return null;
      }
      const bankAccountNumber = inputString.substring(
        openingParenIndex + 1,
        closingParenIndex
      );

      return { bankAccountInfo, bankAccountNumber };
    }

    const bankAccountInfo = '';
    const bankAccountNumber = '';

    return { bankAccountInfo, bankAccountNumber };
  }

  getBankAccountStringById(id) {
    return this.bankAccounts.filter((b) => b.id == id)[0];
  }
  ShowMessage(content, status, reason) {
    if (status != null) {
      //this.selectedData[0]=data;
      this.reasonBody = reason;
      this.reasonHeader = status;
      this.modalService
        .open(content, { size: 'm', ariaLabelledBy: 'modal-basic-title' })
        .result.then(
          (result) => { },
          (reason) => { }
        );
    }
  }
  Close(content) {
    this.modalService.dismissAll(content);
  }

  openLogHistory(content, agentName, agenCode, Id) {
    this.topupLoghistoryheader = agentName + '(' + agenCode + ')';
    this.topupLoghistorylist = [];
    this.commonService
      .getData(environment.TopUpRequestLogHistory + `?topUpRequestId=${Id}`)
      .subscribe((res: any) => {
        this.topupLoghistorylist = res.data;
      });

    this.modalService
      .open(content, { size: 'xl', backdrop: 'static', scrollable: true })
      .result.then(
        () => { },
        () => { }
      );
  }

  get adminPinModalTitle(): string {
    if (this.intendedAction) {
      switch (this.intendedAction) {
        case 3:
          return "Enter Admin Pin To Reject This Request";
        case 2:
          return "Enter Admin Pin To Put This Request In Pending";
        case 4:
          return "Enter Admin Pin To Approve This Request";
        default:
          return "Enter Admin Pin";
      }
    }

    return "Enter Admin Pin";
  }

  get adminPinModalCssClass(): string {
    if (this.intendedAction) {
      switch (this.intendedAction) {
        case 3:
          return "apm-reject";
        case 2:
          return "apm-pending";
        case 4:
          return "apm-approve";
        default:
          return "";
      }
    }

    return "";
  }
}
