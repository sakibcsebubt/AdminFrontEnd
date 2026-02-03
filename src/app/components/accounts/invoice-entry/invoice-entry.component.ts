import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { CommonService } from 'src/app/shared/service/common.service';
import { NotificationService } from 'src/app/shared/service/notification.service';
import { environment } from 'src/environments/environment';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { ConfirmationService } from 'src/app/shared/service/confirmation.service';
import { ClientSettings } from 'src/settings/clientSettings';

@Component({
  selector: 'app-invoice-entry',
  templateUrl: './invoice-entry.component.html',
  styleUrls: ['./invoice-entry.component.scss']
})
export class InvoiceEntryComponent implements OnInit {

  public journeyTypes = [
    { id: 'One Way', name: 'One Way' },
    { id: 'Round Trip', name: 'Round Trip' },
    { id: 'MultiCity', name: 'Multi City' }
  ];

  public passengerTypes = [
    { id: 'ADT', name: 'ADT' },
    { id: 'CHD', name: 'CHD' },
    { id: 'CNN', name: 'CNN' },
    { id: 'INF', name: 'INF' },
  ];

  public baseForm: FormGroup;
  public invoiceForm: FormGroup;
  public ticketInvoiceForm: FormGroup;
  public paxEntryForm: FormGroup;
  public paxList = [];
  public apiInfoList = [];
  public airportList = [];
  public airlineList = [];
  public agentsList = [];
  public invoiceObj = {};
  public isEdit = false;
  public invId = 0;
  public purposeList = [];
  isTrue = false;
  public massage: string = null;
  public pnrTransHistoryData = [];
  pageNo = 1;
  pageSize = 30;
  totalRecords: number;
  keyword = 'name';
  ticketInvoice = false;
  labelText: string;
  placeHolderText: string;
  public TransactionMode = [
    { id: 'CreditLimit', name: 'Credit Limit(Balance)' },
  ];
  
  clientInfo: any;
  client: ClientSettings = new ClientSettings();
  alreadyLoaded = false;

  constructor(private formBuilder: FormBuilder,
    private router: Router,
    private route: ActivatedRoute,
    private commonService: CommonService,
    private modalService: NgbModal,
    private confirmationService: ConfirmationService,
    private notifyService: NotificationService) {
    this.createForm();
    this.getpurBalTypeList();
  }

  ngOnInit(): void {    
    this.clientInfo = this.client.getClientInfo();
    this.invId = Number(this.route.snapshot.paramMap.get('id') ?? 0);
    this.loadUsers(this.invoiceForm.controls.roleId.value);
    this.getInvoiceById();
  }

  getTransactionHistory() {
    const validationData = {
      pnr: this.invoiceForm.controls.pnr.value??"null",
      ticketNumber: this.invoiceForm.controls.ticketNumbers.value,
      transactionType: 'invoice'
    }
    if(validationData.pnr =='')
      validationData.pnr="null";
    console.log('Validation Data ', validationData)
    this.commonService.getData(environment.getPNRTransactionHistory + `?Pnr=${validationData.pnr}&TicketNumber=${validationData.ticketNumber}&TransactionType=${validationData.transactionType}`).subscribe(
      (res: any) => {
        this.massage = res.item1;
        this.pnrTransHistoryData = res.item2;
        console.log('Transaction History', this.massage, this.pnrTransHistoryData);
      }
    )
  }

