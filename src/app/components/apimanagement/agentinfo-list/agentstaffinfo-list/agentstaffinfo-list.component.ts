import { Component, Input, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
import { NotificationService } from 'src/app/shared/service/notification.service';
import { CommonService } from 'src/app/shared/service/common.service';
import { environment } from 'src/environments/environment';
import { ClientSettings } from 'src/settings/clientSettings';
import { ConfirmationService } from 'src/app/shared/service/confirmation.service';
import { ChangeEmployeeOTPDeliveryMethodComponent } from 'src/app/components/modals/change-employee-otp-delivery-method/changeEmployeeOTPDeliveryMethod.component';
import { ModalDismissReasons, NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { ChangeAgentPassLogHistoryComponent } from 'src/app/components/modals/change-agent-pass-log-history/change-agent-pass-log-history.component';
import { History2faComponent } from '../history-2fa/history-2fa.component';
import { HistoryOTPMethodChangeComponent } from '../history-otp-method-change/history-otp-method-change.component';
import { HistoryLocationRequiredLogComponent } from '../history-location_required/history-location_required.component';
import { ChangeAgentPassComponent } from 'src/app/components/modals/change-agent-pass/change-agent-pass.component';



@Component({
  selector: 'app-agentstaffinfo-list',
  templateUrl: 'agentstaffinfo-list.component.html',
  styleUrls: ['agentstaffinfo-list.component.scss']
})
export class AgentStaffInfoListComponent implements OnInit {

  clientInfo: any;
  @Input() id: string;
  @Input() btnOkText: string;
  @Input() btnCancelText: string;
  @Input() data: any;
  @Input() dropdownAirlineList: any;
  @Input() cabinClassList: any;
  @Input() existingData: any;
  public agentStaffinfo_list = [];
  public totalRecordsList;
  public pageSizeofStaff;
  public pageNoOfStaff;
  public currentAgentID;
  public currentItem;

  matchedData: any = [];
  public modalForm: FormGroup;
  client: ClientSettings = new ClientSettings();

  constructor(
    private activeModal: NgbActiveModal,
    private formBuilder: FormBuilder,
    private modalService: NgbModal,
    private notifyService: NotificationService,
    private _commonService: CommonService,
    private confirmationService: ConfirmationService,
  ) {
  }

  ngOnInit(): void {
    console.log(this.data);
    this.getAgentStaffList(this.id, 1, 30);
    this.currentAgentID = this.id;
    this.clientInfo = this.client.getClientInfo();
    this.currentItem = this.data;
  }

  getAgentStaffList(agentId, pageNumber, pageSize) {

    this._commonService
      .getData(
        environment.agentStaffinfoPagedList +
        `?agentId=${agentId}&userId=${0}&pageNumber=${pageNumber}&pageSize=${pageSize}`
      )
      .subscribe(
        (res: any) => {
          if (res.isSuccess) {
            this.agentStaffinfo_list = res.data.data;

            this.totalRecordsList = res.data.totalRecords;
            this.pageSizeofStaff = res.data.pageSize;
            this.pageNoOfStaff = res.data.currentPageNumber;
            // this.processAgentListForUploadedFiles();
            this.agentStaffinfo_list.forEach((element) => {
              element.deliveryMethodToShow =
                element.otpDeliveryMethod === 1 ? 'Email' : 'SMS';
              element.isTicketIssue2FAActive = element.isTicketIssue2FAActive
                ? element.isTicketIssue2FAActive
                : false;
            });
          }
        },
        (error) => {
          console.log(error);
        }
      );
    // this.pageNoChanged = false;
    // this.searchValueChanged = false;
  }
  toggle2FA(data) {
    this.confirmationService
      .confirm('md', 'Confirm to proceed', 'Are you sure to do this action?')
      .then((confirmed) => {
        if (confirmed) {
          this._commonService
            .getData(environment.toggle2FAFromAdmin + '?userId=' + data.userId)
            .subscribe(
              (res: any) => {
                if (res.isSuccess) {
                  this.notifyService.showSuccess(res.message, 'Success');
                  this.getAgentStaffList(this.currentAgentID, this.pageNoOfStaff, 30);
                  //this.search();
                } else {
                  this.notifyService.showError(res.message, 'Fail');
                }
              },
              () => {
                this.notifyService.showError('Something Went Wrong', 'Error');
              }
            );
        }
      })
      .catch(() => { });
  }
  changeOTPDeliveryMethod(data) {
    console.log(data);
    const modalRef = this.modalService.open(
      ChangeEmployeeOTPDeliveryMethodComponent,
      {
        size: 'lg',
        backdrop: 'static',
        scrollable: true,
      }
    );
    modalRef.componentInstance.title = `Change OTP Delivery Method for B2B Agency [${data.code}] [${this.currentItem.name}] staff is ${data.apiUserName} `;
    modalRef.componentInstance.btnOkText = 'Save';
    modalRef.componentInstance.btnCancelText = 'Abort';
    modalRef.componentInstance.userId = data.userId;
    modalRef.componentInstance.deliveryMethod = data.otpDeliveryMethod;

    modalRef.result.then((response) => {

      if (response === true) {
        this.getAgentStaffList(this.currentAgentID, this.pageNoOfStaff, 30);
      }
    });
  }
  toggleLatLongRequired(data) {
    const activeBit = data.isUserLatLongActive && data.isUserLatLongActive === true ? 0 : 1;
    console.log(data);
    this.confirmationService
      .confirm('lg', 'Confirm to proceed',
        `Are you sure you want to ${activeBit == 0 ? 'deactivate' : 'activate'} Mandatory Location Setting For B2B Agency[${data.code}] [${this.currentItem.name}] staff is ${data.apiUserName}?`,
        'Confirm', 'Cancel', `${activeBit == 0 ? 'red' : 'green'}`
      )
      .then((confirmed) => {
        if (confirmed) {
          this._commonService.getData(environment.latLongSetUserConfig + `?enable=${data.isUserLatLongActive ?? false}&userId=${data.userId}`)
            .subscribe(
              (res: any) => {
                if (res.isSuccess) {
                  this.notifyService.showSuccess(res.message, 'Success');

                  this.getAgentStaffList(this.currentAgentID, this.pageNoOfStaff, 30);

                } else {
                  this.notifyService.showError(res.message, 'Fail');
                }
              }, () => {
                this.notifyService.showError('Something Went Wrong', 'Error');
              }
            );
        }
      })
      .catch(() => { });
  }
  setForcefullyPassword(data) {
    console.log(data);

    this.confirmationService
      .confirm(
        'lg',
        'Proceed To Confirm',
        'You Are About To Force Agent (' + data.code + ')' + data.apiUserName + ' To Change Password',
        'Proceed',
        'Cancel',
        'red'
      )
      .then((confirmed) => {
        if (confirmed === true) {
          this._commonService
            .getData(
              environment.setForcePasswordChange + '?userId=' + data.userId
            )
            .subscribe(
              (res: any) => {
                if (res.isSuccess) {
                  this.notifyService.showSuccess(res.message, 'Success');

                  this.getAgentStaffList(this.currentAgentID, this.pageNoOfStaff, 30);


                } else {
                  this.notifyService.showError(res.message, 'Fail');
                }
              },
              () => {
                this.notifyService.showError('Something Went Wrong', 'Fail');
              }
            );
        }
      });
  }
  pageChangeEventForStaff(pageNo: number) {


    this.getAgentStaffList(this.currentAgentID, pageNo, 30);
  }
  public decline() {
    this.activeModal.close(false);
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
        //this.search();
      }
    });
  }
  TwoFALogHistory(data) {
    const modalRef = this.modalService.open(History2faComponent, {
      size: 'xl',
      backdrop: 'static',
      scrollable: true,
    });
    modalRef.componentInstance.data = data;

    modalRef.result.then(() => { });
  }
 OTPChangeMethodLogHistory(data) {
    const modalRef = this.modalService.open(HistoryOTPMethodChangeComponent, {
      size: 'xl',
      backdrop: 'static',
      scrollable: true,
    });
    modalRef.componentInstance.data = data;

    modalRef.result.then(() => { });
  }
  LocationRequiredLogHistory(data) {
    const modalRef = this.modalService.open(HistoryLocationRequiredLogComponent, {
      size: 'xl',
      backdrop: 'static',
      scrollable: true,
    });
    modalRef.componentInstance.data = data;

    modalRef.result.then(() => { });
  }
  changePass(data){
    const modalRef = this.modalService.open(ChangeAgentPassComponent, {size: 'md', backdrop: 'static', scrollable: true});
    modalRef.componentInstance.title = 'Change Password';
    modalRef.componentInstance.btnOkText = 'Save';
    modalRef.componentInstance.btnCancelText = 'Abort';
    modalRef.componentInstance.data = data;

    modalRef.result.then(result => {
      if (result) {
        //this.search();
      }
    });
  }
}
