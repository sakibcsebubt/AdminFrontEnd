import {Component, OnInit} from '@angular/core';
import {Router} from '@angular/router';
import {CommonService} from 'src/app/shared/service/common.service';
import {NotificationService} from 'src/app/shared/service/notification.service';
import {environment} from 'src/environments/environment';
import {NgbModal} from "@ng-bootstrap/ng-bootstrap";
import {
  RoleWiseNotificationPermissionEntryComponent
} from "../../modals/role-wise-notification-permission-entry/role-wise-notification-permission-entry.component";

@Component({
  selector: 'app-push-notification-config',
  templateUrl: 'push-notification-config.component.html',
  styleUrls: ['push-notification-config.component.scss']
})

export class PushNotificationConfigComponent implements OnInit {
  configList = [];
  configListToShow = [];
  public actionPermission_list = [];
  channelList = [
    {name: 'Admin'},
    {name: 'B2B'}
  ];

  activeList = [
    {id: true, name: 'Active'},
    {id: false, name: 'Inactive'}
  ];

  channelFilter = null;
  activeFilter = null;
  roleList = [];
  data :any = [];

  constructor(public commonService: CommonService,
              private router: Router,
              private notifyService: NotificationService,
              private modalService: NgbModal,
  ) {
  }

  ngOnInit(): void {
    this.getMenuPermissionList();
    this.getList();
    //this.getDemo();
  }

  getList() {
    this.commonService.getData(environment.pushNotificationConfigList).subscribe(
      (res: any) => {
        this.configList = res.data;
        this.filterData();
      },
      (error) => {
        this.notifyService.showWarning('Something Went Wrong', 'Error');
      }
    );
  }

  filterData() {
    this.configListToShow = this.configList;
    if (this.channelFilter !== null) {
      this.configListToShow = this.configListToShow.filter(x => x.channel === this.channelFilter);
    }
    if (this.activeFilter !== null) {
      this.configListToShow = this.configListToShow.filter(x => x.isActive === this.activeFilter);
    }
    console.log('length', this.roleList?.length, this.roleList)
    if (this.roleList === [] || this.roleList?.length <= 0) {
      this.getRoleList();
    } else {
      this.ProcessListData();
    }
  }

  TogglePermission(id) {
    this.commonService.putData(environment.pushNotificationTogglePermission + '/' + id, null)
      .subscribe((res: any) => {
        if (res.isSuccess === true) {
          this.getList();
          this.notifyService.showSuccess('Config Updated', 'Success');
        } else {
          this.notifyService.showSuccess('Config Not Updated', 'Fail');
        }
      }, () => {
        this.notifyService.showError('Something Went Wrong', 'Error');
      });
  }

  getMenuPermissionList() {
    this.commonService.GetRoleWiseActionsPermission(this.router.url).subscribe(
      (res: any) => {
        this.actionPermission_list = res;
        console.log('notification config ', this.actionPermission_list)
      },
      (error) => {
        console.log(error);
        this.actionPermission_list = [];
      }
    );
  }

  OpenPermission(data) {
    const modalRef = this.modalService.open(RoleWiseNotificationPermissionEntryComponent, {
      size: 'xl',
      backdrop: 'static',
      scrollable: true
    });
    modalRef.componentInstance.title = 'Notification Permission';
    modalRef.componentInstance.data = data;
    modalRef.componentInstance.roleList = this.roleList;
    modalRef.componentInstance.btnOkText = 'Save';
    modalRef.componentInstance.btnCancelText = 'Abort';
    modalRef.result.then((res) => {
      if (res === true) {
        this.getList();
      }
    });
  }

  getRoleList() {
    this.commonService.getData(environment.roleDropdownList).subscribe(
      (res: any) => {
        this.roleList = res
          .filter(x => x.name != 'B2B'
            && x.name != 'B2C'
            && x.name != 'B2C APP'
            && x.name != 'B2B APP')
        this.ProcessListData();
      });
  }

  ProcessListData() {
    this.configListToShow.forEach((item) => {
      let nameInString = '';
      item.allowedRoleList?.forEach((x) => {
        const name = (this.roleList.find(y => y.id === x))?.name ?? '';
        nameInString += (nameInString !== '' ? ' | ' : '') + name;
      })
      if (nameInString.trim() === '') {
        item.roleNames = '*_-';
        item.color = 'red';
      } else {
        item.roleNames = nameInString;
        item.color = '';
      }
    })
    console.log(this.configListToShow)
  }

  getDemo() {
    this.data.push('Initiating API call');
    this.commonService.getDataStream('http://localhost:7236/api/Role/GradualDataSendingDemo')
      .subscribe((response: any) => {
        this.data.push(response);
         console.log('response', response)
      }, (error) => {
        console.log(error);
        this.data.push('API call complete');
      },()=>{
        console.log('hoo lee')
        this.data.push('API call complete');
      })
  }

}
