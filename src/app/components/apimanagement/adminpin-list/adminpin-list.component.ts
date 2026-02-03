import { HttpClient } from '@angular/common/http';
import { Component, HostListener, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { ModalDismissReasons, NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { CommonService } from 'src/app/shared/service/common.service';
import { ConfirmationService } from 'src/app/shared/service/confirmation.service';
import { NotificationService } from 'src/app/shared/service/notification.service';
import { environment } from 'src/environments/environment';
import { ClientSettings } from 'src/settings/clientSettings';

@Component({
  selector: 'app-adminpin-list',
  templateUrl: './adminpin-list.component.html',
  styleUrls: ['./adminpin-list.component.scss']
})
export class AdminpinListComponent implements OnInit {
  client: ClientSettings  = new ClientSettings();
  clientInfo :any;
  public adminpin_list = []
  pageNo: number = 1;
  pageSize = 30;
  totalRecords : number;
  Log_History =[];
  pageNoLog = 1;
  pageSizeLog = 30;
  closeResult: string;
  pinId: any;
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
          : `calc(100vh - ${style.marginTop} - 185px`;
      }
    }, 0.5);
  }

  constructor( private modalService: NgbModal,
               private confirmationService:ConfirmationService,
               private http:HttpClient,
               public _commonService: CommonService,
               private router:Router,
               private notifyService : NotificationService) {
  }


  ngOnInit() {
    this.getMenuPermissionList();
    this.adminpinList(this.pageNo, this.pageSize);
    this.clientInfo = this.client.getClientInfo();
  }
  adminpinList(pageNo, pageSize) {
    this._commonService.getData(environment.adminpinList  +`?pageNumber=${pageNo}&pageSize=${pageSize}`).subscribe(
      (res: any) => {

        this.adminpin_list=res.data;
        this.totalRecords = res.totalRecords;
        console.log(this.adminpin_list)
      },
      (error) => {
        console.log(error)
      }
    );
  }
  createEvent()
  {
      localStorage.setItem("rowData", "");
      this.router.navigate(['/apis/adminpin-entry/Add']);

  }
  customEvent(event, data) {
    switch ( event) {
      case 'editEvent':
        {
          console.log(event)
          localStorage.setItem("rowData", JSON.stringify(data));
          this.router.navigate(['/apis/adminpin-entry/Edit']);
        }

        break;
      case 'deleteEvent':
        this.deleteConfirm(data);
        break;
    }
  }
  deleteConfirm(data) {
    this.confirmationService.confirm('md','Are you sure?', 'Want to delete '+ data.userName)
    .then((confirmed) => {
      if(confirmed){
        this._commonService.putData(environment.deleteAdminpin+"/"+data.id,null).subscribe(
          (res: any) => {
            console.log(res)
            this.notifyService.showSuccess("Admin Pin successfully deleted..","Thanks!");
            this.adminpinList(this.pageNo, this.pageSize);
          },
          (error) => {
            console.log(error);
            this.notifyService.showWarning("Admin Pin not deleted..","Fail!");
          });
      }
    })
    .catch((err) =>
    {
      console.log(err)
    });
  }
  pageChangeEvent(pageNo: number) {
    this.pageNo = pageNo;
    this.adminpinList(this.pageNo, this.pageSize);
  }
  pageChangeEventLogHistory(pageNo: number){
    this.pageNoLog = pageNo;
    this.getAdminPinStatusLogHistory(this.pinId);
  }
  openPinInfoStatusLogHistory(content, data) {
    this.pinId = data.id;
    this.getAdminPinStatusLogHistory(data.id);
    this.modalService.open(content, { size: 'xl', ariaLabelledBy: 'modal-basic-title' }).result.then((result) => {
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
  getAdminPinStatusLogHistory(pinId){
    this._commonService.getData(environment.adminPinStatusLogHistory +'/'+pinId+'/'+this.pageNoLog+'/'+this.pageSizeLog).subscribe(
      (res: any) => {
        this.Log_History= res;
        this.totalRecords = res.totalRecords;
        console.log(this.Log_History)
      },
      (error) => {
        console.log(error)
      }
    );
  }

  getMenuPermissionList()
  {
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
