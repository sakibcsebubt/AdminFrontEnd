import { HttpClient } from '@angular/common/http';
import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { CommonService } from 'src/app/shared/service/common.service';
import { NotificationService } from 'src/app/shared/service/notification.service';
import { environment } from 'src/environments/environment';

@Component({
  selector: 'app-agent-balance-deposit',
  templateUrl: './agent-balance-deposit.component.html',
  styleUrls: ['./agent-balance-deposit.component.scss']
})
export class AgentBalanceDepositComponent implements OnInit {
  constructor(private modalService: NgbModal,
    private http: HttpClient,
    private formBuilder: FormBuilder,
    private router: Router,
    private route: ActivatedRoute,
    private commonService: CommonService,
    private notifyService: NotificationService) {
    this.createForm();
    this.createFormPin();
    this.getpurBalTypeList();
  }

  public agentBalanceForm: FormGroup;
  public isEdit = false;
  public agentsList = [];
  public selectedAgentId: number
  public selectedAgentBalance: 0.00
  public closeResult: string;
  public pinForm: FormGroup;
  public adminPin = '';
  public bankAccounts: [];
  public agentBankAccounts: [];
  public depositType = 0;
  public paymentTypeId;
  public topUpAmountAdmin = null;
  public gatewayFee = 0;
  public payableAmount = 0;
  public agentId;
  public purposeList = [];
  public purposeTypeId = 0;
  public currentAgentId: 0;
  isLCCBookingFailed: boolean = false;
  agentStatus = '';
  isTrue = false;
  labelText: string;
  placeHolderText: string;
  public massage: string = null;
  public pnrTransHistoryData = [];
  pageNo = 1;
  pageSize = 30;
  totalRecords: number;
  keyword = 'name';

  public depositTypes = [
    { id: '0', name: 'Select One' },
    { id: '1', name: 'Cheque' },
    { id: '2', name: 'Bank Deposit' },
    { id: '3', name: 'Bank Transfer' },
    { id: '4', name: 'Cash' },
    { id: '5', name: 'BKash' },
    { id: '6', name: 'Nagad' },
    { id: '7', name: 'POS Machine' },
    { id: '8', name: 'Online Deposit' },
  ];
  public paymentTypes = [
    { id: '1', name: 'With Transaction Id' },
    { id: '2', name: 'With Account' }
  ];

  createForm() {
    this.agentBalanceForm = this.formBuilder.group({
      topupAmountAdmin: [0],
      remarks: [''],
      agentId: [null, Validators.required],
      checkNo: [''],
      checkBank: [''],
      checkIssueDate: [''],
      reference: [''],
      depositedInAccountId: [null],
      attachment: [''],
      depositedDate: [''],
      depositedFromAccountId: [null],
      transferDate: [''],
      branchId: [null],
      paymentType: [''],
      transactionId: [''],
      gatewayFee: [0],
      paybletopupAmountAdmin: [0],
      fromOfPaymentType: [null],
      purpose: [1, Validators.required],
      branchName: [null],
      paybleAmount: 0,
      reftransid: [''],
      pnr: [''],
      ticketNumber: [''],
      uniqueTransID: [''],
      isLCCBookingFailed: [false]
    });
  }

  logRequiredFields() {
    const requiredFields = Object.keys(this.agentBalanceForm.controls)
      .filter((controlName) => this.agentBalanceForm.get(controlName).errors?.required);

    console.log('Required fields:', requiredFields);
  }

  createFormPin() {
    this.pinForm = this.formBuilder.group({
      adminpin: ['', Validators.required]
    });
  }

  ngOnInit(): void {
    this.createForm();
    this.getBankAccount();
    this.getApiuserList();
    this.getUserAdminPin();
    this.agentStatus = this.route.snapshot.params.agentstatus;
    this.currentAgentId = this.route.snapshot.params.agentId ?? 0;
    this.getAgentById(this.route.snapshot.params.agentId ?? 0);
    this.agentBalanceForm.reset();
  }

  getApiuserList() {
    this.commonService.getData(environment.agentinfoDrpodownList).subscribe(
      (res: any) => {

        this.agentsList = res;
        console.log(this.agentsList);
      });
  }

