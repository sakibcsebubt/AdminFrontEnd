import {HttpClient} from '@angular/common/http';
import {Component, OnInit} from '@angular/core';
import {FormBuilder, FormGroup} from '@angular/forms';
import {ActivatedRoute, Router} from '@angular/router';
import {NgbModal} from '@ng-bootstrap/ng-bootstrap';
import {NgxSpinnerService} from 'ngx-spinner';
import {ToastrService} from 'ngx-toastr';
import {CommonService} from 'src/app/shared/service/common.service';
import {ConfirmationService} from 'src/app/shared/service/confirmation.service';
import {NotificationService} from 'src/app/shared/service/notification.service';
import {environment} from 'src/environments/environment';

@Component({
  selector: 'app-role-wise-menu-list',
  templateUrl: './role-wise-menu-list.component.html',
  styleUrls: ['./role-wise-menu-list.component.scss']
})
export class RoleWiseMenuListComponent implements OnInit {
  public user_list = []
  pageNo: number = 1;
  pageSize = 30;
  totalRecords: number;
  isCollapsed: boolean = true;
  public searchForm: FormGroup;
  public closeResult: string;
  public status = "B2C-User";
  public role_List = [];
  public roleType = 0;

  constructor(private ngSpinner: NgxSpinnerService,
              private route: ActivatedRoute,
              private confirmationService: ConfirmationService,
              private http: HttpClient,
              private formBuilder: FormBuilder,
              private _commonService: CommonService,
              private router: Router,
              private toastr: ToastrService,
              private notifyService: NotificationService,
              private modalService: NgbModal) {
    this.createForm();
  }

  createForm() {

    this.searchForm = this.formBuilder.group({
      roleId: [null]
    })
  }


  ngOnInit() {
    this.getRoleList();
    this.menuList();
  }

  getRoleList() {
    this._commonService.getData(environment.roleDropdownList).subscribe(
      (res: any) => {
        if (this.roleType == 0) {
          this.role_List = res;
          if (res) {
            this.searchForm.controls.roleId.setValue(res[0].id);
            this.menuList();
          }
        }
      });
  }

  menuList() {
    this._commonService.getData(environment.roleWiseMenulist + `?roleId=${this.searchForm.controls.roleId.value ?? 0}`).subscribe(
      (res: any) => {
        this.user_list = res;
        this.totalRecords = res.totalRecords;
        console.log(this.user_list)
      });
  }

  createEvent() {
    localStorage.setItem("rowData", "");
    this.roleType = 1;
    this.router.navigate(['/menus/role-wise-menu-entry/' + this.roleType]);
  }

  customEvent(flag, data) {
    console.log(flag, data)
    switch (flag) {
      case 'editEvent': {
        localStorage.setItem("rowData", JSON.stringify(data));
        this.router.navigate(['/menus/role-wise-menu-entry/' + this.roleType]);
      }
        break;
      case 'deleteEvent':
        this.deleteConfirm(data)
        break;

      case 'statusEvent':
        this.UserStatusChange(data)
        break;

      case 'service':
        localStorage.setItem("rowData", JSON.stringify(data));
        this.router.navigate(['/apis/agentinfo-services/' + "B2C-user," + data.id]);
        break;

      case 'markup':
        localStorage.setItem("rowData", JSON.stringify(data));
        this.router.navigate(['/apis/defaultmarkup-entry/' + this.status + "/" + data.id]);
        break;

    }
  }

  UserStatusChange(event) {
    if (event.isActive) {
      this.confirmationService.confirm('md', 'Are you sure?', 'Want to Inactive user ' + event.fullName)
        .then((confirmed) => {
          if (confirmed) {
            this._commonService.putData(environment.userStatus + "/" + event.id, null).subscribe(
              () => {
                this.notifyService.showSuccess("User successfully Inactive..", "Thanks!");
                this.menuList();
              },
              () => {
                this.notifyService.showWarning("User not Inactive..", "Fail!");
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
            this._commonService.putData(environment.userStatus + "/" + event.id, null).subscribe(
              () => {
                this.notifyService.showSuccess("User successfully Activated..", "Thanks!");
                this.menuList();
              },
              () => {
                this.notifyService.showWarning("User not Activated..", "Fail!");
              }
            );
          }
        })
        .catch(() => {
        });
    }
  }

  deleteConfirm(event) {
    this.confirmationService.confirm('md', 'Are you sure?', 'You want to delete ' + event.menuCaption + '?')
      .then((confirmed) => {
        if (confirmed) {
          this._commonService.putData(environment.deleteUser + "/" + event.id, null).subscribe(
            () => {
              this.notifyService.showSuccess("User successfully deleted..", "Thanks!");
              this.menuList();
            },
            () => {
              this.notifyService.showWarning("User not deleted..", "Fail!");
            }
          );
        }
      })
      .catch(() => {
      });

  }

  pageChangeEvent(pageNo: number) {
    this.pageNo = pageNo;
    this.pageSize = 10
    this.menuList();
  }
}

