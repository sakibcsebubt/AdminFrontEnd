import { HttpClient } from '@angular/common/http';
import { Component, HostListener, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { ToastrService } from 'ngx-toastr';
import { CommonService } from 'src/app/shared/service/common.service';
import { ConfirmationService } from 'src/app/shared/service/confirmation.service';
import { NotificationService } from 'src/app/shared/service/notification.service';
import { environment } from 'src/environments/environment';
import { MenuAction } from 'src/settings/menu-action';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { ApiTypeListHistoryComponent } from './apitype-list-history/apitype-list-history.component';

@Component({
  selector: 'app-apitype-list',
  templateUrl: './apitype-list.component.html',
  styleUrls: ['./apitype-list.component.scss']
})
export class ApitypeListComponent implements OnInit {

  public apitype_list = [];
  pageNo: number = 1;
  pageSize = 30;
  totalRecords: number;
  action_list = [];
  menuAction = MenuAction
  public actionPermission_list = [];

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
          : `calc(100vh - ${style.marginTop} - 220px`;
      }
    }, 0.5);
  }

  constructor(private confirmationService: ConfirmationService, private http: HttpClient, public _commonService: CommonService, private router: Router, private toastr: ToastrService, private notifyService: NotificationService, private _ModalService: NgbModal) {
  }

  ngOnInit() {
    this.getMenuPermissionList();
    this.apitypeList(this.pageNo, this.pageSize);
    this.GetRoleWiseActionsPermission(this.router.url)
  }

  apitypeList(pageNo, pageSize) {
    this._commonService.getData(environment.apitypeList + `?pageNumber=${pageNo}&pageSize=${pageSize}`).subscribe(
      (res: any) => {

        this.apitype_list = res.data;
        this.totalRecords = res.totalRecords;
        console.log(this.apitype_list)
      },
      (error) => {
        console.log(error)
      }
    );
  }

  createEvent() {
    localStorage.setItem("rowData", "");
    this.router.navigate(['/apis/apitype-entry/Add']);
  }

  customEvent(event, data) {
    switch (event) {
      case 'editEvent':
        {
          console.log(data)
          localStorage.setItem("rowData", JSON.stringify(data));
          this.router.navigate(['/apis/apitype-entry/Edit']);
        }

        break;
      case 'deleteEvent':
        this.deleteConfirm(data);
        break;
    }
  }

  deleteConfirm(data) {
    this.confirmationService.confirm('md', 'Are you sure?', 'Want to delete ' + data.name)
      .then((confirmed) => {
        if (confirmed) {
          this._commonService.putData(environment.deleteApitype + "/" + data.id, null).subscribe(
            (res: any) => {
              console.log(res)
              this.notifyService.showSuccess("Supplier Type successfully deleted..", "Thanks!");
              this.apitypeList(this.pageNo, this.pageSize);
            },
            (error) => {
              console.log(error);
              this.notifyService.showWarning("Supplier Type not deleted..", "Fail!");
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
    this.apitypeList(this.pageNo, this.pageSize);
  }

  GetRoleWiseActionsPermission(url) {
    this._commonService.getData(environment.roleWiseActionsPermission + `?PageUrl=${url}`).subscribe(
      (res: any) => {
        this.action_list = res;
        console.log('Actions list by Url', this.action_list)
      },
      (error) => {
        console.log(error)
      }
    );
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

  openHistory(data) {
    const modalRef = this._ModalService.open(ApiTypeListHistoryComponent, {
      size: 'xl',
      backdrop: 'static',
      scrollable: true
    });
    modalRef.componentInstance.data = data;

    modalRef.result.then(() => {
    });
  }
}