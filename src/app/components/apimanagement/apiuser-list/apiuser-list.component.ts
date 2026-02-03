import {HttpClient} from '@angular/common/http';
import {Component, HostListener, OnInit} from '@angular/core';
import {FormBuilder, FormGroup, Validators} from '@angular/forms';
import {ActivatedRoute, Router} from '@angular/router';
import {ModalDismissReasons, NgbModal} from '@ng-bootstrap/ng-bootstrap';
import {ToastrService} from 'ngx-toastr';
import {ResponseData} from 'src/app/shared/models/ResponseData';
import {CommonService} from 'src/app/shared/service/common.service';
import {ConfirmationService} from 'src/app/shared/service/confirmation.service';
import {NotificationService} from 'src/app/shared/service/notification.service';
import {environment} from 'src/environments/environment';
import {ClientSettings} from 'src/settings/clientSettings';

@Component({
  selector: 'app-apiuser-list',
  templateUrl: './apiuser-list.component.html',
  styleUrls: ['./apiuser-list.component.scss']
})
export class ApiuserListComponent implements OnInit {

  public creditForm: FormGroup;
  public SendMailApprovedAgentForm: FormGroup;
  public searchForm: FormGroup;
  public agentinfo_list = []
  public closeResult: string;
  public data = [];
  public agentName = '';
  public agentCode = '';
  public isCreditEnable = false;
  public roleId = 19;
  pageNo: number = 1;
  pageSize = 30;
  public actionPermission_list = [];
  totalRecords: number;
  isPageLoading: boolean = false;
  isCollapsed: boolean = true;
  public baseApiURL = "";
  public status = "Approved";
  public currentItem;
  public staticURL = "wwwroot/Uploads/Ticket/";
  public localURL = "";
  clientInfo: any;
  client: ClientSettings = new ClientSettings();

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
          ? `calc(100vh - ${style.marginTop} - ${searchElement.clientHeight}px - 110px)`
          : `calc(100vh - ${style.marginTop} - 180px`;
      }
    }, 0.5);
  }

  constructor(private route: ActivatedRoute,
              private confirmationService: ConfirmationService,
              private formBuilder: FormBuilder,
              private modalService: NgbModal,
              private http: HttpClient,
              public _commonService: CommonService,
              private router: Router,
              private toastr: ToastrService,
              private notifyService: NotificationService) {
    this.createForm();
    this.localURL = environment.baseUrl + this.staticURL;
    this.baseApiURL = environment.baseApiURL;
  }

  createForm() {
    this.creditForm = this.formBuilder.group({
      agentId: [0],
      isCreditEnable: [false, [Validators.required]],
      nagotiableCredit: [0, [Validators.required]],
      activeCredit: [0, [Validators.required]]
    })

    this.SendMailApprovedAgentForm = this.formBuilder.group({
      mailTo: ['', Validators.required],
      subject: ['', Validators.required],
      mailBody: [''],
    })

    this.searchForm = this.formBuilder.group({
      agentCode: ['']
    })
  }

  ngOnInit() {
    this.getMenuPermissionList();
    this.getAgentinfoList();
    this.getAgentList();
    this.clientInfo = this.client.getClientInfo();
  }

  search() {
    this.isPageLoading = false;
    this.getAgentinfoList()
  }

  getAgentinfoList() {
    this._commonService.getData(environment.apiUserinfoPagedList + `?status=${this.status}&pageNumber=${this.pageNo}&pageSize=${this.pageSize}`)
      .subscribe((res: any) => {
          this.agentinfo_list = res.data;
          this.totalRecords = res.totalRecords;
          console.log(this.agentinfo_list)
        },
        (error) => {
          console.log(error)
        }
      );
  }

  createEvent() {
    localStorage.setItem("rowData", "");
    this.router.navigate(['/apis/apiuser-entry/Approved']);
  }

  customEvent(e, flag, data) {
    e.preventDefault();
    switch (flag) {
      case 1: {
        localStorage.setItem("rowData", JSON.stringify(data));
        this.router.navigate(['/apis/apiuser-entry/' + this.status]);
      }
        break;
      case 0:
        this.deleteConfirm(data);
        break;
      case 2:
        this.changeStatus(0, data)
        break;
      case 3:
        this.changeStatus(1, data)
        break;
      case 4:
        console.log(data)
        localStorage.setItem("rowData", JSON.stringify(data));
        this.router.navigate(['/apis/agentinfo-charges/' + this.status]);
        break;
      case 5:
        console.log(data)
        localStorage.setItem("rowData", JSON.stringify(data));
        this.router.navigate(['/apis/agentinfo-services/' + this.status]);
        break;
      case 6:
        this.openCredit("content", data)
        break;
    }
  }

  deleteConfirm(data) {
    this.confirmationService.confirm('md', 'Are you sure?', 'Want to Delete Agent ' + data.name)
      .then((confirmed) => {
        if (confirmed) {
          this._commonService.putData(environment.deleteAgentinfo + "/" + data.id, null).subscribe(
            (res: ResponseData) => {
              console.log(res)
              this.notifyService.showSuccess("Agent successfully Deleted..", "Thanks!");
              this.getAgentinfoList();
            },
            (error) => {
              console.log(error);
              this.notifyService.showWarning("Agent not Deleted..", "Fail!");
            }
          );
        }
      })
      .catch(() => {
      });
  }


  changeStatus(status, data) {
    if (status == 0) {
      this.confirmationService.confirm('md', 'Are you sure?', 'Want to Inactive Agent ' + data.name)
        .then((confirmed) => {
          if (confirmed) {
            this._commonService.putData(environment.changeStatusAgentinfo + "/" + data.id, null).subscribe(
              (res: ResponseData) => {
                console.log(res)
                this.notifyService.showSuccess("Agent successfully Inactive..", "Thanks!");
                this.getAgentinfoList();
              },
              (error) => {
                console.log(error);
                this.notifyService.showWarning("Agent not Inactive..", "Fail!");
              }
            );
          }
        })
        .catch(() => {
        });
    } else {
      this.confirmationService.confirm('md', 'Are you sure?', 'Want to Activated Agent ' + data.name)
        .then((confirmed) => {
          if (confirmed) {
            this._commonService.putData(environment.changeStatusAgentinfo + "/" + data.id, null).subscribe(
              (res: ResponseData) => {
                console.log(res)
                this.notifyService.showSuccess("Agent Activated..", "Thanks!");
                this.getAgentinfoList();
              },
              (error) => {
                console.log(error);
                this.notifyService.showWarning("Agent not Activated..", "Fail!");
              }
            );
          }
        })
        .catch(() => {
        });
    }
  }


  openCredit(content, data) {
    this.currentItem = data;
    this.creditForm.controls.agentId.setValue(data.id);
    this.agentSetting(data);

    this.modalService.open(content, {ariaLabelledBy: 'modal-basic-title'}).result.then((result) => {
      this.closeResult = `Closed with: ${result}`;
    }, (reason) => {
      this.closeResult = `Dismissed ${this.getDismissReason(reason)}`;
    });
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
    this._commonService.getData(environment.agentSettings + "/" + data.id).subscribe(
      (res: any) => {

        console.log(res);
        this.isCreditEnable = res.isCreditEnable ?? false;

        this.creditForm.controls.isCreditEnable.setValue(res.isCreditEnable ?? false);

        this.creditForm.controls.nagotiableCredit.setValue(res.nagotiableCredit ?? 0);
        this.creditForm.controls.activeCredit.setValue(res.activeCredit ?? 0);

      },
      (error) => {

        console.log(error);
      }
    );

  }

  onSubmit() {
    let sendObj = {
      AgentId: this.creditForm.controls.agentId.value,
      Description: "",
      MaxStaff: 0,
      IsCreditEnable: this.creditForm.controls.isCreditEnable.value,
      NagotiableCredit: this.creditForm.controls.nagotiableCredit.value ?? 0,
      ActiveCredit: this.creditForm.controls.activeCredit.value ?? 0
    }
    console.log(sendObj)
    this._commonService.postData(environment.setAgentSettings, sendObj).subscribe(
      (res: any) => {
        console.log(res)
        this.notifyService.showSuccess("Setting saved successfully..", "Thanks!");
        this.modalService.dismissAll();
      },
      (error) => {
        console.log(error);
        this.notifyService.showWarning("Setting not saved ..", "Fail!");
      }
    );

  }

  iCEChange() {
    this.isCreditEnable = this.creditForm.controls.isCreditEnable.value;
  }

  pageChangeEvent(pageNo: number) {
    this.pageNo = pageNo;
    this.getAgentinfoList();
  }


  openApprovedAgent(content, data) {
    this.SendMailApprovedAgentForm.controls.mailTo.setValue(data.email);

    this.modalService.open(content, {size: 'md', ariaLabelledBy: 'modal-basic-title'}).result.then((result) => {

      this.closeResult = `Closed with: ${result}`;
    }, (reason) => {
      this.closeResult = `Dismissed ${this.getDismissReason(reason)}`;
    });
  }

  onClickMailSend() {
    let mailInfo = {
      toEmail: this.SendMailApprovedAgentForm.controls.mailTo.value,
      Subject: this.SendMailApprovedAgentForm.controls.subject.value,
      body: this.SendMailApprovedAgentForm.controls.mailBody.value,
    }
    this._commonService.postData(environment.agentinfoSendMail, mailInfo).subscribe(
      (res: any) => {
        if (res.isSuccess) {
          this.notifyService.showSuccess(res.message, "Thanks!");
          this.SendMailApprovedAgentForm.reset();
          this.modalService.dismissAll();
        } else {
          this.notifyService.showWarning(res.message, "Fail!");
        }
      },
      (error) => {
        console.log(error)
      }
    );
  }

  getAgentList() {
    this._commonService.getData(environment.agentinfoAutocompleteList + `?status=${this.status}&roleId=${this.roleId}`).subscribe(
      (res: any) => {
        this.data = res;
        console.log(res)
      },
    );
  }

  selectEvent(data) {
    this.agentName = data.name;
    this.agentCode = data.code;
    console.log(this.agentName)
  }

  keyword = 'name';

  searchForSpecificItem() {
    let obj = {
      agentName: this.agentName,
      agentCode: this.agentCode,
      status: this.status
    }
    console.log(obj);
    this._commonService.postData(environment.agentSearchResultIndividual, obj).subscribe(
      (res: any) => {
        this.agentinfo_list = [];
        this.totalRecords = 1;
        this.agentinfo_list = res;
      },
    );
  }

  clearForm() {
    this.searchForm.reset();
  }

  setDefaultMarkup(data) {
    this.router.navigate(['/apis/defaultmarkup-entry/API/' + this.status + "/Edit/" + data.id]);
  }

  setSupplierAssociate(data) {
    this.router.navigate(['/apis/userapi-fromagent-entry/' + this.status + "/" + data.id]);
  }

  viewAgentHistory(data) {
    window.open('/apis/agentinfo-history/' + this.status + '/' + data.id, '_blank');
  }

  makeReceipt(data) {
    this.router.navigate(['/apis/agentbalance-deposit/' + this.status + "/" + data.id]);
  }

  approveRejectAgent(data, status) {
    this.confirmationService.confirm('md', 'Are you sure?', 'Want to ' + status + ' Agent ' + data.name)
      .then((confirmed) => {
        if (confirmed) {
          this._commonService.putData(environment.approveRejectAgentinfo + "/" + data.id + "/" + status, null).subscribe(
            (res: ResponseData) => {
              console.log(res)
              this.notifyService.showSuccess("Agent successfully " + status + "..", "Thanks!");
              this.getAgentinfoList();
            },
            (error) => {
              console.log(error);
              this.notifyService.showWarning("Agent not " + status + "..", "Fail!");
            }
          );
        }
      })
      .catch(() => {
      });
  }

  getMenuPermissionList() {
    this._commonService.GetRoleWiseActionsPermission(this.router.url).subscribe(
      (res: any) => {
        this.actionPermission_list = res;
      },
      (error) => {
        console.log(error);
        this.actionPermission_list = [];
      }
    );
  }
}