  createForm() {
    this.paxEntryForm = this.formBuilder.group({
      name: [null, Validators.required],
      type: [null, Validators.required],
      ticketNo: [null, Validators.required],
      grossBase: [null, Validators.compose([Validators.required, Validators.min(0)])],
      grossTax: [null, Validators.compose([Validators.required, Validators.min(0)])],
      grossAit: [0, Validators.compose([Validators.required, Validators.min(0)])],
      sellingBase: [null, Validators.compose([Validators.required, Validators.min(0)])],
      sellingTax: [null, Validators.compose([Validators.required, Validators.min(0)])],
      sellingAit: [0, Validators.compose([Validators.required, Validators.min(0)])],
    });
    this.baseForm = this.formBuilder.group({
      userId: [null, Validators.required],
      roleId: [2, Validators.required],
      transtype: [null, Validators.required],
    });
    this.invoiceForm = this.formBuilder.group({
      id: [0],
      userId: [null, [Validators.required]],
      ticketNumbers: [''],
      transtype: [''],
      tansactionMode: [null, [Validators.required]],
      pnr: [null],
      uniqueTransID: [null],
      amount: ['', [Validators.required]],
      roleId: [2, [Validators.required]],
      remarks: [null, [Validators.required]],
      reftransid: [''],
      transType: [null, [Validators.required]],
    });
    this.ticketInvoiceForm = this.formBuilder.group({
      id: [0],
      userId: [null, [Validators.required]],
      pnr: [null, [Validators.required]],
      supplierId: [null, [Validators.required]],
      airlineId: [null, [Validators.required]],
      journeyType: [null, [Validators.required]],
      segmentCount: [null, Validators.compose([Validators.required, Validators.min(1)])],
      origin: [null, [Validators.required]],
      destination: [null, [Validators.required]],
      uniqueTransID: [null],
      roleId: [2, [Validators.required]],
      transType: [null, [Validators.required]],
      paxList: [[]]
    });
  }

  // loadUsers() {
  //   if (this.invoiceForm.controls.roleId.value === 2) {
  //     this.TransactionMode = [
  //       {id: 'CreditLimit', name: 'Credit Limit(Balance)'},
  //     ];
  //   } else if (this.invoiceForm.controls.roleId.value === 3) {
  //     this.TransactionMode = [
  //       {id: 'Cash', name: 'Cash'},
  //       {id: 'Cheque', name: 'Cheque'},
  //       {id: 'OnlineBanking', name: 'Online Banking'},
  //       {id: 'MobileBanking', name: 'Mobile Banking'},
  //     ];
  //   } else if (this.invoiceForm.controls.roleId.value === 19) {
  //     this.TransactionMode = [
  //       {id: 'CreditLimit', name: 'Credit Limit(Balance)'},
  //     ];
  //   }
  //   this.commonService.getData(environment.usersbyroleDrpodownList + `?roleId=${this.invoiceForm.controls.roleId.value}`).subscribe(
  //     (res: any) => {
  //       this.agentsList = res;
  //       console.log(this.agentsList);
  //     });
  // }
  loadUsers(roleId: number) {
    if (roleId === 2) {
      this.TransactionMode = [
        { id: 'CreditLimit', name: 'Credit Limit(Balance)' },
      ];
    } else if (roleId === 3) {
      this.TransactionMode = [
        { id: 'Cash', name: 'Cash' },
        { id: 'Cheque', name: 'Cheque' },
        { id: 'OnlineBanking', name: 'Online Banking' },
        { id: 'MobileBanking', name: 'Mobile Banking' },
      ];
    } else if (roleId === 19) {
      this.TransactionMode = [
        { id: 'CreditLimit', name: 'Credit Limit(Balance)' },
      ];
    }
    this.commonService.getData(environment.usersbyroleDrpodownList + `?roleId=${roleId}`).subscribe(
      (res: any) => {
        this.agentsList = res;
        console.log(this.agentsList);
      });
  }


  onSubmitTicketInvoice() {
    console.log(this.ticketInvoiceForm.controls.paxList.value);
    if (this.ticketInvoiceForm.controls.paxList.value.length > 0) {
      this.ticketInvoiceForm.patchValue({
        roleId: this.baseForm.controls.roleId.value,
        transType: this.baseForm.controls.transtype.value,
        userId: this.baseForm.controls.userId.value,
      });
      if (this.ticketInvoiceForm.valid) {
        this.commonService.postData(environment.ticketInvoiceList, this.ticketInvoiceForm.value).subscribe(
          (res: any) => {
            if (res.isSuccess) {
              this.notifyService.showSuccess('Invoice successfully created..', 'Thanks!');
              this.router.navigate(['/accounts/invoice-list/1']);
            } else {
              this.notifyService.showWarning(res.message, 'Fail!');
            }
          },
          (error) => {
            this.notifyService.showWarning('Something Went Wrong.', 'Error');
            console.log(error);
          });
      } else {
        this.notifyService.showWarning('Please fill all the necessary fields', 'Invalid Data');
      }
    } else {
      this.notifyService.showWarning('Please insert pax info', 'Wise Man\'s observation');
    }
  }
isAgentHaultStatus(){
  this.commonService.getData(environment.checkHaultStatusAgentinfo + '/' + this.baseForm.controls.userId.value).subscribe(
    (res: any) => {
      console.log(res);
      if(res.isHaultStatus){
        this.confirmationService.confirm('md', 'Warning', 'This Agent Account is on Halt.','Proceed','Cancel','#ffe6e6')
        .then((confirmed) => {
          if (confirmed) {
            this.onSubmitInvoice();
          }
        })
      }
      else{
        this.onSubmitInvoice();
      }
    },
    (error) => {
      console.log(error);
      this.notifyService.showWarning('Agent not Checked..', 'Fail!');
    }
  );
}

