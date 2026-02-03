import {DatePipe} from '@angular/common';
import {HttpClient} from '@angular/common/http';
import {Component, OnInit} from '@angular/core';
import {FormBuilder, FormGroup} from '@angular/forms';
import {ActivatedRoute, Router} from '@angular/router';
import {NgbModal} from '@ng-bootstrap/ng-bootstrap';
import {CommonService} from 'src/app/shared/service/common.service';
import {ConfirmationService} from 'src/app/shared/service/confirmation.service';
import {environment} from 'src/environments/environment';
import {ClientSettings} from 'src/settings/clientSettings';
import { SubAgentPermissionLogComponent } from './subagentpermission-log/subagentpermission-log/subagentpermission-log.component';

@Component({
  selector: 'app-agentinfo-history',
  templateUrl: './agentinfo-history.component.html',
  styleUrls: ['./agentinfo-history.component.scss']
})
export class AgentinfoHistoryComponent implements OnInit {
  constructor(private route: ActivatedRoute,
              private datePipe: DatePipe,
              private confirmationService: ConfirmationService,
              private formBuilder: FormBuilder,
              private modalService: NgbModal,
              private http: HttpClient,
              private _commonService: CommonService,
              private router: Router,
  ) {
    this.localURL = environment.baseUrl + this.staticURL;
    this.baseApiURL = environment.baseApiURL;
    this.CreateFormInstance();
  }

  public searchControlForm: FormGroup;

  public agentId;
  public fromDate = "";
  public toDate = "";
  public apiuser_list = [];
  public agentMarkupList = [];

  public pageNo: number = 1;
  public pageSize = 30;
  public pageNoSubAgent: number = 1;
  public pageSizeSubAgent = 10;
  totalRecordsSup: number;
  totalRecordsMarkup: number;
  totalSubAgentRecords = 0;
  subAgent: any;
  isShowingSubAgentData = false;

  public staticURL = "wwwroot/Uploads/Agent/";
  public localURL = "";
  clientInfo: any;
  client: ClientSettings = new ClientSettings();

  public searchCount = this.getSearchCountObject();
  public agent_info = {
    code: '',
    name: '',
    address: '',
    currentBalance: 0,
    accountManagerName: '',
    apiUserId: 0,
    tradeLicense: '',
    aviationLicense: '',
    isAVLisenseS3: false,
    isLicenseS3: false
  };
  public baseApiURL = "";
  logHistory = [];
  subAgentList = [];

  ngOnInit(): void {
    this.agentId = this.route.snapshot.paramMap.get('id');
    let splitData = this.agentId.split(',');
    this.agentId = splitData[0];
    this.fromDate = splitData[1];
    this.toDate = splitData[2];

    this.getAgentById(this.agentId);
    this.getAgentStatusHistory(this.agentId);
    this.getSubAgents(this.agentId, true);
    let currentdate = new Date();
    this.toDate = this.datePipe.transform(currentdate, 'yyyy-MM-dd');
    if (this.fromDate != undefined || this.fromDate == '') {
      this.searchControlForm.controls.fromDate.setValue(this.fromDate);
    } else {
      this.searchControlForm.controls.fromDate.setValue(this.toDate);
    }
    this.searchControlForm.controls.toDate.setValue(this.toDate);
    this.onClickSearchButton();

    this.getMarkupByAgent();
    this.clientInfo = this.client.getClientInfo();
  }

  CreateFormInstance() {
    this.searchControlForm = this.formBuilder.group({
      id: [0],
      fromDate: [''],
      toDate: ['',],
    })
  }

  getAgentById(agentId) {
    this._commonService.getData(environment.getAgentById + "/" + agentId).subscribe(
      (res: any) => {
        this.agent_info = res;
        console.log('agent obj ', this.agent_info);
        this.apiuserListBySuplierId();
      },
    );
  }

  getAgentStatusHistory(id) {
    this._commonService.getData(environment.agentInfoStatusLogHistory + "/" + id).subscribe(
      (res: any) => {
        console.log(res)
        this.logHistory = res;
        console.log(this.logHistory)
      },
      (error) => {
        console.log(error)
      }
    );
  }

  getSubAgentStatusHistory(agentId, userId) {
    this._commonService.getData(environment.subAgentInfoStatusLogHistory + `?agentId=${agentId}&userId=${userId}`).subscribe(
      (res: any) => {
        console.log(res)
        this.logHistory = res;
        console.log(this.logHistory)
      },
      (error) => {
        console.log(error)
      }
    );
  }

