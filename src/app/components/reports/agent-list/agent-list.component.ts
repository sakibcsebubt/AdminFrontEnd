import {DatePipe} from '@angular/common';
import {HttpClient, HttpEventType, HttpResponse} from '@angular/common/http';
import {Component, HostListener, OnInit} from '@angular/core';
import {FormBuilder, FormGroup} from '@angular/forms';
import {ActivatedRoute, Router} from '@angular/router';
import {NgxSpinnerService} from 'ngx-spinner';
import {ToastrService} from 'ngx-toastr';
import {CommonService} from 'src/app/shared/service/common.service';
import {ConfirmationService} from 'src/app/shared/service/confirmation.service';
import {NotificationService} from 'src/app/shared/service/notification.service';
import {environment} from 'src/environments/environment';
import {ClientSettings} from 'src/settings/clientSettings';
import {Subscription} from "rxjs";
import {NgbModal} from "@ng-bootstrap/ng-bootstrap";

@Component({
  selector: 'app-agent-list',
  templateUrl: './agent-list.component.html',
  styleUrls: ['./agent-list.component.scss']
})
export class AgentListComponent implements OnInit {
  paramsSubscription: Subscription;

  @HostListener('document:keydown.enter')
  onDocumentKeydownEnter() {
    this.BoundMethods();
  }

  public searchForm: FormGroup;
  public agentinfoList = [];
  public closeResult: string;
  public agentSettings = [];
  public data = [];
  public agentName = '';
  public agentCode = '';
  public fromDate = '';
  public toDate = '';
  public isCreditEnable = false;
  searchValueChanged = false;
  pageNoChanged = false;
  pageNo = 1;
  pageSize = 30;
  agentwithBalance = false;
  totalRecords: number;
  isPageLoading = false;
  isCollapsed = false;
  public baseApiURL = '';
  public status = '';
  public currentItem;
  totalCurrentBalance = 0;
  totalActiveCredit = 0;
  public staticURL = 'wwwroot/Uploads/Agent/';
  public localURL = '';
  clientInfo: any;
  pageSizeList = [];
  public agentListTotal;
  exportTypeList = [];
  accountManagerList:any=[];
  zoneList=[];
  client: ClientSettings = new ClientSettings();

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

  constructor(private route: ActivatedRoute,
              private confirmationService: ConfirmationService,
              private formBuilder: FormBuilder,
              private modalService: NgbModal,
              private http: HttpClient,
              public commonService: CommonService,
              private router: Router,
              private toastr: ToastrService,
              private notifyService: NotificationService,
              private spiner: NgxSpinnerService,
              private datePipe: DatePipe,) {
    this.createForm();
    this.localURL = environment.baseUrl + this.staticURL;
    this.baseApiURL = environment.baseApiURL;
  }

  createForm() {
    this.searchForm = this.formBuilder.group({
      fromDate: [''],
      toDate: [''],
      agentId: [null],
      pageSize: [30],
      pageNo: [1],
      status: ['Approved'],
      phone: [''],
      email: [''],
      agentName: [''],
      creditType: [0],
      accountManagerId:null,
      zoneId: [null]
    });
  }

  ngOnInit() {
    this.pageSizeList = this.commonService.GetItemPerPage();
    let currentdate = new Date();
    let previousdate = new Date();
    this.fromDate = this.datePipe.transform(previousdate.setDate(previousdate.getDate() - 0), 'yyyy-MM-dd')
    this.toDate = this.datePipe.transform(currentdate, 'yyyy-MM-dd');
    this.searchForm.controls.fromDate.setValue(this.fromDate);
    this.searchForm.controls.toDate.setValue(this.toDate);

    this.getAgentinfoList();
    this.getManagerList();
    this.getAgentList();
    this.getZoneList();
    this.clientInfo = this.client.getClientInfo();
    this.searchForm.valueChanges.subscribe(() => {
      this.searchValueChanged = true;
    });
    this.onResize();
    this.exportTypeList = this.commonService.GetExportType();
  }

  getAgentinfoList(event?: any) {
    if (event === undefined || event === null) {
    } else {
      this.agentwithBalance = event.target.checked;
    }
    let agentId = this.searchForm.controls.agentId.value ?? 0
    let fdate = this.searchForm.controls.fromDate.value ?? '';
    let tdate = this.searchForm.controls.toDate.value ?? '';
    let agentName = this.searchForm.controls.agentName.value ?? '';
    let email = this.searchForm.controls.email.value ?? '';
    let phone = this.searchForm.controls.phone.value ?? '';
    let creditType = this.searchForm.controls.creditType.value ?? 0;
    let accountManagerId = this.searchForm.controls.accountManagerId.value ?? 0;
    this.status = this.searchForm.controls.status.value;
    const zoneId = this.searchForm.controls.zoneId.value ?? 0;
    console.log('page size :', this.searchForm.get('pageSize').value)
    console.log('searchValueChanged :', this.searchValueChanged)
    const pageNoToSend = this.searchValueChanged && !this.pageNoChanged ? 1 : this.searchForm.get('pageNo').value ?? 1;
    console.log('pageNoToSend :', pageNoToSend)
    console.log('pageNoChanged :', this.pageNoChanged)

    const pageSizeToSend = this.searchValueChanged ? this.searchForm.get('pageSize').value ?? 30 : this.pageSize;
    this.searchForm.patchValue({
      pageNo: pageNoToSend
    });

    this.commonService.getData(environment.agentListActive +
      `?agentName=${agentName}&email=${email}&phonNo=${phone}&status=${this.status}&pageNumber=${pageNoToSend}&pageSize=${pageSizeToSend}&agentwithBalance=${this.agentwithBalance}&agentId=${agentId}&dateFrom=${fdate}&dateTo=${tdate}&creditType=${creditType}&accountManagerId=${accountManagerId}&zoneId=${zoneId}`).subscribe(
      (res: any) => {
        this.spiner.hide();
        this.totalCurrentBalance = 0;
        this.totalActiveCredit = 0;
        this.agentinfoList = res.data;
        this.agentListTotal = res.grandTotal;
        this.totalRecords = res.totalRecords;
        this.pageSize = res.pageSize;
        this.pageNo = res.currentPageNumber;

        this.agentinfoList.forEach(item => {
          this.totalCurrentBalance += item.currentBalance ?? 0;
          this.totalActiveCredit += (item.activeCredit ?? 0);
        })
        console.log(this.agentListTotal);
      },
      (error) => {
        this.spiner.hide();
        console.log(error);
      }
    );
    this.pageNoChanged = false;
    this.searchValueChanged = false;
  }

