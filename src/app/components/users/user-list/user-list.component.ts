import { Component, HostListener, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { CommonService } from 'src/app/shared/service/common.service';
import { ConfirmationService } from 'src/app/shared/service/confirmation.service';
import { NotificationService } from 'src/app/shared/service/notification.service';
import { environment } from 'src/environments/environment';
import { ClientSettings } from 'src/settings/clientSettings';
import { ChangeEmployeePassComponent } from "../../modals/chanage-employee-pass/change-employee-pass.component";
import { History2faComponent } from "./history-2fa/history-2fa.component";
import { ChangeEmployeeOTPDeliveryMethodComponent } from '../../modals/change-employee-otp-delivery-method/changeEmployeeOTPDeliveryMethod.component';
import { UserWhiteIpSettingComponent } from './user-white-ip-setting/user-white-ip-setting.component';
import { User2FAInfoComponent } from './user-2fa-info/user-2fa-info.component';


@Component({
  selector: 'app-user-list',
  templateUrl: './user-list.component.html',
  styleUrls: ['./user-list.component.scss']
})

export class UserListComponent implements OnInit {
  public static allowedForIpSetting = ['techadmin@email.com', 'technonextota@gmail.com'];
  public isIpSettingVisible = false;
  private userEmail = '';

  client: ClientSettings = new ClientSettings();
  clientInfo: any;
  public actionPermission_list = [];
  public usersList = [];
  pageNo = 1;
  pageSize = 30;
  totalRecords: number;
  isCollapsed = true;
  public searchForm: FormGroup;
  public SendMailUserForm: FormGroup;
  public closeResult: string;
  public status = 'B2C-User';
  public roleList = [];
  userId: any;
  pageNoLog = 1;
  pageSizeLog = 30;
  LogHistory = [];
  public userRole = '';
  sendMailTo

  constructor(private confirmationService: ConfirmationService,
    private formBuilder: FormBuilder,
    public commonService: CommonService,
    private router: Router,
    private notifyService: NotificationService,
    private modalService: NgbModal) {
    this.createForm();
    this.getRoleList();
  }

  @HostListener('window:resize', ['$event'])
  onResize() {
    setTimeout(() => {
      const style = window.getComputedStyle(
        document.getElementById('main-page-body')
      );
      const searchElement = document.getElementById('search');
      const targetDiv = document.getElementById('auto-height');
      if (targetDiv) {
        targetDiv.style.height = searchElement
          ? `calc(100vh - ${style.marginTop} - ${searchElement.clientHeight}px - 60px)`
          : `calc(100vh - ${style.marginTop} - 30px`;
      }
    }, 0.5);
  }

  createForm() {
    this.searchForm = this.formBuilder.group({
      roleId: [null],
      email: [null, [Validators.email]]
    });

    this.SendMailUserForm = this.formBuilder.group({
      mailTo: ['', Validators.required],
      subject: ['', Validators.required],
      mailBody: [''],
    });
  }

  ngOnInit() {
    this.userEmail = JSON.parse(localStorage.getItem('authModel'))?.email;
    this.isIpSettingVisible = UserListComponent.allowedForIpSetting.includes(this.userEmail);

    this.clientInfo = this.client.getClientInfo();
    this.userRole = JSON.parse(localStorage.getItem('authModel'))?.role;
    console.log('this.userRole', this.userRole)
    this.getMenuPermissionList();
    this.onResize();
  }

  getRoleList() {
    this.commonService.getData(environment.roleDropdownList).subscribe(
      (res: any) => {
        this.roleList = res
          .filter(x => x.name != 'B2B'
            && x.name != 'B2C'
            && x.name != 'B2C APP'
            && x.name != 'B2B APP')
        if (this.roleList.length > 0) {
          this.searchForm.patchValue({
            roleId: this.roleList[0]?.id
          });
          this.userList();
        }
      });
  }

  getMenuPermissionList() {
    this.commonService.GetRoleWiseActionsPermission(this.router.url).subscribe(
      (res: any) => {
        this.actionPermission_list = res;
      },
      (error) => {
        console.log(error);
        this.actionPermission_list = [];
      }
    );
  }

  userList() {
    this.commonService.getData(environment.allUsers
      + `?roleId=${this.searchForm.controls.roleId.value ?? 0}&email=${this.searchForm.controls.email.value ?? ''}&pageNumber=${this.pageNo}&pageSize=${this.pageSize}`)
      .subscribe((res: any) => {
        this.usersList = res.data;
        this.totalRecords = res.totalRecords;
        this.usersList.forEach(element => {
          element.deliveryMethodToShow = element.otpDeliveryMethod === 1 ? 'Email' : 'SMS';
        });
      });
  }

  createEvent() {
    localStorage.setItem('rowData', '');
    this.router.navigate(['/users/user-entry/' + 1 + '/Add']);
  }

  customEvent(flag, data) {
    switch (flag) {
      case 'editEvent':
        console.log(data, 'data');
        localStorage.setItem('rowData', JSON.stringify(data));
        this.router.navigate(['/users/user-entry/' + 1 + '/Edit']);
        break;
      case 'deleteEvent':
        this.deleteConfirm(data);
        break;
      case 'statusEvent':
        this.UserStatusChange(data);
        break;
      case 'service':
        localStorage.setItem('rowData', JSON.stringify(data));
        this.router.navigate(['/apis/agentinfo-services/' + 'B2C-user,' + data.id]);
        break;
      case 'markup':
        localStorage.setItem('rowData', JSON.stringify(data));
        this.router.navigate(['/apis/defaultmarkup-entry/' + this.status + '/' + data.id]);
        break;
    }
  }

  UserStatusChange(event) {
    if (event.isActive) {
      this.confirmationService.confirm('md', 'Are you sure?', 'Want to Inactive user ' + event.fullName)
        .then((confirmed) => {
          if (confirmed) {
            this.commonService.putData(environment.userStatus + '/' + event.id, null).subscribe(
              () => {
                this.notifyService.showSuccess('User successfully Inactive..', 'Thanks!');
                this.userList();
              },
              () => {
                this.notifyService.showWarning('User not Inactive..', 'Fail!');
              }
            );
          }
        })
        .catch(() => {
        });
    } else {
      this.confirmationService.confirm('md', 'Are you sure?', 'Want to Activated user ' + event.fullName)
        .then((confirmed) => {
          if (confirmed) {
            this.commonService.putData(environment.userStatus + '/' + event.id, null).subscribe(
              () => {
                this.notifyService.showSuccess('User successfully Activated..', 'Thanks!');
                this.userList();
              },
              () => {
                this.notifyService.showWarning('User not Activated..', 'Fail!');
              }
            );
          }
        })
        .catch(() => {
        });
    }
  }

  deleteConfirm(event) {
    this.confirmationService.confirm('md', 'Are you sure?', 'Want to delete ' + event.fullName)
      .then((confirmed) => {
        if (confirmed) {
          this.commonService.putData(environment.deleteUser + '/' + event.id, null).subscribe(
            () => {
              this.notifyService.showSuccess('User successfully deleted..', 'Thanks!');
              this.userList();
            },
            () => {
              this.notifyService.showWarning('User not deleted..', 'Fail!');
            }
          );
        }
      })
      .catch(() => {
      });
  }

  openUserEmailTemplate(content, data) {
    this.sendMailTo = data.email
    this.SendMailUserForm.controls.mailTo.setValue(data.email);
    this.manageModal(content);
  }

  manageModal(content) {
    this.modalService.open(content, { size: 'md', ariaLabelledBy: 'modal-basic-title' }).result.then(() => {
    }, () => {
    });
  }

  changePass(data) {
    const modalRef = this.modalService.open(ChangeEmployeePassComponent, {
      size: 'md',
      backdrop: 'static',
      scrollable: true
    });
    modalRef.componentInstance.title = 'Change Password';
    modalRef.componentInstance.btnOkText = 'Save';
    modalRef.componentInstance.btnCancelText = 'Abort';
    modalRef.componentInstance.data = data;

    modalRef.result.then(() => {
    });
  }

  changeOTPDeliveryMethod(data) {
    const modalRef = this.modalService.open(ChangeEmployeeOTPDeliveryMethodComponent, {
      size: 'lg',
      backdrop: 'static',
      scrollable: true,
    });
    modalRef.componentInstance.title = `Change OTP Delivery Method for ${data.fullName} [${data.roleName}]`;
    modalRef.componentInstance.btnOkText = 'Save';
    modalRef.componentInstance.btnCancelText = 'Abort';
    modalRef.componentInstance.userId = data.id;
    modalRef.componentInstance.deliveryMethod = data.otpDeliveryMethod;

    modalRef.result.then((response) => {
      if (response === true) {
        this.userList();
      }
    });
  }

  onClickMailSend() {
    const mailInfo = {
      toEmail: this.SendMailUserForm.controls.mailTo.value,
      Subject: this.SendMailUserForm.controls.subject.value,
      body: this.SendMailUserForm.controls.mailBody.value,
    };
    this.commonService.postData(environment.userInfoSendMail, mailInfo).subscribe(
      (res: any) => {
        if (res.isSuccess) {
          this.notifyService.showSuccess(res.message, 'Thanks!');
          this.SendMailUserForm.reset();
          this.modalService.dismissAll();
        } else {
          this.notifyService.showWarning(res.message, 'Fail!');
        }
      });
  }

  pageChangeEvent(pageNo: number) {
    this.pageNo = pageNo;
    this.userList();
  }

  openUserInfoStatusLogHistory(content, data) {
    this.userId = data.id;
    this.getUserStatusLogHistory(data.id);
    this.modalService.open(content, { size: 'xl', ariaLabelledBy: 'modal-basic-title' }).result.then(() => {
    }, () => {
    });
  }

  getUserStatusLogHistory(userId) {
    this.commonService.getData(environment.userStatusLogHistory + '/' + userId + '/' + this.pageNoLog + '/' + this.pageSizeLog).subscribe(
      (res: any) => {
        if (res.isSuccess === true) {
          this.LogHistory = res.data.data;
          this.totalRecords = res.data.totalRecords;
        }
        else {
          this.LogHistory = null;
        }
      });
  }

  pageChangeEventLogHistory(pageNo: number) {
    this.pageNoLog = pageNo;
    this.getUserStatusLogHistory(this.userId);
  }

  open2FAHistory(data) {
    const modalRef = this.modalService.open(History2faComponent, {
      size: 'xl',
      backdrop: 'static',
      scrollable: true
    });
    modalRef.componentInstance.data = data;

    modalRef.result.then(() => {
    });
  }

  toggle2FA(data: any) {
    console.log('2FA Toggle: ', data);
    const activeBit = data.is2FAActive ? 0 : 1;
    this.confirmationService
      .confirm('lg', 'Confirm to proceed',
        `Are you sure you want to ${activeBit == 0 ? 'deactivate' : 'activate'} 2FA for ${data.fullName} (${data.email})?`,
        'Confirm', 'Cancel', `${activeBit == 0 ? 'red' : 'green'}`
      )
      .then((confirmed) => {
        if (confirmed) {
          this.commonService.getData(environment.toggle2FAFromAdmin + `?userId=${data.id}`).subscribe(
            (res: any) => {
              if (res.isSuccess) {
                this.notifyService.showSuccess(res.message, 'Success');
                this.userList();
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
    this.confirmationService.confirm('lg', 'Proceed To Confirm', 'You Are About To Force ' + data.fullName + ' To Change Password',
      'Proceed', 'Cancel', 'red')
      .then((confirmed) => {
        if (confirmed === true) {
          this.commonService.getData(environment.setForcePasswordChange + '?userId=' + data.id).subscribe(
            (res: any) => {
              if (res.isSuccess) {
                this.notifyService.showSuccess(res.message, 'Success');
                this.userList();
              }
              else {
                this.notifyService.showError(res.message, 'Fail');
              }
            },
            () => {
              this.notifyService.showError('Something Went Wrong', 'Fail');
            });
        }
      })
  }

  toggleTicketIssue2FA(data) {
    // Toggling
    const activeBit =
      data.isTicketIssue2FAActive && data.isTicketIssue2FAActive === true
        ? 0
        : 1;

    this.confirmationService
      .confirm('md', 'Confirm to proceed', `Are you sure you want to ${activeBit == 0 ? 'deactivate' : 'activate'} ticket issue OTP for this user?`)
      .then((confirmed) => {
        if (confirmed) {
          this.commonService
            .getData(
              environment.ticketIssue2FASetUserConfig +
              `?enableOtp=${activeBit}&userId=${data.id}`
            )
            .subscribe(
              (res: any) => {
                if (res.isSuccess) {
                  this.notifyService.showSuccess(res.message, 'Success');
                  this.userList();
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

  toggleLatLongRequired(data) {
    const activeBit = data.isUserLatLongActive && data.isUserLatLongActive === true ? 0 : 1;
    console.log(data);
    this.confirmationService
      .confirm('lg', 'Confirm to proceed',
        `Are you sure you want to ${activeBit == 0 ? 'deactivate' : 'activate'} Mandatory Location Setting For [${data.roleName}] ${data.fullName}?`,
        'Confirm', 'Cancel', `${activeBit == 0 ? 'red' : 'green'}`
      )
      .then((confirmed) => {
        if (confirmed) {
          this.commonService.getData(environment.latLongSetUserConfig + `?enable=${data.isUserLatLongActive ?? false}&userId=${data.id}`)
            .subscribe(
              (res: any) => {
                if (res.isSuccess) {
                  this.notifyService.showSuccess(res.message, 'Success');
                  this.userList();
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

  clearForm() {
    this.searchForm.reset();
    this.searchForm.patchValue({
      pageSize: 30,
      pageNo: 1,
    });
  }

  toggleWhiteIPRequired(data) {
    const modalRef = this.modalService.open(UserWhiteIpSettingComponent, {
      size: 'lg',
      backdrop: 'static',
      scrollable: true,
    });
    modalRef.componentInstance.user = data;

    modalRef.result.then((response) => {
      if (response === true) {
        this.userList();
      }
    });
  }

  open2FAInfo(data) {
    const modalRef = this.modalService.open(User2FAInfoComponent, {
      size: 'xl',
      backdrop: 'static',
      scrollable: true
    });
    modalRef.componentInstance.pageData = data;
  }
}