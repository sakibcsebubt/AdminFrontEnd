import {HttpClient} from '@angular/common/http';
import {Component, HostListener, OnInit} from '@angular/core';
import {FormBuilder, FormGroup} from '@angular/forms';
import {Router} from '@angular/router';
import {ModalDismissReasons, NgbModal} from '@ng-bootstrap/ng-bootstrap';
import {CommonService} from 'src/app/shared/service/common.service';
import {ConfirmationService} from 'src/app/shared/service/confirmation.service';
import {NotificationService} from 'src/app/shared/service/notification.service';
import {environment} from 'src/environments/environment';
import {ClientSettings} from 'src/settings/clientSettings';
import {MenuAction} from 'src/settings/menu-action';

@Component({
  selector: 'app-role-list',
  templateUrl: './role-list.component.html',
  styleUrls: ['./role-list.component.scss']
})
export class RoleListComponent implements OnInit {
  client: ClientSettings = new ClientSettings();
  clientInfo: any;
  public actionPermission_list = [];
  public role_list = [];
  public group_List = [];
  pageNo: number = 1;
  pageSize = 30;
  totalRecords: number;
  action_list = [];
  public searchForm: FormGroup;
  menuAction = MenuAction
  roleId: any;
  closeResult: string;
  Log_History = [];
  pageNoLog = 1;
  pageSizeLog = 30;
  public userRole = '';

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

  constructor(private confirmationService: ConfirmationService,
              private http: HttpClient,
              public _commonService: CommonService,
              private router: Router,
              private formBuilder: FormBuilder,
              private notifyService: NotificationService,
              private modalService: NgbModal,
  ) {
    this.createForm();
  }

  ngOnInit() {
    this.clientInfo = this.client.getClientInfo();
    this.getMenuPermissionList();
    this.userRole = JSON.parse(localStorage.getItem('authModel'))?.role;
    this.getGroupList();
    this.roleList(this.pageNo, this.pageSize);
  }

  roleList(pageNo, pageSize) {
    const obj = {
      groupId: this.searchForm.controls.groupId.value ?? 0,
    };
    console.log(obj.groupId);

    // this.commonService.getData(environment.roleListforallpermission +`?pageNumber=${pageNo}&pageSize=${pageSize}`)
    this._commonService.getData(environment.roleListforallpermission + `?pageNumber=${pageNo}&pageSize=${pageSize}&groupId=${obj.groupId}`).subscribe(
      (res: any) => {
        this.role_list = res.data;
        this.totalRecords = res.totalRecords;
        console.log(this.role_list)
      },
      (error) => {
        console.log(error)
      }
    );
  }

  createEvent() {
    localStorage.setItem("rowData", "");
    this.router.navigate(['/users/role-entry/Add']);
  }

  createForm() {
    this.searchForm = this.formBuilder.group({
      groupId: [null]
    })
  }

  getGroupList() {
    this._commonService.getData(environment.groupData).subscribe(
      (res: any) => {
        this.group_List = res;
        console.log(this.group_List);
      },
      (error) => {
        console.log(error);
      }
    );
  }

  customEvent(event, data) {
    localStorage.setItem("rowData", JSON.stringify(data));
    console.log(data, 'data');
    switch (event) {
      case 'editEvent':
        this.router.navigate(['/users/role-entry/Edit']);
        break;
      case 'deleteEvent':
        this.deleteConfirm(data);
        break;
      case 'permissionEvent':
        this.router.navigate(['/menus/menu-permission']);
        break;
    }
  }

  openApiInfoStatusLogHistory(content, data) {
    this.roleId = data.id;
    this.getRoleMenuLogHistory(data.id);
    this.modalService.open(content, {size: 'xl', ariaLabelledBy: 'modal-basic-title'}).result.then((result) => {
      this.closeResult = `Closed with: ${result}`;
    }, (reason) => {
      this.closeResult = `Dismissed ${this.getDismissReason(reason)}`;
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


  private getDismissReason(reason: any): string {
    if (reason === ModalDismissReasons.ESC) {
      return 'by pressing ESC';
    } else if (reason === ModalDismissReasons.BACKDROP_CLICK) {
      return 'by clicking on a backdrop';
    } else {
      return `with: ${reason}`;
    }
  }

  getRoleMenuLogHistory(roleId) {
    this._commonService.getData(environment.roleMenuActionPermissionLogHistory + '/' + roleId + '/' + this.pageNoLog + '/' + this.pageSizeLog).subscribe(
      (res: any) => {
        this.Log_History = res.data.data;
        this.totalRecords = res.data.totalRecords;
        console.log(this.Log_History)
      },
      (error) => {
        console.log(error)
      }
    );
  }

  deleteConfirm(data) {
    this.confirmationService.confirm('md', 'Are you sure?', 'Want to delete ' + data.name)
      .then((confirmed) => {
        if (confirmed) {
          this._commonService.putData(environment.deleteRole + "/" + data.id, null).subscribe(
            (res: any) => {
              console.log(res)
              this.notifyService.showSuccess("Group successfully deleted..", "Thanks!");
              this.roleList(this.pageNo, this.pageSize);
            },
            (error) => {
              console.log(error);
              this.notifyService.showWarning("Group not deleted..", "Fail!");
            }
          );
        }
      })
      .catch((err) => {
        console.log(err)
      });
  }

  pageChangeEvent(pageNo: number) {
    this.pageNo = pageNo;
    this.roleList(this.pageNo, this.pageSize);
  }

  pageChangeEventLogHistory(pageNo: number) {
    this.pageNoLog = pageNo
    this.getRoleMenuLogHistory(this.roleId);
  }
}

