import {HttpClient, HttpEventType, HttpResponse} from '@angular/common/http';
import {Component, OnDestroy, HostListener, OnInit} from '@angular/core';
import {ActivatedRoute, Router} from '@angular/router';
import {CommonService} from 'src/app/shared/service/common.service';
import {NotificationService} from 'src/app/shared/service/notification.service';
import {environment} from 'src/environments/environment';
import {FormBuilder, FormGroup, Validators} from '@angular/forms';
import {NgbModal} from '@ng-bootstrap/ng-bootstrap';
import {DatePipe} from '@angular/common';
import {ConfirmationService} from 'src/app/shared/service/confirmation.service';
import {NgxSpinnerService} from 'ngx-spinner';
import {ClientSettings} from 'src/settings/clientSettings';
import {Subscription} from "rxjs";
import { DataValidationService } from 'src/app/shared/service/data-validation.service';

@Component({
  selector: 'app-agentbalance-list-ft',
  templateUrl: './agentbalance-list-ft.component.html',
  styleUrls: ['./agentbalance-list-ft.component.scss']
})
export class AgentbalanceListFTComponent implements OnInit, OnDestroy {
  paramsSubscription: Subscription;

  @HostListener('document:keydown.enter')
  onDocumentKeydownEnter() {
    this.search();
  }

  public searchForm: FormGroup;
  public approvalForm: FormGroup;
  public agentList = [];
  public agentbalance_list = [];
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
  public staticURL = 'wwwroot/Uploads/Agent/';
  public localURL = '';
  clientInfo: any;
  client: ClientSettings = new ClientSettings();
  totalRequestedAmount = 0;
  totalBankChargeAdmin = 0;
  totalTopupAmount = 0;
  totalRunningBalance = 0;
  pageSizeList = [];
  zoneList=[];
  agentbalanceListTotal;
  grandTotalApiCallFlag = true;

  modalTitle = '';
  statusType: string;
  agentid = null;

  totalCash = 0;
  totalOnline = 0;
  totalCheck = 0;
  totalNagad = 0;
  totalBkash = 0;
  totalIBBL = 0;
  totalCityBank = 0;
  totalGatewayChargeAmount = 0;
  totalCashback = 0;
  isRemoved = 0;
  reportName = "";
  exportTypeList = [];

