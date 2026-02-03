import {HttpClient} from '@angular/common/http';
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
import {ConfirmationService} from 'src/app/shared/service/confirmation.service';
import {NgxSpinnerService} from 'ngx-spinner';
import {ChangeAgentPassComponent} from '../../modals/change-agent-pass/change-agent-pass.component';
import {ChangeAccountNameComponent} from "../../modals/change-account-name/change-account-name.component";
import { ChangeAgentEmailComponent } from '../../modals/change-agent-email/change-agent-email.component';
import { ChangeAgentEmailLogHistoryComponent } from '../../modals/change-agent-email-log-history/change-agent-email-log-history.component';
import { ChangeAgentPassLogHistoryComponent } from '../../modals/change-agent-pass-log-history/change-agent-pass-log-history.component';
import { ChangeNameLogHistoryComponent } from '../../modals/change-name-log-history/change-name-log-history.component';

@Component({
  selector: 'app-agent-password-reset',
  templateUrl: 'agent-password-reset.component.html',
  styleUrls: ['agent-password-reset.component.scss']
})
export class AgentPasswordResetComponent implements OnInit {

  public searchForm: FormGroup;
  client: ClientSettings = new ClientSettings();
  clientInfo: any;
  pageSizeList = [];
  isCollapsed = false;
  agentList = [];
  pageSize = 30;
  pageNo = 1;
  totalRecords = 0;
  changePassId = null;

  @HostListener('window:resize', ['$event'])
  onResize(event: any) {
    setTimeout(() => {
      const style = window.getComputedStyle(document.getElementById('main-page-body'));
      const searchElement = document.getElementById('search');
      const targetDiv = document.getElementById('auto-height');
      if (targetDiv) {
        targetDiv.style.height = searchElement ? `calc(100vh - ${style.marginTop} - ${searchElement.clientHeight}px - 80px)` :
          `calc(100vh - ${style.marginTop} - 80px`;
      }
    }, .5);
  }

  constructor(
              private modalService: NgbModal,
              private formBuilder: FormBuilder,
              private commonService: CommonService,
            ) {
    this.createForm();
  }

  ngOnInit() {
    this.GetAgentList();
    this.clientInfo = this.client.getClientInfo();
    this.pageSizeList = this.commonService.GetItemPerPage();
    this.onResize(null);
  }

  createForm() {
    this.searchForm = this.formBuilder.group({
      value: [null],
      pageSize: [30],
      pageNo: [1],
    });
  }

  GetAgentList() {
    this.commonService.postData(environment.agentPasswordResetList, this.searchForm.value).subscribe(
      (res: any) => {
        this.agentList = res.data.data;
        this.pageNo = res.data.currentPageNumber;
        this.pageSize = res.data.pageSize;
        this.totalRecords = res.data.totalRecords;
      });
  }

  clearForm() {
    this.searchForm.reset();
    this.searchForm.controls.pageSize.setValue(30);
    this.searchForm.controls.pageNo.setValue(1);
  }

  searchCollapse() {
    this.isCollapsed = !this.isCollapsed;
    this.onResize(null);
  }

  search() {
    this.searchForm.controls.pageNo.setValue(1);
    this.GetAgentList();
  }

  pageChangeEvent(pageNo: number) {
    this.searchForm.patchValue({
      pageNo
    });
    this.GetAgentList();
  }

  OnLogoLoadError(id) {
    (document.getElementById(id) as HTMLImageElement).src = 'assets/images/user.png';
  }

  changePass(data){
    const modalRef = this.modalService.open(ChangeAgentPassComponent, {size: 'md', backdrop: 'static', scrollable: true});
    modalRef.componentInstance.title = 'Change Password';
    modalRef.componentInstance.btnOkText = 'Save';
    modalRef.componentInstance.btnCancelText = 'Abort';
    modalRef.componentInstance.data = data;

    modalRef.result.then(result => {
      if (result) {
        this.search();
      }
    });
  }

  changeName(data){
    const modalRef = this.modalService.open(ChangeAccountNameComponent, {size: 'md', backdrop: 'static', scrollable: true});
    modalRef.componentInstance.title = 'Change Account Name';
    modalRef.componentInstance.btnOkText = 'Save';
    modalRef.componentInstance.btnCancelText = 'Abort';
    modalRef.componentInstance.data = data;

    modalRef.result.then(result => {
      if (result) {
        this.search();
      }
    });
  }

  changeEmail(data){
    const modalRef = this.modalService.open(ChangeAgentEmailComponent, {size: 'lg', backdrop: 'static', scrollable: true});
    modalRef.componentInstance.title = 'Change Email';
    modalRef.componentInstance.btnOkText = 'Save';
    modalRef.componentInstance.btnCancelText = 'Abort';
    modalRef.componentInstance.data = data;

    modalRef.result.then(result => {
      if (result) {
        this.search();
      }
    });
  }
  PasswordChangeLogHistory(data)
  {
    const modalRef = this.modalService.open(ChangeAgentPassLogHistoryComponent, {size: 'xl', backdrop: 'static', scrollable: true});
    modalRef.componentInstance.title = 'Password Change Log History';
    modalRef.componentInstance.btnOkText = 'Save';
    modalRef.componentInstance.btnCancelText = 'Abort';
    modalRef.componentInstance.data = data;
    modalRef.result.then(result => {
      if (result) {
        this.search();
      }
    });
  }

  EmailChangeLogHistory(data)
  {
    const modalRef = this.modalService.open(ChangeAgentEmailLogHistoryComponent, {size: 'xl', backdrop: 'static', scrollable: true});
    modalRef.componentInstance.title = 'Email Change Log History';
    modalRef.componentInstance.btnOkText = 'Save';
    modalRef.componentInstance.btnCancelText = 'Abort';
    modalRef.componentInstance.data = data;
    modalRef.result.then(result => {
      if (result) {
        this.search();
      }
    });
  }
  NameChangeLogHistory(data)
  {
      const modalRef = this.modalService.open(ChangeNameLogHistoryComponent, {size: 'xl', backdrop: 'static', scrollable: true});
      modalRef.componentInstance.title = 'Account Name Change Log History';
      modalRef.componentInstance.btnOkText = 'Save';
      modalRef.componentInstance.btnCancelText = 'Abort';
      modalRef.componentInstance.data = data;
      modalRef.result.then(result => {
        if (result) {
          this.search();
        }
      });
  }
}
