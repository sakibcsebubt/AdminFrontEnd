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
import { ClientSettings } from 'src/settings/clientSettings';


@Component({
  selector: 'app-agent-action',
  templateUrl: './agent-action.component.html',
  styleUrls: ['./agent-action.component.scss']
})
export class AgentActionComponent implements OnInit {

  client: ClientSettings = new ClientSettings();
  clientInfo: any;
  
  public closeResult: string;
  public agentActionList = []

  public agentList = [];
  agentId: any;

  pageNo: number = 1;
  pageSize: number = 10;
  totalRecords: number = 0;

  Log_History = [];
  pageNoLog: number = 1;
  pageSizeLog: number = 10;
  totalRecordLog: number = 0;

  isEdit: string = '0';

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

  pageChangeEventLogHistory(pageNo: number) {
    this.pageNoLog = pageNo;
    this.getAgentRestrictionLogHistory(this.agentId);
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
    this.getAgentActionList();
  }

  createForm() {
    this.AgentCreateForm = this.formBuilder.group({
      agentId: [0, Validators.required],
      onlineDeposit: [0, [Validators.required]],
      sharePnr: [0, Validators.required]
    });

    this.searchForm = this.formBuilder.group({
      agentId: [null]
    });
  }

  getAgentActionList() {
    this.agentActionList = [];
    this.agentId = this.searchForm.controls.agentId.value ?? 0;

    if(this.agentId > 0){
      this.pageNo = 1
    }

    this._commonService.getData(environment.getAgentActionList+'?agentId='+this.agentId+'&pageNumber='+this.pageNo+'&pageSize='+this.pageSize).subscribe(
      (res: any) => {
        this.agentActionList = res.data;
        this.totalRecords = res.totalRecords;
      }
    );
  }

  getAgentList() {
    this._commonService.getData(environment.agentinfoDrpodownList).subscribe(
      (res: any) => {
        this.agentList = res
      }
    );
  }

  onClickAgentAction() {
    const menuObj = {
      agentId: this.AgentCreateForm.controls.agentId.value == null ? 0 : this.AgentCreateForm.controls.agentId.value,
      onlineDeposit: this.AgentCreateForm.controls.onlineDeposit.value === '0' ? false : true,
      sharePnr: this.AgentCreateForm.controls.sharePnr.value === '0' ? false : true,
    };

    if (menuObj.agentId > 0) {
      this._commonService.postData(environment.setAgentAction+'?isEdit='+this.isEdit, menuObj).subscribe(
        (res: any) => {
          if (res === 1) {
            this.notifyService.showSuccess("Update agent successfully", "Thanks!");
            this.getAgentActionList()
            this.AgentCreateForm.reset();
            this.modalService.dismissAll();
          } else if(res === 2) {
            this.notifyService.showWarning("Already exists.", "Failed!");
          }else {
            this.notifyService.showWarning("Failed to update agent.", "Failed!");
          }
        },
        (error) => {
          this.notifyService.showWarning("Failed to update agent.", "Failed!");
          console.log(error);
        }
      );
    }
  }

  getAgentRestrictionLogHistory(agentId) {
    this._commonService.getData(environment.historyAgentRestriction+'?agentId='+agentId+'&pageNumber='+this.pageNoLog+'&pageSize='+this.pageSizeLog).subscribe(
      (res: any) => {
        this.Log_History = res.data;
        this.totalRecordLog = res.totalRecords;
      },
      (error) => {
        console.log(error);
      }
    );
  }

  openAgentRestrictionLogHistory(content, agentId) {
    this.agentId = agentId;
    this.getAgentRestrictionLogHistory(agentId);
    this.modalService.open(content, { size: 'xl', ariaLabelledBy: 'modal-basic-title' }).result.then((result) => {
      this.closeResult = `Closed with: ${result}`;
    }, (reason) => {
      this.closeResult = `Dismissed ${this.getDismissReason(reason)}`;
    });
  }

  openCreateAgentForm(content, val) {
    this.AgentCreateForm.reset();

    if (val > 0) {
      this.isEdit = '1';
      this._commonService.getData(environment.getAgentActionList + '?agentId=' + val).subscribe(
        (res: any) => {

          const agentAction = this.agentActionList.find(a => a.agentId === val);

          if (agentAction) {
            this.AgentCreateForm.patchValue({
              agentId: val,
              onlineDeposit: res.data[0].onlineDeposit === true ? '1' : '0' ,
              sharePnr: res.data[0].sharePnr === true ? '1' : '0' 
            });
          }
        }
      );
    }else{
      this.isEdit = '0';
    }

    this.modalService.open(content, { size: 'md', ariaLabelledBy: 'modal-basic-title' }).result.then((result) => {
      this.closeResult = `Closed with: ${result}`;
    }, (reason) => {
      this.closeResult = `Dismissed ${this.getDismissReason(reason)}`;
    });
}

  private getDismissReason(reason) {
    this.pageNoLog = 1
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
    this.getAgentActionList();
  }

}
