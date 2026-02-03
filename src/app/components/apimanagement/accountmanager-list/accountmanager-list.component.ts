import { HttpClient } from '@angular/common/http';
import { Component, HostListener, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { ToastrService } from 'ngx-toastr';
import { CommonService } from 'src/app/shared/service/common.service';
import { ConfirmationService } from 'src/app/shared/service/confirmation.service';
import { NotificationService } from 'src/app/shared/service/notification.service';
import { environment } from 'src/environments/environment';
import {  NgbModal } from '@ng-bootstrap/ng-bootstrap';
import {AccountManagerListHistoryComponent} from './accountmanager-list-history/accountmanager-list-history.component';
import { ShiftAgentsToAnotherManagerComponent } from './shift-agents/shift-agents.component';

@Component({
  selector: 'app-accountmanager-list',
  templateUrl: './accountmanager-list.component.html',
  styleUrls: ['./accountmanager-list.component.scss']
})
export class AccountmanagerListComponent implements OnInit {

  public accountmanager_list = []
  pageNo: number = 1;
  pageSize = 30;
  totalRecords : number;
  public actionPermission_list =[];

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

  constructor( 
              private confirmationService:ConfirmationService,
              public _commonService: CommonService,
              private router:Router,
              private _ModalService: NgbModal,
              private notifyService : NotificationService) {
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
    this.accountmanagerList(this.pageNo, this.pageSize);
  }
  accountmanagerList(pageNo, pageSize) {
    this._commonService.getData(environment.accountmanagerList  +`?pageNumber=${pageNo}&pageSize=${pageSize}`).subscribe(
      (res: any) => {
        
        this.accountmanager_list=res.data;
        this.totalRecords = res.totalRecords;
        console.log(this.accountmanager_list)
      },
      (error) => {
        console.log(error)
      }
    );
  }
  createEvent()
  {
      localStorage.setItem("rowData", "");
      this.router.navigate(['/apis/accountmanager-entry/Add']);
    
  }
  customEvent(event, data) {
    switch ( event) {
      case 'editEvent':
        {
          console.log(data)
          localStorage.setItem("rowData", JSON.stringify(data));
          this.router.navigate(['/apis/accountmanager-entry/Edit']);
        }
       
        break;
      case 'deleteEvent':
        this.deleteConfirm(data);
        break;
    }
  }
  deleteConfirm(data) {
    this.confirmationService.confirm('md','Are you sure?', 'Want to delete '+ data.name)
    .then((confirmed) => {
      if(confirmed){
        this._commonService.putData(environment.deleteAccountmanager+"/"+data.id,null).subscribe(
          (res: any) => {
            console.log(res)
            this.notifyService.showSuccess("Account Manager successfully deleted..","Thanks!");
            this.accountmanagerList(this.pageNo, this.pageSize);
          },
          (error) => {
            console.log(error);
            this.notifyService.showWarning("Account Manager not deleted..","Fail!");
          }
        );
      }
    })
    .catch((err) =>
    {
      console.log(err)
    });
  }
  pageChangeEvent(pageNo: number) {
    this.pageNo = pageNo;
    this.accountmanagerList(this.pageNo, this.pageSize);
  }

  openHistory(data) {
    const modalRef = this._ModalService.open(AccountManagerListHistoryComponent, {
      size: 'xl',
      backdrop: 'static',
      scrollable: true
    });
    
    modalRef.componentInstance.data = data;
  
    modalRef.result.then(() => {
    });
  }

  shiftAgentsToAnotherManager(manager: any) {
    const modalRef = this._ModalService.open(ShiftAgentsToAnotherManagerComponent, {
      size: 'md',
      backdrop: 'static',
      scrollable: false
    });
    
    modalRef.componentInstance.manager = manager;
    modalRef.result.then(() => {
    });
  }
}