  @HostListener('window:resize', ['$event'])
  onResize() {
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

  constructor(private datePipe: DatePipe,
              private modalService: NgbModal,
              private route: ActivatedRoute,
              private http: HttpClient,
              private formBuilder: FormBuilder,
              private _commonService: CommonService,
              private router: Router,
              private dateValidation: DataValidationService,
              private notifyService: NotificationService,
              private confirmationService: ConfirmationService,
              private spinner: NgxSpinnerService) {
    this.localURL = environment.baseUrl + this.staticURL;
    this.createForm();

    this.baseApiURL = environment.baseApiURL;
    this.paramsSubscription = this.route.params.subscribe(() => {
      this.pageNo = 1;
      this.receiptType = Number(this.route.snapshot.params.type);
      this.isDashboardDetails = this.receiptType === 5;
      const currentdate = new Date();
      this.toDate = this.datePipe.transform(currentdate, 'yyyy-MM-dd');
      this.searchForm.controls.fromDate.setValue(this.datePipe.transform(new Date().setDate(new Date().getDate() - Number(0)), 'yyyy-MM-dd'));
      this.searchForm.controls.toDate.setValue(this.toDate);
      this.pageNo = 1;
      this.agentbalanceList();
      this.boundMethods();
      this.getZoneList();
    });
    if (localStorage.getItem("topUpStatusType") != null && localStorage.getItem("topUpStatusType") != undefined) {
      const topupStatus = JSON.parse(localStorage.getItem("topUpStatusType"));
      localStorage.removeItem("topUpStatusType");
      this.searchForm.controls.topupStatus.setValue(topupStatus);
    }
  }

  createForm() {
    this.searchForm = this.formBuilder.group({
      agentId: [null],
      fromDate: [null],
      toDate: [null],
      pageSize: [30],
      pageNo: [1],
      topupStatus: [1],
      zoneId: [null]
    });

    this.approvalForm = this.formBuilder.group({
      id: [0],
      topupAmount: [0, [Validators.required]],
      bankCharge: [0],
      referenceNo: [''],
      status: [null, [Validators.required]],
      remarks: [''],
      requestAmount: [0]
    });
  }

  confirm(event, data) {
    console.log(data.id + ',' + event);
  }


  ngOnInit() {
    this.pageSizeList = this._commonService.GetItemPerPage();
    this.exportTypeList = this._commonService.GetExportType();
    this.getAgentList();
    this.statusList = [
      {id: 3, name: 'Reject'},
      {id: 4, name: 'Approve'}
    ];
    this.clientInfo = this.client.getClientInfo();

    this.agentbalanceList();

    this.searchForm.valueChanges.subscribe(() => {
      this.searchValueChanged = true;
    });
    this.onResize();
    for (const controlElement in this.searchForm.controls) {
      if (controlElement === 'pageSize' || controlElement === 'pageNo') {
        continue;
      }
      this.searchForm.controls[controlElement].valueChanges.subscribe(() => {
        this.grandTotalApiCallFlag = true;
      });
    }
    this.boundMethods();
  }

  getAgentList() {
    this._commonService.getData(environment.agentinfoDrpodownList).subscribe(
      (res: any) => {
        this.agentList = res;
        console.log(this.agentList);
      });
  }

  SetDate(day) {
    this.searchForm.patchValue({
      fromDate: this.datePipe.transform(new Date().setDate(new Date().getDate() - Number(day)), 'yyyy-MM-dd'),
      toDate: this.datePipe.transform(new Date(), 'yyyy-MM-dd')
    });
    this.agentbalanceList();
    this.boundMethods();
  }

  public receiptTypeList = [
    {id: 1, name: 'Approved'},
    {id: 3, name: 'Rejected'},
    {id: 0, name: 'Requested'},
    {id: 7, name: 'Deleted'},
    {id: 'c', name: 'Cash back'},
    {id: 6, name: 'All'},
  ]

  topupStatusChangeEvent(event) {
    if (event === undefined) {
      event = 6
    }
    this.receiptType = event;
    this.agentbalance_list = [];
    if (event === 'c') {
      this.router.navigate(['/apis/cashback-list'])
    }

  }

  agentbalanceList() {
    this.fromDate = this.searchForm.controls.fromDate.value;
    this.toDate = this.searchForm.controls.toDate.value;
    const agentId = this.searchForm.controls.agentId.value ?? 0;
    const zoneId = this.searchForm.controls.zoneId.value??0;
    const isAdmin = this.receiptType === 2;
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
      this.statusType = 'Approved';
    }
    if (this.receiptType === 6) {
      status = 0;  // 0 means all type data return
      this.statusType = '';
    }
    if (this.receiptType === 0) {
      this.statusType = 'Requested';
    }
    if (this.receiptType === 7) {
      this.isRemoved = 1;
    } else {
      this.isRemoved = 0;
    }
    const pageNoToSend = this.searchValueChanged && !this.pageNoChanged ? 1 : this.searchForm.get('pageNo').value ?? 1;
    const pageSizeToSend = this.searchValueChanged ? this.searchForm.get('pageSize').value ?? 30 : this.pageSize;

    this.searchForm.patchValue({
      pageNo: pageNoToSend
    });
    this._commonService.getData(environment.agentbalanceList_FT + `?isDashboardDetails=${this.isDashboardDetails}&agentId=${agentId}&pageNumber=${pageNoToSend}&pageSize=${pageSizeToSend}&isAdmin=${isAdmin}&status=${status}&fromDate=${this.fromDate}&toDate=${this.toDate}&isRemoved=${this.isRemoved}&zoneId=${zoneId}`).subscribe(
      (res: any) => {

        this.agentbalance_list = res.data;
        console.log('agentbalance_list', res);
        this.totalRecords = res.totalRecords;
        this.agentbalanceListTotal = res.grandTotal;
        this.pageSize = res.pageSize;
        this.pageNo = res.currentPageNumber;
        console.log(this.agentbalance_list);
        this.totalRequestedAmount = 0;
        this.totalBankChargeAdmin = 0;
        this.totalRunningBalance = 0;
        this.totalTopupAmount = 0;
        this.totalCash = 0;
        this.totalOnline = 0;
        this.totalCheck = 0;
        this.totalNagad = 0;
        this.totalBkash = 0;
        this.totalGatewayChargeAmount = 0;
        this.totalCashback = 0;
        //this.totalCurrentBalance = 0;
        this.agentbalance_list.forEach((item) => {
          if (item.fromOfPaymentTypeId == 4)
            this.totalCash += item.requestAmount;
          else if (item.fromOfPaymentTypeId == 7)
            this.totalOnline += item.requestAmount;
          else if (item.fromOfPaymentTypeId == 1)
            this.totalCheck += item.requestAmount;
          else if (item.fromOfPaymentTypeId == 6)
            this.totalNagad += item.requestAmount;
          else if (item.fromOfPaymentTypeId == 5)
            this.totalBkash += item.requestAmount;
          this.totalRequestedAmount += item.requestAmount;
          this.totalBankChargeAdmin += item.gatewayFee;
          this.totalTopupAmount += item.topupAmount;
          this.totalGatewayChargeAmount += item.gatewayChargeAmount;
          this.totalCashback += item.cashBack;

          //this.totalCurrentBalance += item.currentBalance;
          this.totalRunningBalance += Number(item.bankChargeAdmin > 0 ? item.runningBalance - item.bankChargeAdmin : item.runningBalance);
        });
        console.log(' topup req amount', this.totalRequestedAmount)
        console.log('topup amount', this.totalTopupAmount)
        console.log('bnk crg admin amount', this.totalBankChargeAdmin)
        console.log('topup amount', this.totalTopupAmount)
        console.log('topup amount', this.totalRunningBalance)
        //console.log('current balance', this.totalCurrentBalance)
      },
      (error) => {
        console.log(error);
      }
    );
    this.pageNoChanged = false;
    this.searchValueChanged = false;
  }