  getTransactionHistory() {
    const validationData = {
      pnr: this.agentBalanceForm.controls.pnr.value ?? "null",
      ticketNumber: this.agentBalanceForm.controls.ticketNumber.value,
      transactionType: 'Receipt'
    }
    this.commonService.getData(environment.getPNRTransactionHistory + `?Pnr=${validationData.pnr}&TicketNumber=${validationData.ticketNumber}&TransactionType=${validationData.transactionType}`).subscribe(
      (res: any) => {
        this.massage = res.item1;
        this.pnrTransHistoryData = res.item2;
        console.log('Transaction History', this.massage, this.pnrTransHistoryData);
      }
    )
  }

  getUserAdminPin() {
    this.commonService.getData(environment.adminpinByUser).subscribe(
      (res: any) => {
        console.log('Admin pin :', res);
        this.adminPin = res.pin;
      });
  }

  onSubmit() {
    if (this.pinForm.controls.adminpin.value === this.adminPin) {
      const sendData = {
        agentId: this.selectedAgentId,
        topupAmountAdmin: this.agentBalanceForm.controls.topupAmountAdmin.value,
        remarks: this.agentBalanceForm.controls.remarks.value,
        fromOfPaymentType: this.agentBalanceForm.controls.fromOfPaymentType.value,
        checkNo: this.agentBalanceForm.controls.checkNo.value,
        checkBank: this.agentBalanceForm.controls.checkBank.value,
        checkIssueDate: this.agentBalanceForm.controls.checkIssueDate.value,
        depositedInAccountId: this.agentBalanceForm.controls.depositedInAccountId.value,
        depositedFromAccountId: this.agentBalanceForm.controls.depositedFromAccountId.value,
        depositedDate: this.agentBalanceForm.controls.depositedDate.value,
        transferDate: this.agentBalanceForm.controls.transferDate.value,
        branchId: this.agentBalanceForm.controls.branchId.value,
        paymentType: Number(this.agentBalanceForm.controls.paymentType.value),
        transactionId: this.agentBalanceForm.controls.transactionId.value,
        gatewayFee: this.agentBalanceForm.controls.gatewayFee.value,
        reference: this.agentBalanceForm.controls.reference.value,
        attachment: this.agentBalanceForm.controls.attachment.value,
        purposeTypeId: this.agentBalanceForm.controls.purpose.value,
        purpose: this.purposeList.find(x => x.id === this.agentBalanceForm.controls.purpose.value).name,
        branchName: this.agentBalanceForm.controls.branchName.value,
        TnxNumber: this.agentBalanceForm.controls.reftransid.value,
        pnr: this.agentBalanceForm.controls.pnr.value,
        ticketNumber: this.agentBalanceForm.controls.ticketNumber.value,
        isLCCBookingFailed: this.agentBalanceForm.controls.isLCCBookingFailed.value,
        uniqueTransID: this.agentBalanceForm.controls.uniqueTransID.value
      };
      this.commonService.postData(environment.agentbalanceList, sendData).subscribe(
        (res: any) => {

          if (res.isSuccess) {
            this.notifyService.showSuccess('Agent Balance Deposited successfully..', 'Success');
            this.router.navigate(['/apis/view-receipt-list']).then(() => {
            });
            this.agentId = this.agentBalanceForm.controls.agentId.value;
            this.agentBalanceForm.reset();
            this.selectEvent(this.agentId);
            this.selectedAgentId = 0;
            this.selectedAgentBalance = 0;
            this.agentBalanceForm.controls.agentId.setValue(this.agentId);
            this.agentBalanceForm.controls.purpose.setValue(1);
            this.modalService.dismissAll();
          } else {
            this.notifyService.showWarning(res.message, 'Fail!');
          }
        },
        (error) => {
          console.log(error);
          this.notifyService.showError('Something Went Wrong', 'Error');
        }
      );
    } else {
      this.notifyService.showWarning('Invalid admin pin', 'Invalid Data');
    }
  }

  selectEvent(item) {
    console.log(item);
    if (item !== undefined) {
      this.selectedAgentId = item;
      this.getAgentById(item);
      this.getAgentBankAccount(item);
    } else {
      this.selectedAgentBalance = 0;
    }
  }

  getAgentById(id) {
    console.log('Agent ID: ', id)
    this.commonService.getData(environment.getAgentCurrentBalanceById + `?agentId=${id}`).subscribe(
      (res: any) => {
        console.log('Agent lIst', res);
        this.selectedAgentId = id;//res?.id??0;
        this.selectedAgentBalance = res?.data;
      });
  }