  onSubmitInvoice() {

    this.invoiceForm.patchValue({
      roleId: this.baseForm.controls.roleId.value,
      transType: this.baseForm.controls.transtype.value,
      userId: this.baseForm.controls.userId.value,
    });

    if (this.invoiceForm.valid) {
      const invoiceObj = {
        id: this.invoiceForm.controls.id.value,
        userId: this.baseForm.controls.userId.value,
        ticketNumbers: this.invoiceForm.controls.ticketNumbers.value,
        purpose: this.purposeList.find(x => x.id === this.baseForm.controls.transtype.value).name,
        tansactionMode: this.invoiceForm.controls.tansactionMode.value,
        pnr: this.invoiceForm.controls.pnr.value ?? '',
        uniqueTransID: this.invoiceForm.controls.uniqueTransID.value,
        amount: this.invoiceForm.controls.amount.value,
        purposeId: this.baseForm.controls.transtype.value,
        name: this.purposeList.find(x => x.id === this.baseForm.controls.transtype.value).name,
        reftransid: this.invoiceForm.controls.reftransid.value,
        topupRef: this.invoiceForm.controls.reftransid.value,
        details: this.invoiceForm.controls.remarks.value,
        remarks: this.invoiceForm.controls.remarks.value,
        roleId: this.baseForm.controls.roleId.value,
      };
      console.log('form body for submit form ', invoiceObj);
      if (this.invoiceForm.controls.id.value === 0) {
        this.commonService.postData(environment.invoiceList, invoiceObj).subscribe(
          (res: any) => {
            if (res.isSuccess) {
              this.notifyService.showSuccess('Invoice successfully created..', 'Thanks!');
              this.invoiceForm.reset();
              this.invoiceForm.controls.id.setValue(0);
              this.router.navigate(['/accounts/invoice-list/1']);
            } else {
              this.notifyService.showWarning(res.message, 'Fail!');
            }
          },
          (error) => {
            console.log(error);
          }
        );
      } else {
        this.commonService.putData(environment.invoiceList, invoiceObj).subscribe(
          (res: any) => {
            if (res.isSuccess) {
              this.notifyService.showSuccess('Invoice successfully updated..', 'Thanks!');
              this.invoiceForm.reset();
              this.router.navigate(['/accounts/invoice-list/1']);
            } else {
              this.notifyService.showWarning(res.message, 'Fail!');
            }
          },
          (error) => {
            this.notifyService.showWarning('Invoice not updated..', 'Fail!');
            console.log(error);
          }
        );
      }
    } else {
      this.notifyService.showWarning('Please fill all the necessary fields', 'Invalid Data');
    }
  }

  getInvoiceById() {
    this.commonService.getData(environment.getInvoice + '/' + this.invId).subscribe(
      (res: any) => {
        this.invoiceForm.patchValue(res);
        if (res != null && res.id > 0) {
          this.invoiceForm.controls.id.setValue(res.id);
          this.isEdit = true;
        }
      });
  }

  backToList() {
    this.router.navigate(['/accounts/invoice-list/1']);
  }

  getpurBalTypeList() {
    this.commonService.getData(environment.purBalTypeDropList + `?balancetypeid=0`).subscribe(
      (res: any) => {
        console.log('purpose list :', res);
        this.purposeList = res;
      },
      (error) => {
        console.log(error);
      });
  }

  purposeTypeChangeEvent(event) {
    this.getDataByPurposeId(event);
  }

