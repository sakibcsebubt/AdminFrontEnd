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
  selector: 'app-list-menu',
  templateUrl: './agent-balance-hold.component.html',
  styleUrls: ['./agent-balance-hold.component.scss']
})
export class AgentBalanceHoldComponent implements OnInit {
  client: ClientSettings = new ClientSettings();
  clientInfo: any;

  menuInfo: menulist = new menulist();
  public menus = [];
  public selected = [];
  public pageNo = 1;
  public pageSize = 5;
  public totalRecords = 0;
  public closeResult: string;
  public agentHoldBalanceList = []

  public agentList = [];
  pageNoLog: number = 1;
  agentId: any;
  Log_History = [];
  totalRecorLog: number;
  pageSizeLog = 20;
  FilterMenu = null;
  public actionPermission_list = [];

  public AgentCreateForm: FormGroup;
  public MenuTreeForm: FormGroup;
  public searchForm: FormGroup;
  public parent_menu = null;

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
    this._commonService.GetRoleWiseActionsPermission(this.router.url).subscribe(
      (res: any) => {
        this.actionPermission_list = res;
        console.log('permission', this.actionPermission_list);
      },
      (error) => {
        console.log(error);
        this.actionPermission_list = [];
      }
    );
    this.createForm();
    this.getAgentList();
    this.getAgentBalanceHoldList();
  }

  createForm() {
    this.AgentCreateForm = this.formBuilder.group({
      agentId: [0, Validators.required],
      holdBalance: [0, [Validators.required]],
      reason: [null, [Validators.required]],
    });

    this.searchForm = this.formBuilder.group({
      agentId: [null]
    });
  }

  customEvent(event,id, balance) {
    switch ( event) {
        case 'statusEvent':
          this.StatusChange(id, balance);
          break;
    }
  }

  StatusChange(id, balance){
    console.log("hi"+id)
      this.confirmationService.confirm('md','Are you sure?', 'Want to add TK/='+ balance + ' to main balance')
      .then((confirmed) => {
        if(confirmed){
          this._commonService.putData(environment.unlockAgentHoldBalance+"/"+id, null).subscribe(
            (res: any) => {
              if(res === 1){
                this.notifyService.showSuccess("Balance successfully added..","Thanks!");
                this.getAgentBalanceHoldList();
              }else{
                this.notifyService.showWarning("Failed to hold balance.", "Failed!");
              }
              
            },
            (error) => {
              console.log(error);
              this.notifyService.showWarning("Balance not added","Fail!");
            }
          );
        }
      })
      .catch(() =>
      {});
  }


  clearParentMenu() {
    // Clear the input field
    this.searchForm.get('parentMenu')?.reset();
  }

  getAgentBalanceHoldList() {
    var agentId = this.searchForm.controls.agentId.value ?? 0;
    this._commonService.getData(environment.getAgentHoldBalance+'?agentId='+agentId+'&pageNumber='+this.pageNo+'&pageSize='+this.pageSize).subscribe(
      (res: any) => {
        this.agentHoldBalanceList = res.data;
        this.totalRecords = res.grandTotal;
      }
    );
  }

  getAgentList() {
    this._commonService.getData(environment.agentinfoDrpodownList).subscribe(
      (res: any) => {
        this.agentList = res;
      }
    );
  }

  onClickBalanceHold() {
    const menuObj = {
      agentId: this.AgentCreateForm.controls.agentId.value == null ? 0 : this.AgentCreateForm.controls.agentId.value,
      reason: this.AgentCreateForm.controls.reason.value,
      holdBalance: this.AgentCreateForm.controls.holdBalance.value,
    };

    if (menuObj.agentId > 0) {
      this._commonService.postData(environment.createAgentHoldBalance, menuObj).subscribe(
        (res: any) => {
          console.log('menu response :', res);
          if (res === 1) {
            this.notifyService.showSuccess("Balance hold successfully", "Thanks!");
            this.getAgentBalanceHoldList()
            this.AgentCreateForm.reset();
            this.modalService.dismissAll();
          } else {
            this.notifyService.showWarning("Failed to hold balance.", "Failed!");
          }
        },
        (error) => {
          this.notifyService.showWarning("Failed to hold balance.", "Failed!");
          console.log(error);
        }
      );
    }
  }

  openCreateAgentForm(content) {
    this.AgentCreateForm.reset();
    this.modalService.open(content, { size: 'md', ariaLabelledBy: 'modal-basic-title' }).result.then((result) => {
      this.closeResult = `Closed with: ${result}`;
    }, (reason) => {
      this.closeResult = `Dismissed ${this.getDismissReason(reason)}`;
    });
  }

  private getDismissReason(reason) {
    if (reason === ModalDismissReasons.ESC) {
      return 'by pressing ESC';
    } else if (reason === ModalDismissReasons.BACKDROP_CLICK) {
      return 'by clicking on a backdrop';
    } else {
      return `with: ${reason}`;
    }
  }

  pageChangeEvent(pageNo: number) {
    this.pageNo = pageNo;
    this.getAgentBalanceHoldList();
  }


  pageChangeEventLogHistory(pageNo: number) {
    this.pageNoLog = pageNo;
    this.getMenuStatusLogHistory(this.agentId);
  }

  openMenuStatusLogHistory(content, agentId) {
    this.agentId = agentId;
    this.getMenuStatusLogHistory(agentId);
    this.modalService.open(content, { size: 'xl', ariaLabelledBy: 'modal-basic-title' }).result.then((result) => {
      this.closeResult = `Closed with: ${result}`;
    }, (reason) => {
      this.closeResult = `Dismissed ${this.getDismissReason(reason)}`;
    });
  }

  getMenuStatusLogHistory(agentId) {
    this._commonService.getData(environment.historyAgentHoldBalance+'?agentId='+agentId+'&pageNumber='+this.pageNoLog+'&pageSize='+this.pageSizeLog).subscribe(
      (res: any) => {
        this.Log_History = res.data;
        this.totalRecorLog = res.totalRecords;
      },
      (error) => {
        console.log(error);
      }
    );
  }
}