  open(content) {
    this.modalService.open(content, { size: 'xxl', ariaLabelledBy: 'modal-basic-title' }).result
      .then(() => {
      }, () => {
      });
  }

  depositTypeChangeEvent(event) {
    this.resetformvalidation();
    this.gatewayFee = 0;
    this.depositType = event;
    if (this.depositType == 4) {
      this.agentBalanceForm.controls.depositedDate.setValidators([Validators.required]);
    }
    else if (this.depositType == 5) {
      this.agentBalanceForm.controls.paymentType.setValidators([Validators.required]);
    }
    else {

    }
    this.getPaymentGateways();
  }

  resetformvalidation() {
    this.agentBalanceForm.controls.checkNo.clearValidators();
    this.agentBalanceForm.controls.checkBank.clearValidators();
    this.agentBalanceForm.controls.checkIssueDate.clearValidators();
    this.agentBalanceForm.controls.paymentType.clearValidators();
    this.agentBalanceForm.controls.transactionId.clearValidators();
    this.agentBalanceForm.controls.depositedDate.clearValidators();
    this.agentBalanceForm.controls.transferDate.clearValidators();
    this.agentBalanceForm.controls.checkNo.reset();
    this.agentBalanceForm.controls.checkBank.reset();
    this.agentBalanceForm.controls.checkIssueDate.reset();
    this.agentBalanceForm.controls.paymentType.reset();
    this.agentBalanceForm.controls.transactionId.reset();
    this.agentBalanceForm.controls.depositedDate.reset();
    this.agentBalanceForm.controls.transferDate.reset();
  }

  PaymentTypeChangeEvent(event) {
    console.log(this.agentBalanceForm.controls.paymentType.value);

    this.paymentTypeId = event;
    if (this.paymentTypeId === '1') {
      this.agentBalanceForm.get('transactionId').setValidators([Validators.required]);
      this.agentBalanceForm.get('transactionId').reset();
    } else {
      this.agentBalanceForm.get('transactionId').clearValidators();
      this.agentBalanceForm.get('transactionId').reset();
    }
  }

  purposeTypeChangeEvent(event) {
    this.getDataByPurposeId(event);
  }

  getDataByPurposeId(id) {
    if (id !== 3) {
      this.agentBalanceForm.controls.pnr.reset();
      this.agentBalanceForm.controls.ticketNumber.reset();
      this.agentBalanceForm.controls.uniqueTransID.reset();
      this.agentBalanceForm.controls.isLCCBookingFailed.reset();
    }
    if (id === 2) {
      this.isTrue = true;
      this.labelText = 'Reference Receipt Number';
      this.placeHolderText = 'Reference Receipt Number';
    } else if (id === 21 || id === 22 || id === 23 || id === 25) {
      this.isTrue = true;
      this.labelText = 'Ticket Reference  No.';
      this.placeHolderText = 'Ticket Reference  No.';
    } else if (id === 24) {
      this.isTrue = true;
      this.labelText = 'Hotel Service Reference  No.';
      this.placeHolderText = 'Hotel Service Reference  No.';
    } else if (id === 26) {
      this.isTrue = true;
      this.labelText = 'Visa Service Reference  No.';
      this.placeHolderText = 'Visa Service Reference  No.';
    } else if (id === 7 || id === 28) {
      this.isTrue = true;
      this.labelText = 'Top-up Reference  No.';
      this.placeHolderText = 'Top-up Reference  No.';
    } else if (id === 10 || id === 29 || id === 30 || id === 31) {
      this.isTrue = true;
      this.labelText = 'Sales Reference  No.';
      this.placeHolderText = 'Sales Reference  No.';
    } else {
      this.isTrue = false;
      this.agentBalanceForm.controls.reftransid.setValue('');
    }
  }

  /* All purpose List
  1	Topup
  2	Cashback
  3	Refund
  4	Other Addition
  5	Invoice
  6	Reissue Panalty
  7	Bank Charge
  8	Other Deduction
  9	Reverse Payment (Order)
  10	Agency Commision
  11	Agency Balance Adjustment
  12	Reverse Balance
  13	Manual Top-up (Cash+POS+Cheque)
  14	Partial Ammount (Refund)
  15	Hotel Charge Adjustment
  16	Agent Credit Memo
  17	Visa Service Charge Adjustment
  18	Manual Ticket Adjustment
  19	Void Charge Adjustment
  20	Deportee (INAD)- Cash Deposit
  21	Additional Charges-----------------
  22	Re-issue Charge-------------------
  23	Partial Charge-------------
  24	Hotel Package charge
  25	Deportee (INAD)----------------
  26	Visa Service Charge-----------------
  27	Agent Debit Memo
  28	Balance Adujustment
  29	Refund Charge
  30	Void Charge
  31	Manual Ticket
  */