  getDataByPurposeId(id) {
    this.ticketInvoice = false;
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
    } else if (id === 32) {
      this.isTrue = false;
      this.ticketInvoice = true;
      if (!this.alreadyLoaded) {
        this.getApiInfoList();
        this.getAriPortList();
        this.getAirlineList();
        this.alreadyLoaded = true;
      }
    } else {
      this.isTrue = false;
    }
  }

  AddPax(content) {
    this.modalService.open(content, { size: 'xl', backdrop: 'static', scrollable: true }).result.then(() => {
    }, () => {
    });
  }

  savePaxInfo() {
    const obj = {
      id: this.paxList.length + 1,
      name: this.paxEntryForm.controls.name.value.trim(),
      type: this.paxEntryForm.controls.type.value.trim(),
      ticketNo: this.paxEntryForm.controls.ticketNo.value.trim(),
      grossBase: this.paxEntryForm.controls.grossBase.value,
      grossTax: this.paxEntryForm.controls.grossTax.value,
      grossAit: this.paxEntryForm.controls.grossAit.value,
      sellingBase: this.paxEntryForm.controls.sellingBase.value,
      sellingTax: this.paxEntryForm.controls.sellingTax.value,
      sellingAit: this.paxEntryForm.controls.sellingAit.value,
    };
    this.paxList.push(obj);
    this.paxEntryForm.reset();
    this.paxEntryForm.patchValue({
      grossAit: 0,
      sellingAit: 0
    });
    this.modalService.dismissAll();
    this.ticketInvoiceForm.patchValue({
      paxList: this.paxList
    });
  }

  GrossTaxChanged() {
    this.paxEntryForm.patchValue({
      sellingTax: this.paxEntryForm.controls.grossTax.value
    });
  }

  SellingTaxChanged() {
    this.paxEntryForm.patchValue({
      grossTax: this.paxEntryForm.controls.sellingTax.value
    });
  }

  GrossAitChanged() {
    this.paxEntryForm.patchValue({
      sellingAit: this.paxEntryForm.controls.grossAit.value
    });
  }

  SellingAitChanged() {
    this.paxEntryForm.patchValue({
      grossAit: this.paxEntryForm.controls.sellingAit.value
    });
  }

  PassengerTypeChanged() {
    const currentValue = this.paxEntryForm.controls.type.value?.trim();
    if (currentValue === null || currentValue === undefined) {
      this.paxEntryForm.patchValue({
        grossTax: null,
        grossBase: null,
        sellingBase: null,
        sellingTax: null,
        grossAit: null,
        sellingAit: null,
      });
    } else {
      const valueToSet = this.paxList.find(x => x.type === currentValue);
      if (valueToSet !== undefined && valueToSet !== null) {
        this.paxEntryForm.patchValue({
          grossTax: valueToSet.grossTax,
          sellingTax: valueToSet.sellingTax,
          sellingBase: valueToSet.sellingBase,
          grossBase: valueToSet.grossBase,
          grossAit: valueToSet.grossAit,
          sellingAit: valueToSet.sellingAit,
        });
      }
    }
  }

  RemovePax(id) {
    this.paxList = this.paxList.filter(x => x.id !== id);
    this.ticketInvoiceForm.patchValue({
      paxList: this.paxList
    });
  }

  closePaxModal() {
    this.modalService.dismissAll();
    this.paxEntryForm.reset();
    this.paxEntryForm.patchValue({
      grossAit: 0,
      sellingAit: 0
    });
  }

  getApiInfoList() {
    this.commonService.getData(environment.apiDrpodownList).subscribe(
      (res: any) => {
        this.apiInfoList = res;
      });
  }

  getAriPortList() {
    this.commonService.getData(environment.AirportsDropdown).subscribe(
      (res: any) => {
        this.airportList = res.filter(x => x.id !== 0);
      });
  }

  getAirlineList() {
    this.commonService.getData(environment.airlineListDropdown).subscribe(
      (res: any) => {
        this.airlineList = res;
      });
  }

  SegmentCountChange(value) {
    console.log(value);
    if (Number(value) === 0) {
      this.ticketInvoiceForm.patchValue({
        segmentCount: null
      });
    }
  }
}