  pageChangeEvent(pageNo: number) {
    this.searchForm.patchValue({
      pageNo
    });
    this.pageNoChanged = true;
    this.agentbalanceList();
  }

  // clearForm() {
  //   // this.agentbalance_list = [];
  //   this.searchForm.reset();
  //   const currentdate = ''; // this.datePipe.transform(new Date(), 'yyyy-MM-dd');
  //   this.searchForm.patchValue({
  //     agentId: [null],
  //     fromDate: [currentdate],
  //     toDate: [currentdate]

  //   });
  //   this.searchForm.reset();
  //   this.searchForm.controls.topupStatus.setValue(6);
  //   this.topupStatusChangeEvent(6)
  // }

  clearForm() {
    this.searchForm.reset();
    this.searchForm.patchValue({
      purposeTypeId: 1,
      pageSize: 30
    });
  }

  search() {
    const fromDate = this.searchForm.get('fromDate').value
    const toDate =  this.searchForm.get('toDate').value
    const agentId = this.searchForm.get('agentId').value
    
    const dateDiff = this.dateValidation.DateDifference(fromDate, toDate)

    if(agentId == null && !dateDiff){
      this.dateValidation.InvalidDateError();
      return false;
    }
    this.agentbalanceList();
    this.boundMethods();
  }

  createEvent() {
    localStorage.setItem('rowData', '');
    this.router.navigate(['/apis/agentbalance-deposit/Approved/1']);

  }

  deleteConfirm(data) {
    console.log('TEST1', data);
    this.confirmationService.confirm('md', 'Are you sure?', 'Want to delete ' + data.ftReceiptNo + ' amount: ' + data.topupAmountAdmin)
      .then((confirmed) => {
        if (confirmed) {
          this._commonService.putData(environment.deleteAgentBalance + '/' + data.id + '/' + 'remarks', null).subscribe(
            (res: any) => {
              if (res.isSuccess === true) {
                console.log(res);
                this.notifyService.showSuccess('Agent Balance successfully deleted..', 'Thanks!');
                this.agentbalanceList();
              } else {
                this.notifyService.showWarning(res.message, 'Fail!');
              }
            },
            () => {
              this.notifyService.showWarning('Agent Balance not deleted..', 'Fail!');
            }
          );
        }
      });

  }

  checkReferenceAdmin() {
    const obj = {
      referenceAdmin: this.approvalForm.controls.referenceNo.value,
    };
    this._commonService.postData(environment.checkReferenceAdminexist, obj).subscribe(
      (res: any) => {
        if (res) {
          this.notifyService.showWarning('Reference Already exists. Please try Another', 'Fail!');
        } else {
          this.checkStatus();
        }
      },
      (error) => {
        console.log(error);
      }
    );
  }