  onClickSearchButton() {
    this.fromDate = this.searchControlForm.controls.fromDate.value;
    this.toDate = this.searchControlForm.controls.toDate.value;
    this._commonService.getData(environment.agentHistorySearch + `?agentId=${this.agentId}&fromDate=${this.fromDate}&toDate=${this.toDate}`).subscribe(
      (res: any) => {
        this.searchCount = res;
        console.log('search result :', this.searchCount)
      },
      (error) => {
        console.log(error)
      });
  }

  onclickMoreButton(flag) {
    this.fromDate = this.searchControlForm.controls.fromDate.value;
    this.toDate = this.searchControlForm.controls.toDate.value;
    this.router.navigate(['/apis/agentinfo-details/' + this.agentId + "," + this.fromDate + "," + this.toDate + "," + flag]);
  }

  apiuserListBySuplierId() {
    this._commonService.getData(environment.userwisesuplierList
      + `?userId=${this.agent_info.apiUserId}&pageNumber=${this.pageNo}&pageSize=${this.pageSize}`)
      .subscribe((res: any) => {
          this.apiuser_list = res.data;
          this.totalRecordsSup = res.totalRecords;
          console.log('api user list :', this.apiuser_list)
        },
        (error) => {
          console.log(error)
        }
      );
  }

  getMarkupByAgent() {
    this._commonService.getData(environment.defaultMarkupByAgent + "/" + this.agentId + `?pageNumber=${this.pageNo}&pageSize=${this.pageSize}`).subscribe(
      (res: any) => {
        this.agentMarkupList = res.data;
        this.totalRecordsMarkup = res.totalRecords;
      });
  }

  pageChangeEventMarkup(pageNo: number) {
    this.pageNo = pageNo;
    this.getMarkupByAgent();
  }

  pageChangeEventSup(pageNo: number) {
    this.pageNo = pageNo;
    this.apiuserListBySuplierId();
  }

  getSubAgents(id: any, isActive: any) {
    this.totalSubAgentRecords = 0;
    let obj = {
      agentId: id,
      isActive: isActive
    }
    this._commonService.postData(environment.getSubAgentsByAgentId + `?pageNumber=${this.pageNoSubAgent}&pageSize=${this.pageSizeSubAgent}`, obj).subscribe(
      (res: any) => {
        console.log(res)
        this.pageNoSubAgent = res.data.currentPageNumber;
        this.subAgentList = res.data.data;
        this.totalSubAgentRecords = res.data.totalRecords;
        console.log(this.subAgentList)
      });
  }

  pageChangeEventSubAgents(id: number = 0, isActive: boolean = true, pageNo: number) {
    this.pageNoSubAgent = pageNo;
    this.pageSizeSubAgent = 10;
    this.getSubAgents(id, isActive);
  }

  getSubAgentHistoryCount(agentId: number, userId: number) {
    this.fromDate = this.searchControlForm.controls.fromDate.value;
    this.toDate = this.searchControlForm.controls.toDate.value;
    const obj = {
      fromDate: this.fromDate,
      toDate: this.toDate,
      agentId: agentId,
      userId: userId
    };
    this._commonService.postData(environment.subAgentHistorySearch, obj).subscribe(
      (res: any) => {
        this.searchCount = res;
        console.log('sub agent count search result :', this.searchCount)
      },
      (error) => {
        console.log(error)
      });
  }

  viewSubAgentHistory(data) {
    this.subAgent = data;
    this.isShowingSubAgentData = true;
    this.logHistory = [];
    this.searchCount = this.getSearchCountObject();
    this.getSubAgentStatusHistory(this.agentId, data.id);
    this.getSubAgentHistoryCount(this.agentId, data.id);
  }

  getSearchCountObject() {
    return {
      bookingCount: 0,
      loginCount: 0,
      ticketCount: 0,
      salesAmount: 0,
      topupAmount: 0,
      searchCount: 0,
      cancelledTicketCount: 0,
      voidTicketCount: 0,
      refundedTicketCount: 0
    };
  }

  openSubAgentPermissionLogs(data){
    const modalRef = this.modalService.open(SubAgentPermissionLogComponent, {
      size: 'xl',
      backdrop: 'static',
      scrollable: true
    });
    modalRef.componentInstance.data = data;

    modalRef.result.then(() => {
    });
  }
}