  getBankAccount() {
    this.commonService.getData(environment.BankAccountDropdown).subscribe(
      (res: any) => {
        console.log('bank list :', res);
        this.bankAccounts = res;
      });
  }

  getAgentBankAccount(agentId) {
    this.commonService.getData(environment.AgentBankAccountDropdown + `?agentId=${agentId}`).subscribe(
      (res: any) => {
        console.log('agent bank list :', res);
        this.agentBankAccounts = res;
      });
  }

  getPaymentGateways() {
    const agentId = this.agentBalanceForm.controls.agentId.value ?? 0;
    this.agentBalanceForm.controls.gatewayFee.setValue(0);
    this.commonService.getData(environment.gatewayChargesByAgent_V2 + '/' + agentId).subscribe(
      (res: any) => {
        console.log('gateways list :', res);

        if (this.depositType === 5) {
          this.gatewayFee = res.find(f => f.name === 'Bkash')?.charge ?? 0;
          this.topUpAmountAdmin = this.agentBalanceForm.controls.topupAmountAdmin.value;
          this.payableAmount = ((100 - this.gatewayFee) * this.topUpAmountAdmin) / 100;
          this.agentBalanceForm.controls.gatewayFee.setValue(this.gatewayFee);
          this.agentBalanceForm.controls.paybleAmount.setValue(this.payableAmount);
        }
        if (this.depositType === 7) {
          this.gatewayFee = res.find(f => f.name === 'POS Machine').charge;
          this.agentBalanceForm.controls.gatewayFee.setValue(res.find(f => f.name === 'POS Machine').charge);
        }
        if (this.depositType === 6) {
          this.gatewayFee = res.find(f => f.name === 'Nagad')?.charge ?? 0;
          this.topUpAmountAdmin = this.agentBalanceForm.controls.topupAmountAdmin.value;
          this.payableAmount = ((100 - this.gatewayFee) * this.topUpAmountAdmin) / 100;
          this.agentBalanceForm.controls.gatewayFee.setValue(this.gatewayFee);
          this.agentBalanceForm.controls.paybleAmount.setValue(this.payableAmount);
        }
      });
  }

  backToList() {
    const agentId = this.route.snapshot.params.agentId;
    if (agentId > 0) {
      const agentstatus = this.route.snapshot.params.agentstatus;
      this.router.navigate(['/apis/apiuser-list/' + agentstatus]);
    } else {
      this.router.navigate(['/apis/agentbalance-list/2']);
    }
  }

  getpurBalTypeList() {
    this.commonService.getData(environment.purBalTypeDropList + `?balancetypeid=1`).subscribe(
      (res: any) => {
        console.log('purpose list :', res);
        this.purposeList = res;
      });
  }

  setPayable() {
    this.topUpAmountAdmin = this.agentBalanceForm.controls.topupAmountAdmin.value;
    this.payableAmount = ((100 - this.gatewayFee) * this.topUpAmountAdmin) / 100;
    this.agentBalanceForm.controls.gatewayFee.setValue(this.gatewayFee);
    this.agentBalanceForm.controls.paybleAmount.setValue(this.payableAmount);
  }

  validate(content) {
    this.logRequiredFields();
    if (this.agentBalanceForm.valid) {
      this.open(content);
    } else {
      this.agentBalanceForm.markAllAsTouched();
      this.notifyService.showWarning('Please fill all the required fields', 'Invalid Data');
    }
  }

  onFailedTicketingChange() {
    if (this.agentBalanceForm.controls.isLCCBookingFailed.value) {
      this.agentBalanceForm.get('ticketNumber').setValue(null);
      this.agentBalanceForm.get('pnr').setValue(null);
      this.agentBalanceForm.get('ticketNumber').disable();
      this.agentBalanceForm.get('pnr').disable();
    } else {
      this.agentBalanceForm.get('ticketNumber').enable();
      this.agentBalanceForm.get('pnr').enable();
      this.agentBalanceForm.get('uniqueTransID').setValue(null);
    }
  }

}
