import { Component, HostListener, OnDestroy, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { ModalDismissReasons, NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { ResponseData } from 'src/app/shared/models/ResponseData';
import { CommonService } from 'src/app/shared/service/common.service';
import { ConfirmationService } from 'src/app/shared/service/confirmation.service';
import { NotificationService } from 'src/app/shared/service/notification.service';
import { environment } from 'src/environments/environment';
import { ClientSettings } from 'src/settings/clientSettings';
import { DatePipe } from '@angular/common';
import { Subscription } from 'rxjs';
import { History2faComponent } from './history-2fa/history-2fa.component';
import { HaltStatusLogsComponent } from './haltstatus-logs/haltstatus-logs.component';
import { AgentUploadedFileView } from './agent-uploaded-file-view/agent-uploaded-file-view.component';
import { ChangeEmployeeOTPDeliveryMethodComponent } from '../../modals/change-employee-otp-delivery-method/changeEmployeeOTPDeliveryMethod.component';
import { DataValidationService } from 'src/app/shared/service/data-validation.service';
import { AgentStaffInfoListComponent } from './agentstaffinfo-list/agentstaffinfo-list.component';
import { User2FAInfoComponent } from '../../users/user-list/user-2fa-info/user-2fa-info.component';
import { HistoryTicketIssueOtpChangeComponent } from './history-ticket-issue-otp-change/history-otp-method-change.component';

@Component({
  selector: 'app-agentinfo-list',
  templateUrl: './agentinfo-list.component.html',
  styleUrls: ['./agentinfo-list.component.scss'],
})
export class AgentinfoListComponent implements OnInit, OnDestroy {
  paramsSubscription: Subscription;

  public actionPermission_list = [];
  public creditForm: FormGroup;
  public SendMailApprovedAgentForm: FormGroup;
  public searchForm: FormGroup;
  public agentinfo_list = [];
  public agentStaffinfo_list = [];
  public totalRecordsList;
  public pageSizeofStaff;
  public pageNoOfStaff;
  public closeResult: string;
  public data = [];
  public agentName = '';
  public agentCode = '';
  public roleId = 2;
  public searchValueChanged = false;
  pageNoChanged = false;
  public isCreditEnable = false;
  pageNo = 1;
  pageSize = 30;
  totalRecords: number;
  isPageLoading = false;
  isCollapsed = false;
  public baseApiURL = '';
  public status = '';
  public currentAgentID;
  public currentItem;
  pageSizeList = [];
  clientInfo: any;
  exportTypeList = [];
  client: ClientSettings = new ClientSettings();
  public fileName = '';
  public grantedClients: string[] = [
    // 'travelchamp',
    'triplover',
    // 'firsttrip'
  ];
  hasAccess: boolean = false;
  uploadedFileLocalUrl: string = environment.baseUrl + 'wwwroot/Uploads/B2B/Registration/';
  zoneList = [];
  accountmanagerList = [];
  // logoLocalUrl: string = this.uploadedFileLocalUrl + 'Logo/';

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
          ? `calc(100vh - ${style.marginTop} - ${searchElement.clientHeight}px - 10px)`
          : `calc(100vh - ${style.marginTop} - 10px`;
      }
    }, 5);
  }

  constructor(
    private route: ActivatedRoute,
    private datePipe: DatePipe,
    private confirmationService: ConfirmationService,
    private formBuilder: FormBuilder,
    private modalService: NgbModal,
    private dateValidation: DataValidationService,
    public _commonService: CommonService,
    private router: Router,
    private notifyService: NotificationService
  ) {
    this.createForm();

    this.baseApiURL = environment.baseApiURL;
    this.paramsSubscription = this.route.params.subscribe(() => {
      this._commonService
        .GetRoleWiseActionsPermission(this.router.url)
        .subscribe(
          (res: any) => {
            this.actionPermission_list = res;
          },
          (error) => {
            console.log(error);
            this.actionPermission_list = [];
          }
        );
      this.status = this.route.snapshot.params.status;
      this.getAgentList();
      this.SetDate(0);
      this.getAgentinfoList();
      this.getZoneList();
      this.getAccountManagerList();
    });
  }

  createForm() {
    this.creditForm = this.formBuilder.group({
      agentId: [0],
      isCreditEnable: [false, [Validators.required]],
      nagotiableCredit: [0, [Validators.required]],
      activeCredit: [0, [Validators.required]],
    });

    this.SendMailApprovedAgentForm = this.formBuilder.group({
      mailTo: ['', Validators.required],
      subject: ['', Validators.required],
      mailBody: [''],
    });

    this.searchForm = this.formBuilder.group({
      creditType: [0],
      agentCode: [null],
      fromDate: [null],
      toDate: [null],
      pageSize: [30],
      pageNo: [1],
      zoneId: [null],
      accountManager: [null],
      email: [null]
    });
  }

  ngOnInit() {
    this._commonService.GetRoleWiseActionsPermission(this.router.url).subscribe(
      (res: any) => {
        this.actionPermission_list = res;
      },
      (error) => {
        console.log(error);
        this.actionPermission_list = [];
      }
    );
    this.clientInfo = this.client.getClientInfo();
    this.pageSizeList = this._commonService.GetItemPerPage();
    this.searchForm.valueChanges.subscribe(() => {
      this.searchValueChanged = true;
    });
    // this.SetDate(6);
    // this.getAgentinfoList();
    this.getAgentList();
    this.hasAccess = this.getAgentAccess(this.clientInfo.companyName);
    this.onResize();
    this.exportTypeList = this._commonService.GetExportType();
  }

  search() {
    this.pageNo = 1;
    this.isPageLoading = false;
    this.getAgentinfoList();
  }

  SetDate(day) {
    this.searchForm.patchValue({
      fromDate: this.datePipe.transform(
        new Date().setDate(new Date().getDate() - Number(day)),
        'yyyy-MM-dd'
      ),
      toDate: this.datePipe.transform(new Date(), 'yyyy-MM-dd'),
    });
    this.search();
  }

  getAgentinfoList() {
    const fDate = this.searchForm.get('fromDate').value;
    const tDate = this.searchForm.get('toDate').value;
    const agentId = this.searchForm.get('agentCode').value;
    const acm = this.searchForm.get('accountManager').value;
    const mail = this.searchForm.get('email').value;
    const zone = this.searchForm.get('zoneId').value;

    // const dateDiff = this.dateValidation.DateDifference(fDate, tDate)

    // if (!acm && !mail && !agentId && !zone && !dateDiff) {
    //   this.dateValidation.InvalidDateError();
    //   return false;
    // }

    this.agentinfo_list = [];

    this.totalRecords = 0;
    //console.log('Is Credit Enable Form Value ',this.isCreditEnable1);
    const creditType = this.searchForm.controls.creditType.value ?? 0;
    const agentCode = this.searchForm.controls.agentCode.value ?? 'none';
    const toDate = this.searchForm.controls.toDate.value ?? 'none';
    const fromDate = this.searchForm.controls.fromDate.value ?? 'none';
    const pageNoToSend =
      this.searchValueChanged && !this.pageNoChanged
        ? 1
        : this.searchForm.get('pageNo').value ?? 1;
    const pageSizeToSend = this.searchValueChanged
      ? this.searchForm.get('pageSize').value ?? 30
      : this.pageSize;
    const zoneId = this.searchForm.controls.zoneId.value ?? 0;
    const accountManager = this.searchForm.controls.accountManager.value ?? 0;
    let email = this.searchForm.controls.email?.value?.trim() ?? 'none';
    if (email == '' || email == null || email == undefined) {
      email = 'none';
    }
    this.searchForm.patchValue({
      pageNo: pageNoToSend,
    });
    this._commonService
      .getData(
        environment.agentinfoPagedList +
        `?status=${this.status}&pageNumber=${pageNoToSend}&pageSize=${pageSizeToSend}&agentCode=${agentCode}&fromDate=${fromDate}&toDate=${toDate}&isCreditEnable=${creditType}&zoneId=${zoneId}&accountManagerId=${accountManager}&email=${email}`
      )
      .subscribe(
        (res: any) => {
          this.agentinfo_list = res.data;
          this.totalRecords = res.totalRecords;
          this.pageSize = res.pageSize;
          this.pageNo = res.currentPageNumber;
          this.processAgentListForUploadedFiles();
          this.agentinfo_list.forEach((element) => {
            element.deliveryMethodToShow =
              element.otpDeliveryMethod === 1 ? 'Email' : 'SMS';
            element.isTicketIssue2FAActive = element.isTicketIssue2FAActive
              ? element.isTicketIssue2FAActive
              : false;
          });
        },
        (error) => {
          console.log(error);
        }
      );
    this.pageNoChanged = false;
    this.searchValueChanged = false;
  }

  processAgentListForUploadedFiles() {
    this.agentinfo_list.forEach((agent) => {
      agent.uploadedAnyFile = false;
      agent.uploadedTradelisence = false;
      agent.uploadedNidFront = false;
      agent.uploadedNidBack = false;
      if (
        agent.tradeLicense !== null &&
        agent.tradeLicense !== undefined &&
        agent.tradeLicense.trim() !== ''
      ) {
        agent.uploadedAnyFile = true;
        agent.uploadedTradelisence = true;
        agent.uploadedFileTradeLisenceImage = this.checkURL(agent.tradeLicense);
        agent.uploadedFileTradeLisenceLink =
          (agent.isLicenseS3 === true
            ? this.clientInfo?.s3URL
            : environment.baseUrl + 'wwwroot/Uploads/Agent/') +
          agent.tradeLicense;
        agent.uploadedFileTradeLisenceName = agent.tradeLicense;
      }
      else if (
        agent.uploadedFileTradeLisenceName !== null &&
        agent.uploadedFileTradeLisenceName !== undefined &&
        agent.uploadedFileTradeLisenceName.trim() !== ''
      ) {
        agent.uploadedAnyFile = true;
        agent.uploadedTradelisence = true;
        agent.uploadedFileTradeLisenceImage = this.checkURL(
          agent.uploadedFileTradeLisenceName
        );
        agent.uploadedFileTradeLisenceLink =
          (agent.isTradeLisenceS3 === true
            ? this.clientInfo?.s3URL
            : this.uploadedFileLocalUrl + 'TradeLisence/') +
          agent.uploadedFileTradeLisenceName;
      }

      if (
        agent.uploadedNidFrontName !== null &&
        agent.uploadedNidFrontName !== undefined &&
        agent.uploadedNidFrontName.trim() !== ''
      ) {
        agent.uploadedAnyFile = true;
        agent.uploadedNidFront = true;
        agent.uploadedNidFrontImage = this.checkURL(agent.uploadedNidFrontName);
        agent.uploadedNidFrontLink =
          (agent.isNidFrontS3 === true
            ? this.clientInfo?.s3URL
            : this.uploadedFileLocalUrl + 'NidFront/') +
          agent.uploadedNidFrontName;
      }
      if (
        agent.uploadedNidBackName !== null &&
        agent.uploadedNidBackName !== undefined &&
        agent.uploadedNidBackName.trim() !== ''
      ) {
        agent.uploadedAnyFile = true;
        agent.uploadedNidBack = true;
        agent.uploadedNidBackImage = this.checkURL(agent.uploadedNidBackName);
        agent.uploadedNidBackLink =
          (agent.isNidBackS3 === true
            ? this.clientInfo?.s3URL
            : this.uploadedFileLocalUrl + 'NidBack/') +
          agent.uploadedNidBackName;
      }
      if (
        agent.logoName !== null &&
        agent.logoName !== undefined &&
        agent.logoName.trim() !== ''
      ) {
        agent.uploadedAnyFile = true;
        agent.uploadedLogo = true;
        agent.uploadedLogoImage = this.checkURL(agent.logoName);
        agent.uploadedLogoLink =
          (agent.isLogoS3 === true
            ? this.clientInfo?.s3URL
            : this.uploadedFileLocalUrl + 'Logo/') +
          agent.logoName;
      }
      if (
        agent.aviationLicense !== null &&
        agent.aviationLicense !== undefined &&
        agent.aviationLicense.trim() !== ''
      ) {
        agent.uploadedAnyFile = true;
        agent.uploadedAviationLicense = true;
        agent.uploadedAviationLicenseImage = this.checkURL(agent.aviationLicense);
        agent.uploadedAviationLicenseLink =
          (agent.isAVLisenseS3 === true
            ? this.clientInfo?.s3URL
            : this.uploadedFileLocalUrl + 'CivilAviationCertificate/') +
          agent.aviationLicense;
      }
    });
  }

  createEvent() {
    localStorage.setItem('rowData', '');
    this.router.navigate(['/apis/agentinfo-entry/Requested']);
  }

  customEvent(e, flag, data) {
    e.preventDefault();
    switch (flag) {
      case 1:
        localStorage.setItem('rowData', JSON.stringify(data));
        this.router.navigate(['/apis/agentinfo-entry/' + this.status]);

        break;
      case 0:
        this.deleteConfirm(data);
        break;
      case 2:
        this.changeStatus(0, data);
        break;
      case 3:
        this.changeStatus(1, data);
        break;
      case 4:
        console.log(data);
        localStorage.setItem('rowData', JSON.stringify(data));
        this.router.navigate(['/apis/agentinfo-charges/' + this.status]);
        break;
      case 5:
        console.log(data);
        localStorage.setItem('rowData', JSON.stringify(data));
        this.router.navigate(['/apis/agentinfo-services/' + this.status]);
        break;
      case 6:
        this.openCredit('content', data);
        break;
      case 11:
        localStorage.setItem('AgentInfoLogData', JSON.stringify(data));
        window.open('/reports/pv/' + data.id, '_blank');
        break;
      case 12:
        this.changeHaultStatus(0, data);
        break;
      case 13:
        this.changeHaultStatus(1, data);
        break;
    }
  }

  deleteConfirm(data) {
    this.confirmationService
      .confirm('md', 'Are you sure?', 'Want to Delete Agent ' + data.name)
      .then((confirmed) => {
        if (confirmed) {
          this._commonService
            .putData(environment.deleteAgentinfo + '/' + data.id, null)
            .subscribe(
              (res: ResponseData) => {
                console.log(res);
                this.notifyService.showSuccess(
                  'Agent successfully Deleted..',
                  'Thanks!'
                );
                this.getAgentinfoList();
              },
              (error) => {
                console.log(error);
                this.notifyService.showWarning('Agent not Deleted..', 'Fail!');
              }
            );
        }
      })
      .catch(() => { });
  }

  changeStatus(status, data) {
    if (status === 0) {
      this.confirmationService
        .confirm('md', 'Are you sure?', 'Want to Inactive Agent ' + data.name)
        .then((confirmed) => {
          if (confirmed) {
            this._commonService
              .putData(environment.changeStatusAgentinfo + '/' + data.id, null)
              .subscribe(
                (res: ResponseData) => {
                  console.log(res);
                  this.notifyService.showSuccess(
                    'Agent successfully Inactive..',
                    'Thanks!'
                  );
                  this.getAgentinfoList();
                },
                (error) => {
                  console.log(error);
                  this.notifyService.showWarning(
                    'Agent not Inactive..',
                    'Fail!'
                  );
                }
              );
          }
        })
        .catch(() => { });
    } else {
      this.confirmationService
        .confirm('md', 'Are you sure?', 'Want to Activated Agent ' + data.name)
        .then((confirmed) => {
          if (confirmed) {
            this._commonService
              .putData(environment.changeStatusAgentinfo + '/' + data.id, null)
              .subscribe(
                (res: ResponseData) => {
                  console.log(res);
                  this.notifyService.showSuccess(
                    'Agent Activated..',
                    'Thanks!'
                  );
                  this.getAgentinfoList();
                },
                (error) => {
                  console.log(error);
                  this.notifyService.showWarning(
                    'Agent not Activated..',
                    'Fail!'
                  );
                }
              );
          }
        })
        .catch(() => { });
    }
  }

  changeHaultStatus(status: number, data: any) {
    const activeBit = data.isHaultStatus ? 0 : 1;
    this.confirmationService
      .confirm('lg', 'Confirm to proceed',
        `Are you sure you want to ${activeBit == 0 ? 'deactivate' : 'activate'} Halt Status for the agent (${data.code}) ${data.apiUserName}?`,
        'Confirm', 'Cancel', `${activeBit == 0 ? 'red' : 'green'}`
      )
      .then((confirmed) => {
        if (confirmed) {
          this._commonService.putData(environment.changeHaultStatusAgentinfo + '/' + data.id, null).subscribe(
            (res: any) => {
              if (res == 1) {
                this.notifyService.showSuccess('Agent Halt Status successfully changed.', 'Success');
                this.search();
              } else {
                this.notifyService.showError('Failed to change Agent Halt Status!', 'Fail');
              }
            }, () => {
              this.notifyService.showError('Something Went Wrong', 'Error');
            }
          );
        }
      })
      .catch(() => { });
  }

  openCredit(content, data) {
    this.currentItem = data;
    this.creditForm.controls.agentId.setValue(data.id);
    this.agentSetting(data);

    this.modalService
      .open(content, { ariaLabelledBy: 'modal-basic-title' })
      .result.then(
        (result) => {
          this.closeResult = `Closed with: ${result}`;
        },
        (reason) => {
          this.closeResult = `Dismissed ${this.getDismissReason(reason)}`;
        }
      );
  }
  openStaffList(data = null) {
    const modalRef = this.modalService.open(AgentStaffInfoListComponent, { size: 'xl', backdrop: 'static', scrollable: true });
    modalRef.componentInstance.id = data.id;
    modalRef.componentInstance.data = data;


    modalRef.result.then((result) => {
      if (result === true) {

      }
    }, () => { });
  }


  private getDismissReason(reason: any): string {
    if (reason === ModalDismissReasons.ESC) {
      return 'by pressing ESC';
    } else if (reason === ModalDismissReasons.BACKDROP_CLICK) {
      return 'by clicking on a backdrop';
    } else {
      return `with: ${reason}`;
    }
  }

  agentSetting(data) {
    this.isCreditEnable = false;
    this.creditForm.reset();
    this.creditForm.controls.agentId.setValue(data.id);
    this.creditForm.controls.isCreditEnable.setValue(false);
    this._commonService
      .getData(environment.agentSettings + '/' + data.id)
      .subscribe(
        (res: any) => {
          console.log(res);
          this.isCreditEnable = res.isCreditEnable ?? false;

          this.creditForm.controls.isCreditEnable.setValue(
            res.isCreditEnable ?? false
          );

          this.creditForm.controls.nagotiableCredit.setValue(
            res.nagotiableCredit ?? 0
          );
          this.creditForm.controls.activeCredit.setValue(res.activeCredit ?? 0);
        },
        (error) => {
          console.log(error);
        }
      );
  }

  onSubmit() {
    const sendObj = {
      AgentId: this.creditForm.controls.agentId.value,
      Description: '',
      MaxStaff: 0,
      IsCreditEnable: this.creditForm.controls.isCreditEnable.value,
      NagotiableCredit: this.creditForm.controls.nagotiableCredit.value ?? 0,
      ActiveCredit: this.creditForm.controls.activeCredit.value ?? 0,
    };
    console.log(sendObj);
    this._commonService
      .postData(environment.setAgentSettings, sendObj)
      .subscribe(
        (res: any) => {
          console.log(res);
          this.notifyService.showSuccess(
            'Setting saved successfully..',
            'Thanks!'
          );
          this.modalService.dismissAll();
          this.getAgentinfoList();
        },
        (error) => {
          console.log(error);
          this.notifyService.showWarning('Setting not saved ..', 'Fail!');
        }
      );
  }

  iCEChange() {
    this.isCreditEnable = this.creditForm.controls.isCreditEnable.value;
  }

  pageChangeEvent(pageNo: number) {
    this.searchForm.patchValue({
      pageNo,
    });
    this.pageNoChanged = true;
    this.getAgentinfoList();
  }

  openApprovedAgent(content, data) {
    this.SendMailApprovedAgentForm.controls.mailTo.setValue(data.email);

    this.modalService
      .open(content, { size: 'md', ariaLabelledBy: 'modal-basic-title' })
      .result.then(
        (result) => {
          this.closeResult = `Closed with: ${result}`;
        },
        (reason) => {
          this.closeResult = `Dismissed ${this.getDismissReason(reason)}`;
        }
      );
    // const viewModal = this.modalService.open(ProductComponent, {size: 'lg'});
  }

  onClickMailSend() {
    const mailInfo = {
      toEmail: this.SendMailApprovedAgentForm.controls.mailTo.value,
      Subject: this.SendMailApprovedAgentForm.controls.subject.value,
      body: this.SendMailApprovedAgentForm.controls.mailBody.value,
    };
    this._commonService
      .postData(environment.agentinfoSendMail, mailInfo)
      .subscribe((res: any) => {
        if (res.isSuccess) {
          this.notifyService.showSuccess(res.message, 'Thanks!');
          this.SendMailApprovedAgentForm.reset();
          this.modalService.dismissAll();
        } else {
          this.notifyService.showWarning(res.message, 'Fail!');
        }
      });
  }

  getAgentList() {
    this._commonService
      .getData(
        environment.agentinfoAutocompleteList +
        `?status=${this.status}&roleId=${this.roleId}`
      )
      .subscribe((res: any) => {
        this.data = res;
        console.log('agent list', res);
      });
  }

  clearForm() {
    this.searchForm.reset();
    this.searchForm.patchValue({
      pageSize: 30,
      creditType: 0,
    });
  }

  setDefaultMarkup(data) {
    this.router.navigate([
      '/apis/defaultmarkup-entry/B2B/' + this.status + '/Edit/' + data.id,
    ]);
  }

  setSupplierAssociate(data) {
    this.router.navigate([
      '/apis/userapi-fromagent-entry/' + this.status + '/' + data.id,
    ]);
  }

  viewAgentHistory(data) {
    // this.router.navigate(['/apis/agentinfo-history/' + this.status + '/' + data.id]);
    window.open(
      '/apis/agentinfo-history/' + this.status + '/' + data.id,
      '_blank'
    );
  }

  OnLogoLoadError(id) {
    (document.getElementById(id) as HTMLImageElement).src = 'assets/images/user.png';
  }

  approveRejectAgent(data, status) {
    this.confirmationService
      .confirm(
        'md',
        'Are you sure?',
        'Want to ' + status + ' Agent ' + data.name
      )
      .then((confirmed) => {
        if (confirmed) {
          this._commonService
            .putData(
              environment.approveRejectAgentinfo + '/' + data.id + '/' + status,
              null
            )
            .subscribe(
              (res: any) => {
                console.log(res);
                if (res.status == 200) {
                  this.notifyService.showSuccess(
                    'Agent successfully ' + status + '..',
                    'Thanks!'
                  );
                }
                else {
                  this.notifyService.showWarning(
                    res.message,
                    'Thanks!'
                  );
                }
                this.getAgentinfoList();
              },
              (error) => {
                console.log(error);
                this.notifyService.showWarning(
                  'Agent not ' + status + '..',
                  'Fail!'
                );
              }
            );
        }
      })
      .catch(() => { });
  }

  searchCollapse() {
    this.isCollapsed = !this.isCollapsed;
    this.onResize();
  }

  logInAsAgent(data) {
    let token;
    let targetB2bUrl = '';
    console.log('Data: ', data);
    let b2bLoginObj = {
      ApiUserId: data.apiUserId,
      Email: data.email,
      Password: data.password,
    };
    this._commonService
      .postData(environment.adminAsB2BLogin, b2bLoginObj)
      .subscribe((res: any) => {
        if (res.isSuccess) {
          token = res.data;
          targetB2bUrl = res.targetB2bUrl;
          (targetB2bUrl = targetB2bUrl + '?a2b2b=' + res.a2b2b), '_blank';
          window.open(targetB2bUrl, '_blank');
        }
      });
  }

  fileUpload(content, agentInfo) {
    this.agentName = agentInfo.name;
    this.agentCode = agentInfo.code;
    this.modalService
      .open(content, { size: 'xxl', ariaLabelledBy: 'modal-basic-title' })
      .result.then(
        () => { },
        () => { }
      );
  }

  onLedgerSelection(event) {
    const file: File = event.target.files[0];
    if (file) {
      this.fileName = file.name;
      const formData = new FormData();
      formData.append(`file`, file);
      const reader = new FileReader();
      reader.readAsDataURL(event.target.files[0]);
      this._commonService
        .postDataWithImage(environment.agentinfoFile + '/' + 1, formData)
        .subscribe(
          (res) => {
            console.log(res);
            this.fileName = res.fileName;
          },
          (error) => {
            console.log(error);
          }
        );
    }
  }

  uploadLedger() {
    const agentInfoObj = {
      code: this.agentCode,
      name: this.agentName,
      fileName: this.fileName,
    };
    this._commonService
      .postData(environment.agentInfoLedger, agentInfoObj)
      .subscribe(
        (res: any) => {
          if (res.isSuccess === true) {
            this.notifyService.showSuccess(
              'Agent Ledger Successfully Uploaded..',
              'Thanks!'
            );
            this.router.navigate(['/apis/agentinfo-list/Approved']);
            this.modalService.dismissAll();
          } else {
            this.notifyService.showWarning(
              'Agent Ledger Not Uploaded..',
              'Fail!'
            );
          }
        },
        () => {
          this.notifyService.showWarning(
            'Agent Ledger Not Uploaded..',
            'Fail!'
          );
        }
      );
  }

  getAgentAccess(companyName: string) {
    for (let client of this.grantedClients) {
      if (companyName.toLowerCase().includes(client.toLowerCase())) return true;
    }
    return false;
  }

  ngOnDestroy() {
    this.paramsSubscription.unsubscribe();
  }

  open2FAHistory(data) {
    const modalRef = this.modalService.open(History2faComponent, {
      size: 'xl',
      backdrop: 'static',
      scrollable: true,
    });
    modalRef.componentInstance.data = data;

    modalRef.result.then(() => { });
  }

  openUploadedFile(data) {
    const modalRef = this.modalService.open(AgentUploadedFileView, {
      size: 'xl',
      backdrop: 'static',
      scrollable: true,
    });
    modalRef.componentInstance.data = data;
    modalRef.result.then(() => { });
  }

  openHaltStatusLogs(data) {
    const modalRef = this.modalService.open(HaltStatusLogsComponent, {
      size: 'xl',
      backdrop: 'static',
      scrollable: true,
    });
    modalRef.componentInstance.data = data;

    modalRef.result.then(() => { });
  }

  toggle2FA(data) {
    const activeBit = data.is2FAActive ? 0 : 1;
    this.confirmationService
      .confirm('lg', 'Confirm to proceed',
        `Are you sure you want to ${activeBit == 0 ? 'deactivate' : 'activate'} 2FA for the agent (${data.code}) ${data.apiUserName}?`,
        'Confirm', 'Cancel', `${activeBit == 0 ? 'red' : 'green'}`
      )
      .then((confirmed) => {
        if (confirmed) {
          this._commonService.getData(environment.toggle2FAFromAdmin + `?userId=${data.apiUserId}`).subscribe(
            (res: any) => {
              if (res.isSuccess) {
                this.notifyService.showSuccess(res.message, 'Success');
                this.search();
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

  toggleTicketIssue2FA(data) {
    const activeBit = data.isTicketIssue2FAActive && data.isTicketIssue2FAActive === true ? 0 : 1;
    this.confirmationService
      .confirm('lg', 'Confirm to proceed',
        `Are you sure you want to ${activeBit == 0 ? 'deactivate' : 'activate'} ticket issue OTP for the agent (${data.code}) ${data.apiUserName}?`,
        'Confirm', 'Cancel', `${activeBit == 0 ? 'red' : 'green'}`
      )
      .then((confirmed) => {
        if (confirmed) {
          this._commonService.getData(environment.ticketIssue2FASetUserConfig + `?enableOtp=${activeBit}&userId=${data.userId}`).subscribe(
            (res: any) => {
              if (res.isSuccess) {
                this.notifyService.showSuccess(res.message, 'Success');
                this.search();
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

  toggleLatLongRequired(data) {
    const activeBit = data.isUserLatLongActive && data.isUserLatLongActive === true ? 0 : 1;
    console.log(data);
    this.confirmationService
      .confirm('lg', 'Confirm to proceed',
        `Are you sure you want to ${activeBit == 0 ? 'deactivate' : 'activate'} Mandatory Location Setting for the agent (${data.code}) ${data.apiUserName}?`,
        'Confirm', 'Cancel', `${activeBit == 0 ? 'red' : 'green'}`
      )
      .then((confirmed) => {
        if (confirmed) {
          this._commonService.getData(environment.latLongSetUserConfig + `?enable=${data.isUserLatLongActive ?? false}&userId=${data.userId}`)
            .subscribe(
              (res: any) => {
                if (res.isSuccess) {
                  this.notifyService.showSuccess(res.message, 'Success');

                  this.getAgentinfoList();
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

  checkURL(url) {
    console.log(url, 'url');
    return url.toLowerCase().match(/\.(jpeg|jpg|gif|png)$/) != null;
  }

  getZoneList() {
    this._commonService
      .getData(environment.getZoneList)
      .subscribe((res: any) => {
        if (res) {
          this.zoneList = res;
          this.zoneList.push({ id: -1, name: 'No Zone' });
        }
      });
  }

  setForcefullyPassword(data) {
    console.log(data);
    this.confirmationService
      .confirm(
        'lg',
        'Proceed To Confirm',
        `Are you sure want to Force Change Password of the agent (${data.code}) ${data.apiUserName}?`,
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

                  this.getAgentinfoList();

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
    modalRef.componentInstance.title = `Change OTP Delivery Method for B2B Agent [${data.code}]${data.apiUserName}`;
    modalRef.componentInstance.btnOkText = 'Save';
    modalRef.componentInstance.btnCancelText = 'Abort';
    modalRef.componentInstance.userId = data.userId;
    modalRef.componentInstance.deliveryMethod = data.otpDeliveryMethod;

    modalRef.result.then((response) => {
      if (response === true) {
        this.getAgentinfoList();
      }

    });
  }

  getAccountManagerList() {

    this._commonService.getData(environment.accountmanagerDrpodownList).subscribe(
      (res: any) => {
        this.accountmanagerList = res;
      });
  }
  fileDownloadExcel = (fileName) => {
    const creditType = this.searchForm.controls.creditType.value ?? 0;
    const agentCode = this.searchForm.controls.agentCode.value ?? 'none';
    const toDate = this.searchForm.controls.toDate.value ?? 'none';
    const fromDate = this.searchForm.controls.fromDate.value ?? 'none';
    const pageNoSend = this.searchValueChanged && !this.pageNoChanged ? 1 : this.searchForm.get('pageNo').value ?? 1;
    const pageSizeSend = this.searchValueChanged ? this.searchForm.get('pageSize').value ?? 30 : this.pageSize;
    const zoneId = this.searchForm.controls.zoneId.value ?? 0;
    const accountManager = this.searchForm.controls.accountManager.value ?? 0;
    const email = this.searchForm.controls.email.value ?? 'none';

    this.searchForm.patchValue({
      pageNo: pageNoSend,
    });
    let url = environment.agentinfoListExcelDownload + `?filetype=${fileName}&status=${this.status}&pageNumber=${pageNoSend}&pageSize=${pageSizeSend}&agentCode=${agentCode}&fromDate=${fromDate}&toDate=${toDate}&isCreditEnable=${creditType}&zoneId=${zoneId}&accountManager=${accountManager}&email=${email}`

    this._commonService.nativeDownload(url);
  }
  exportSearch(event) {
    if (event === undefined) {
      return false
    }
    this.fileDownloadExcel(event);
  }

  open2FAInfo(data) {
    const modalRef = this.modalService.open(User2FAInfoComponent, {
      size: 'xl',
      backdrop: 'static',
      scrollable: true
    });
    modalRef.componentInstance.pageData = data;
  }
  OTPChangeMethodLogHistory(data) {
    const modalRef = this.modalService.open(HistoryTicketIssueOtpChangeComponent, {
      size: 'xl',
      backdrop: 'static',
      scrollable: true,
    });
    modalRef.componentInstance.data = data;

    modalRef.result.then(() => { });
  }

}
