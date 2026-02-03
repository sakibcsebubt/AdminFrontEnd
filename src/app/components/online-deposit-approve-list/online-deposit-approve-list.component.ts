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
import { Subscription } from 'rxjs';
import { DataValidationService } from 'src/app/shared/service/data-validation.service';
import { TopupDeleteComponent } from '../modals/topup-delete/topup-delete.component';

declare const responsiveVoice: any;

@Component({
  selector: 'app-online-deposit-approve-list',
  templateUrl: './online-deposit-approve-list.component.html',
  styleUrls: ['./online-deposit-approve-list.component.scss'],
})
export class OnlineDepositApproveListComponent implements OnInit, OnDestroy {
  paramsSubscription: Subscription;

  public searchForm: FormGroup;
  public approvalForm: FormGroup;
  public agentList = [];
  public agentBalanceList = [];
  public statusList = [];
  public toDate = '';
  public fromDate = '';
  public isDashboardDetails = false;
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
  totalRequestedAmount = 0;
  totalBankChargeAdmin = 0;
  totalTopupAmount = 0;
  totalRunningBalance = 0;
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
  cashbackPercentageToShow = 0;

  public depositTypes = [
    { id: '1', name: 'Cheque' },
    { id: '2', name: 'Bank Deposit' },
    { id: '3', name: 'Bank Transfer' },
    { id: '4', name: 'Cash' },
    { id: '5', name: 'BKash' },
    { id: '6', name: 'Nagad' },
    { id: '7', name: 'POS Machine' },
  ];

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
          ? `calc(100vh - ${style.marginTop} - ${searchElement.clientHeight}px - 180px)`
          : `calc(100vh - ${style.marginTop} - 80px`;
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
    private decimalPipe: DecimalPipe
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
      fopId: [8],
    });

    this.searchForm.controls.fopId.disable();
    this.searchForm.controls.fopId.reset();
    this.searchForm.controls.fopId.setValue(8);

    this.approvalForm = this.formBuilder.group({
      id: [0],
      topupAmount: [0, [Validators.required]],
      bankCharge: [0],
      referenceNo: [''],
      status: [null, [Validators.required]],
      remarks: [''],
      fromOfPaymentType: [null],
      depositedInAccountId: [null],
      autoCashback: true,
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
    status = 4; // for online approved list , forcefully status 4
    this.searchForm.patchValue({
      pageNo: pageNoToSend,
    });
    this.commonService
      .getData(
        environment.agentbalanceList +
        `?isDashboardDetails=${this.isDashboardDetails}&purposeTypeId=${purposeTypeId}&agentId=${agentId}&pageNumber=${pageNoToSend}&pageSize=${pageSizeToSend}&isAdmin=${isAdmin}&status=${status}&fromDate=${this.fromDate}&toDate=${this.toDate}&accountManagerId=${accountManagerId}&zoneId=${zoneId}&formOfPaymentId=${fop}`
      )
      .subscribe((res: any) => {
        this.agentBalanceList = res.data;
        console.log('AgentbalnceList', this.agentBalanceList);
        this.agentBalanceListTotal = res.grandTotal;
        this.totalRecords = res.totalRecords;
        this.pageSize = res.pageSize;
        this.pageNo = res.currentPageNumber;
        this.totalRequestedAmount = 0;
        this.totalBankChargeAdmin = 0;
        this.totalRunningBalance = 0;
        this.totalTopupAmount = 0;
        this.agentBalanceList.forEach((item) => {
          this.totalRequestedAmount += item.amount;
          this.totalBankChargeAdmin += item.bankChargeAdmin;
          this.totalTopupAmount += item.topupAmountAdmin;
          this.totalRunningBalance +=  item.runningBalance;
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
      purposeTypeId: null,
      pageSize: 30,
    });
  }

  search() {
    const fromDate = this.searchForm.get('fromDate').value;
    const toDate = this.searchForm.get('toDate').value;
    const agentId = this.searchForm.get('agentId').value;
    const zoneId = this.searchForm.get('zoneId').value;
    const accountManagerId = this.searchForm.get('accountManagerId').value;

    const dateDiff = this.dateValidation.DateDifference(fromDate, toDate);

    if (!agentId && !zoneId && !accountManagerId && !agentId && !dateDiff) {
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
    if (this.checkApprovalStatus > 1) {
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
      };
      this.commonService
        .putData(environment.approveAgentBalance, sendObj)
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
              this.notifyService.showWarning('Top-up not approved..', 'Fail!');
            } else {
              this.notifyService.showWarning('Top-up not rejected..', 'Fail!');
            }
          }
        );
    }
  }

  openApprove(action, content, data) {
    this.approvalForm.reset();
    this.currentItem = data;
    console.log('Data of current ite :', this.currentItem);
    this.modalTitle = action;
    this.approvalForm.controls.autoCashback.setValue(true);
    if (action === 'Approve') {
      this.approvalForm.controls.status.setValue(4);
      this.approvalForm.controls.fromOfPaymentType.setValue(
        data.fromOfPaymentType.toString()
      );
      this.approvalForm.controls.depositedInAccountId.setValue(
        data.depositInAccountId
      );
      this.depositType = data.fromOfPaymentType.toString();
    } else {
      this.approvalForm.controls.status.setValue(3);
    }
    if (data.fromOfPaymentType === 5 || data.fromOfPaymentType === 6) {
      this.approvalForm.controls.bankCharge.setValue(data.bankChargeAdmin);
      this.approvalForm.controls.topupAmount.setValue(
        data.amount - data.bankChargeAdmin
      );
    } else {
      this.approvalForm.controls.topupAmount.setValue(data.amount);
    }
    this.GetInWords(0);
    this.speak();
    this.modalService
      .open(content, { size: 'xl', backdrop: 'static', scrollable: true })
      .result.then(
        () => { },
        () => { }
      );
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
      const calculatedTopupAmount = this.currentItem.amount - Number(value);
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
    const dateDiff = this.dateValidation.DateDifference(fromDate, toDate);
    if (!agentId && !zoneId && !accountManagerId && !agentId && !dateDiff) {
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
    status = 4; // for online approved list , forcefully status 4
    this.commonService
      .fileDownload(
        environment.agentbalanceListExportExcel +
        `?type=${fileName}&isDashboardDetails=${this.isDashboardDetails}&purposeTypeId=${purposeTypeId}&agentId=${agentId}&pageNumber=${this.pageNo}&pageSize=${this.pageSize}&isAdmin=${isAdmin}&status=${status}&fromDate=${this.fromDate}&toDate=${this.toDate}&accountManagerId=${accountManagerId}&zoneId=${zoneId}&formOfPaymentId=${fop}`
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
      'Receipt List ' + this.datePipe.transform(new Date(), 'dd-MM-yyyy hh:mm');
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
      responsiveVoice.speak(this.inWords + ' Taka', 'UK English Female');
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
        `?amount=${topupAmount}&agentId=${agentId}&fromOfPaymentType=${fromOfPaymentType}&tnxNo=${this.currentItem.sysTransId}`
      )
      .subscribe((res: any) => {
        if (res.isSuccess === true) {
          console.log(res.data.amount);
          this.cashBackToShow = res.data.amount;
          this.cashbackPercentageToShow = res.data.percentage;
        }
      });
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
}
