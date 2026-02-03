import {HttpClient, HttpEventType, HttpResponse} from '@angular/common/http';
import {Component, HostListener, OnInit} from '@angular/core';
import {ActivatedRoute, Router} from '@angular/router';
import {ToastrService} from 'ngx-toastr';
import {CommonService} from 'src/app/shared/service/common.service';
import {NotificationService} from 'src/app/shared/service/notification.service';
import {environment} from 'src/environments/environment';
import {FormBuilder, FormGroup} from '@angular/forms';
import {NgbModal} from '@ng-bootstrap/ng-bootstrap';
import {DatePipe} from '@angular/common';
import {ClientSettings} from 'src/settings/clientSettings';
import {NgxSpinnerService} from 'ngx-spinner';
import { DataValidationService } from 'src/app/shared/service/data-validation.service';

@Component({
  selector: 'app-agent-balancehistoryrpt',
  templateUrl: './agent-balancehistoryrpt.component.html',
  styleUrls: ['./agent-balancehistoryrpt.component.scss']
})
export class AgentBalancehistoryrptComponent implements OnInit {
  @HostListener('document:keydown.enter')
  onDocumentKeydownEnter() {
    this.boundMethods();
  }

  client: ClientSettings = new ClientSettings();
  clientInfo: any;

  public reportForm: FormGroup;
  public agentList = [];
  exportTypeList = [];
  public agentbalance_list = []
  public statusList = [];
  public toDate = '';
  public fromDate = "";
  pageNo: number = 1;
  pageSize = 30;
  totalRecords: number;
  isCollapsed: boolean = false;
  isBothView: boolean = false;
  isOnlyReveiptView: boolean = false;
  closeResult = "";
  currentItem;
  public totalRequestAmount = 0;
  public totalTopupAmount = 0;
  public totalGatewayFee = 0;
  public bankChargeAdmin = 0;
  public IsEditable: boolean = false;
  agentId = null;
  pageSizeList = [];
  searchValueChanged = false;
  pageNoChanged = false;
  status = 0;
  grandTotalApiCallFlag = true;
  grandInfo: any;

  constructor(private ngSpinner: NgxSpinnerService, private datePipe: DatePipe,
              private modalService: NgbModal, private route: ActivatedRoute, private http: HttpClient,
              private formBuilder: FormBuilder, private _commonService: CommonService,
              private router: Router, private toastr: ToastrService,
              private notifyService: NotificationService,
              private dateValidation: DataValidationService,
              private commonService: CommonService) {
    this.createForm();
    this.getAgentList();

  }

  ngOnInit(): void {
    this.clientInfo = this.client.getClientInfo();
    this.exportTypeList = this.commonService.GetExportType();
    this.setDate(0);
    this.pageSizeList = this.commonService.GetItemPerPage();
    this.reportForm.valueChanges.subscribe(() => {
      this.searchValueChanged = true;
    });
    this.onResize();

    for (const controlElement in this.reportForm.controls) {
      if (controlElement === 'pageSize' || controlElement === 'pageNo') {
        continue;
      }
      this.reportForm.controls[controlElement].valueChanges.subscribe(() => {
        this.grandTotalApiCallFlag = true;
      });
    }
  }

  createForm() {
    this.reportForm = this.formBuilder.group({
      agentId: [null],
      topupTypeId: [0],
      fromDate: [''],
      toDate: [''],
      isViewReceipt: [false],
      isOnlyReceipt: [false],
      pageSize: [30],
      pageNo: [1]
    })
  }

  getAgentList() {
    this._commonService.getData(environment.agentinfoDrpodownList).subscribe(
      (res: any) => {
        this.agentList = res;
        console.log(this.agentList)
      });
  }

  getReport() {
    const fromDate = this.reportForm.get('fromDate').value;
    const toDate = this.reportForm.get('toDate').value;
    const agentId = this.reportForm.get('agentId').value;

    const dateDiff = this.dateValidation.DateDifference(fromDate, toDate)

    if(!agentId && !dateDiff){
      this.dateValidation.InvalidDateError();
      return false;
    }

    this.fromDate = fromDate;
    this.toDate = toDate;
    this.agentId = agentId;
    const pageNoToSend = this.searchValueChanged && !this.pageNoChanged ? 1 : this.reportForm.get('pageNo').value ?? 1;
    const pageSizeToSend = this.searchValueChanged ? this.reportForm.get('pageSize').value ?? 30 : this.pageSize;
    this.reportForm.patchValue({
      pageNo: pageNoToSend
    });

    this.agentId = this.reportForm.controls.agentId.value ?? 0;
    this.status = this.reportForm.controls.topupTypeId.value ?? 0;
    this.isBothView = this.reportForm.controls.isViewReceipt.value ?? false;
    this.isOnlyReveiptView = this.reportForm.controls.isOnlyReceipt.value ?? false;

    this._commonService.getData(environment.agentbalanceHistory + `?agentId=${this.agentId}&pageNumber=${pageNoToSend}
    &pageSize=${pageSizeToSend}&isBoth=${this.isBothView}&isOnlyReceipt=${this.isOnlyReveiptView}
    &status=${this.status}&fromDate=${this.fromDate}&toDate=${this.toDate}`)
      .subscribe((res: any) => {
        this.totalRequestAmount = 0;
        this.totalTopupAmount = 0;
        this.totalGatewayFee = 0;
        this.bankChargeAdmin = 0
        this.agentbalance_list = res.data;
        this.grandInfo = res.grandTotal;
        this.totalRecords = res.totalRecords;
        this.pageSize = res.pageSize;
        this.pageNo = res.currentPageNumber;
        console.log(this.agentbalance_list)
        this.agentbalance_list.forEach(item => {
          this.totalRequestAmount += item.amount;
          this.totalTopupAmount += item.topupAmountAdmin;
          this.totalGatewayFee += item.gatewayFee;
          this.bankChargeAdmin += item.bankChargeAdmin;
        })
        console.log('Agent balance history: ', res);
        console.log('Agent balance history grand info: ', this.grandInfo);
      });
    this.pageNoChanged = false;
    this.searchValueChanged = false;
  }