  checkStatus() {
    this._commonService.getData(environment.agentbalanceList_FT + '/' + this.currentItem.id).subscribe(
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
    if (this.modalTitle == "Approve" && (this.approvalForm.controls.referenceNo.value == null || this.approvalForm.controls.referenceNo.value == "")) {
      this.notifyService.showWarning('Please type reference..', 'Sorry!');
      return;
    }
    if (this.checkApprovalStatus > 1) {
      this.notifyService.showWarning('Already someone approved/rejected..', 'Sorry!');
      return;
    } else {

      const sendObj = {
        id: this.currentItem.id,
        status: this.approvalForm.controls.status.value,
        topupAmountAdmin: this.approvalForm.controls.topupAmount.value,
        bankChargeAdmin: this.approvalForm.controls.bankCharge.value,
        referenceAdmin: this.approvalForm.controls.referenceNo.value,
        remarksAdmin: this.approvalForm.controls.remarks.value
      };
      this._commonService.putData(environment.approveAgentBalance, sendObj).subscribe(
        (res: any) => {
          console.log(res);
          this.notifyService.showSuccess('Top-up successfully approved..', 'Thanks!');
          this.agentbalanceList();
          this.modalService.dismissAll();
        },
        (error) => {
          console.log(error);
          this.notifyService.showWarning('Top-up not approved..', 'Fail!');
        }
      );
    }
  }

  onClickTopupHistoryLog(data) {
    localStorage.setItem('topUpLogHistory', JSON.stringify(data));
    window.open('/apis/topuplog-history/' + data.agentId, '_blank');
  }

  public viewRecept(data) {
    this.router.navigate(['/accounts/view-recept/' + data.id]);
  }

  calculateTopupAmount(value) {
    this.approvalForm.controls.topupAmount.setValue(this.currentItem.requestAmount - Number(value));
  }

  exportSearch(event) {

    if (event === undefined) {
      return false
    }
    console.log('Event value ', event);
    this.fileDownloadExcel(event);
  }

  fileDownloadExcel = (type) => {
    this.fromDate = this.searchForm.controls.fromDate.value;
    this.toDate = this.searchForm.controls.toDate.value;
    const agentId = this.searchForm.controls.agentId.value ?? 0;
    const zoneId= this.searchForm.controls.zoneId.value??0;
    const isAdmin = this.receiptType === 2;

    const dateDiff = this.dateValidation.DateDifference(this.fromDate, this.toDate)

    if(!dateDiff){
      this.dateValidation.InvalidDateError();
      return;
    }

    let status = 1;
    this.reportName = "TopUp All List";
    if (this.receiptType === 1 || this.receiptType === 2) {
      status = 4;
      this.reportName = "TopUp Approved List";
    }
    if (this.receiptType === 3) {
      status = 3;
      this.reportName = "TopUp Rejected List";
    }
    if (this.receiptType === 5) {
      status = 4;
    }
    if (this.receiptType === 6) {
      status = 0;
      this.reportName = "TopUp All List";
    }
    if (this.receiptType === 7) {
      this.isRemoved = 1;
      this.reportName = "TopUp Deleted List";
    } else {
      this.isRemoved = 0;
    }

    this._commonService.fileDownload(environment.agentbalanceListExportExcel_ft + `?type=${type}&isDashboardDetails=${this.isDashboardDetails}&receiptType=${this.receiptType}&agentId=${agentId}&pageNumber=${this.pageNo}&pageSize=${this.pageSize}&isAdmin=${isAdmin}&status=${status}&fromDate=${this.fromDate}&toDate=${this.toDate}&isRemoved=${this.isRemoved}&zoneId=${zoneId}`).subscribe((event:any) => {
      console.log(event);
      if (event !== undefined && event.type === HttpEventType.UploadProgress) {
        console.log('download in progress');
      } else if (event !== undefined && event.type === HttpEventType.Response) {
        if (event.body.type === 'application/json') {
          this.spinner.hide();
          this.notifyService.showWarning('We could not find any data to build File', 'No Data Found!!')
        } else {
          this.downloadFile(event);
        }
      }
    });
  }

  private downloadFile = (data: HttpResponse<Blob>) => {
    const downloadedFile = new Blob([data.body], {type: data.body.type});
    const a = document.createElement('a');
    a.setAttribute('style', 'display:none;');
    document.body.appendChild(a);
    a.href = URL.createObjectURL(downloadedFile);
    a.download = this.reportName + this.datePipe.transform(new Date(), 'dd-MM-yyyy hh:mm');
    a.target = '_blank';
    a.click();
    document.body.removeChild(a);
  }

  ngOnDestroy(): void {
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
  getZoneList() {
    this._commonService
      .getData(environment.getZoneList)
      .subscribe((res: any) => {
        if (res) {
          this.zoneList = res;
          this.zoneList.push({ id: -1, name: 'No Zone' });
        }
      });
  }

}
