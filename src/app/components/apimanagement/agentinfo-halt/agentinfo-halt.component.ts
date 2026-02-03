import { HttpClient } from '@angular/common/http';
import { Component, HostListener, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { ToastrService } from 'ngx-toastr';
import { CommonService } from 'src/app/shared/service/common.service';
import { ConfirmationService } from 'src/app/shared/service/confirmation.service';
import { NotificationService } from 'src/app/shared/service/notification.service';
import { environment } from 'src/environments/environment';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { NgbModal, ModalDismissReasons } from '@ng-bootstrap/ng-bootstrap';
import { menulist } from '../../menus/menulist';
import { ClientSettings } from 'src/settings/clientSettings';

@Component({
  selector: 'app-agentinfo-hault',
  templateUrl: './agentinfo-halt.component.html',
  styleUrls: ['./agentinfo-halt.component.scss']
})
export class AgentinfoHaltComponent implements OnInit {

  client: ClientSettings = new ClientSettings();
  clientInfo: any;
  public pageNo = 1;
  public pageSize = 10;
  public totalRecords = 0;
  public closeResult: string;
  public haltAgentList = []
  exportTypeList = [];

  public agentList = [];
  agentId: any;


  public AgentCreateForm: FormGroup;
  public searchForm: FormGroup;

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
          ? `calc(100vh - ${style.marginTop} - ${searchElement.clientHeight}px - 210px)`
          : `calc(100vh - ${style.marginTop} - 80px`;
      }
    }, 0.5);
  }

  constructor(private modalService: NgbModal,
    private formBuilder: FormBuilder,
    private confirmationService: ConfirmationService,
    private http: HttpClient,
    public _commonService: CommonService,
    private router: Router,
    private toastr: ToastrService,
    private notifyService: NotificationService) {
    this.createForm();
  }

  ngOnInit() {
    this.clientInfo = this.client.getClientInfo();
    this.createForm();
    this.getAgentList();
    this.getHaltAgentList();
    this.exportTypeList = this._commonService.GetExportType();
  }

  exportSearch(event) {
    if (event === undefined) {
      return false
    } 
    this.fileDownloadExcel(event);
  } 

  fileDownloadExcel = (fileName) => {
    const obj={
      agentId :this.searchForm.controls.agentId?.value ?? 0, 
    } 
    let url = environment.haltAgent_ExcellExport + `?agentId=${obj.agentId}&type=${fileName}&isPageLoading=${false}`;
    this._commonService.nativeDownload(url);
  }

  createForm() {
    this.AgentCreateForm = this.formBuilder.group({
      agentId: [0, Validators.required],
    });

    this.searchForm = this.formBuilder.group({
      agentId: [null]
    });
  }

  getHaltAgentList() {
    this.haltAgentList = [];

    var agentId = this.searchForm.controls.agentId.value ?? 0;
    if(agentId > 0){
      this.pageNo = 1
    }
    this._commonService.getData(environment.getHaltAgentList+'?agentId='+agentId+'&pageNumber='+this.pageNo+'&pageSize='+this.pageSize).subscribe(
      (res: any) => {
        this.haltAgentList = res.data;
        this.totalRecords = res.totalRecords;
      }
    );
  }

  getAgentList() {
    this._commonService.getData(environment.agentinfoAutocompleteList + `?status=Approved&roleId=2`).subscribe(
      (res: any) => {
        this.agentList = res;
      }
    );
  }

  pageChangeEvent(pageNo: number) {
    this.pageNo = pageNo;
    this.getHaltAgentList();
  }       

}