  fileDownloadExcel = (fileName) => {
    let agentId = this.searchForm.controls.agentId.value ?? 0
    let fdate = this.searchForm.controls.fromDate.value ?? '';
    let tdate = this.searchForm.controls.toDate.value ?? '';
    let agentName = this.searchForm.controls.agentName.value ?? '';
    let email = this.searchForm.controls.email.value ?? '';
    let phone = this.searchForm.controls.phone.value ?? '';
    this.status = this.searchForm.controls.status.value;
    let creditType = this.searchForm.controls.creditType.value ?? 0;
    let accountManagerId=this.searchForm.controls.accountManagerId.value ?? 0;
    const zoneId = this.searchForm.controls.zoneId.value ?? 0;
    this.commonService.fileDownload(environment.agentListActiveExcelexport
      + `?type=${fileName}&agentName=${agentName}&email=${email}&phonNo=${phone}&status=${this.status}&pageNumber=${this.pageNo}&pageSize=${this.pageSize}&agentwithBalance=${this.agentwithBalance}&agentId=${agentId}&dateFrom=${fdate}&dateTo=${tdate}&creditType=${creditType}&accountManagerId=${accountManagerId}&zoneId=${zoneId}`).subscribe((event:any) => {
      console.log(event)
      if (event != undefined && event.type === HttpEventType.UploadProgress) {
      } else if (event != undefined && event.type === HttpEventType.Response) {
        if (event.body.type === 'application/json') {
          this.notifyService.showWarning('We could not find any data to build Excel File', 'Under Construction!!')
        } else {
          this.downloadFile(event);
        }
      }
    });
  }

  exportSearch(event) {
    if (event === undefined) {
      return false
    }
    console.log('Event value ', event);
    this.fileDownloadExcel(event);
  }

  private downloadFile = (data: HttpResponse<Blob>) => {
    const downloadedFile = new Blob([data.body], {type: data.body.type});
    const a = document.createElement('a');
    a.setAttribute('style', 'display:none;');
    document.body.appendChild(a);
    a.download = `${this.status ?? 'All'} Agent List ` + this.datePipe.transform(new Date(), 'dd-MM-yyyy hh:mm');
    a.href = URL.createObjectURL(downloadedFile);
    a.target = '_blank';
    a.click();
    document.body.removeChild(a);
  }

  createEvent() {
    localStorage.setItem('rowData', '');
    this.router.navigate(['/apis/agentinfo-entry/Approved']);

  }

  pageChangeEvent(pageNo: number) {
    this.searchForm.patchValue({
      pageNo
    });
    console.log('page no chage', pageNo)
    this.pageNoChanged = true;
    this.getAgentinfoList();
  }

  SetDate(day) {
    this.searchForm.patchValue({
      fromDate: this.datePipe.transform(new Date().setDate(new Date().getDate() - Number(day)), 'yyyy-MM-dd'),
      toDate: this.datePipe.transform(new Date(), 'yyyy-MM-dd')
    });
    this.getAgentinfoList();
  }

  getAgentList() {
    this.commonService.getData(environment.agentinfoAutocompleteList + `?status=${this.status == undefined ? 'Approved' : this.status}`).subscribe(
      (res: any) => {
        this.data = res;
        console.log('agent llist', this.data)
      },
    );
  }

  clearForm() {
    this.searchForm.patchValue({
      fromDate: null,
      toDate: null,
      agentId: null,
      pageNo: 1,
      phone: null,
      email: null,
      agentName: null,
      status: 'All',
      accountManagerId:null,
      pageSize: 30,
      zoneId :null
    })
  }

  searchCollapse() {
    this.isCollapsed = !this.isCollapsed;
    this.onResize();
  }

  public statusTypes = [
    {id: 'Approved', name: 'Approved'},
    {id: 'Requested', name: 'Requested'},
    {id: 'Rejected', name: 'Rejected'},
    {id: 'Active', name: 'Active'},
    {id: 'Inactive', name: 'Inactive'},
    {id: 'All', name: 'All'},
  ]

  onOptionsSelected(data) {
    this.searchForm.controls.status.setValue(data);
  }
  
  onOptionsSelectedAC(data) {
    this.searchForm.controls.accountManagerId.setValue(data);
  }
  BoundMethods() {
    this.getAgentinfoList();
  }
 
  getManagerList() {
    this.commonService.getData(environment.accountmanagerDrpodownList).subscribe(
      (res: any) => {
        this.accountManagerList = res;
      },
    );
  }

  getZoneList() {
    this.commonService
      .getData(environment.getZoneList)
      .subscribe((res: any) => {
        if (res) {
          this.zoneList = res;
          this.zoneList.push({ id: -1, name: 'No Zone' });
        }
      });
  }
}