  fileDownloadExcel = (exportType) => {
    this.fromDate = this.reportForm.controls.fromDate.value;
    this.toDate = this.reportForm.controls.toDate.value;
    let agentId = this.reportForm.controls.agentId.value ?? 0;
    let status = this.reportForm.controls.topupTypeId.value ?? 0;
    this.isBothView = this.reportForm.controls.isViewReceipt.value ?? false;
    this.isOnlyReveiptView = this.reportForm.controls.isOnlyReceipt.value ?? false;  //`?type=${exportType}`

    this._commonService.fileDownload(environment.excellExportagentbalanceHistory + `?type=${exportType}&agentId=${agentId}&isBoth=${this.isBothView}&isOnlyReceipt=${this.isOnlyReveiptView}&status=${status}&fromDate=${this.fromDate}&toDate=${this.toDate}`).subscribe((event:any) => {
      console.log(event);
      if (event !== undefined && event.type === HttpEventType.UploadProgress) {
        console.log('download in progress');
      } else if (event !== undefined && event.type === HttpEventType.Response) {
        this.downloadFile(event);
      }
      
    });    
  }

  private downloadFile = (data: HttpResponse<Blob>) => {
    const downloadedFile = new Blob([data.body], {type: data.body.type});
    const a = document.createElement('a');
    a.setAttribute('style', 'display:none;');
    document.body.appendChild(a);
    a.href = URL.createObjectURL(downloadedFile);
    a.download = 'Agent balance history ' + this.datePipe.transform(new Date(), 'yyyy-MM-dd hh:mm');
    a.target = '_blank';
    a.click();
    document.body.removeChild(a);
  }

  ChangeStatus(e) {
    if (e.currentTarget.checked) {
      this.reportForm.controls.topupTypeId.setValue(4);
      this.IsEditable = false;
    } else {
      this.reportForm.controls.topupTypeId.setValue(0);
      this.IsEditable = false;
    }
    this.reportForm.controls.isOnlyReceipt.setValue(false);
  }

  ChangeStatusOnlyReceive(e) {
    if (e.currentTarget.checked) {
      this.reportForm.controls.topupTypeId.setValue(4);
      this.IsEditable = true;
    } else {
      this.reportForm.controls.topupTypeId.setValue(0);
      this.IsEditable = false;
    }
    this.reportForm.controls.isViewReceipt.setValue(false);
  }

  pageChangeEvent(pageNo: number) {
    this.reportForm.patchValue({
      pageNo
    });
    this.pageNoChanged = true;
    this.getReport();
  }

  clearForm() {
    // this.agentBalanceList = [];
    this.reportForm.reset();
    this.reportForm.controls.pageSize.setValue(30);

  }

  search() {
    this.getReport()
  }

  public TopupTypes = [
    {id: 0, name: 'All'},
    {id: 4, name: 'Approved'},
    {id: 3, name: 'Rejected'},
  ]

  getAgentName() {
    return this.agentList.find(x => x.id === this.agentId)?.name;
  }

  searchCollapse() {
    this.isCollapsed = !this.isCollapsed;
    this.onResize();
  }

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

  setDate(day) {
    const tempFromDate = this.datePipe.transform(new Date().setDate(new Date().getDate() - Number(day)), 'yyyy-MM-dd');
    const tempToDate = this.datePipe.transform(new Date(), 'yyyy-MM-dd');
    if (tempFromDate != this.reportForm.controls.fromDate.value || tempToDate != this.reportForm.controls.toDate.value) {
      this.reportForm.patchValue({
        fromDate: this.datePipe.transform(new Date().setDate(new Date().getDate() - Number(day)), 'yyyy-MM-dd'),
        toDate: this.datePipe.transform(new Date(), 'yyyy-MM-dd')
      });
    }
    this.reportForm.controls.pageNo.setValue(1);
    this.boundMethods();
  }

  boundMethods() {
    this.getReport();
    if (this.grandTotalApiCallFlag) {
      this.grandTotalApiCallFlag = false;
    }
  }

  exportSearch(event) {
    if (event === undefined) {
      return false
    }
    console.log('Event value ', event);
    this.fileDownloadExcel(event);
  }

}
