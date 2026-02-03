import { HttpClient } from '@angular/common/http';
import { Component, HostListener, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { ToastrService } from 'ngx-toastr';
import { CommonService } from 'src/app/shared/service/common.service';
import { NotificationService } from 'src/app/shared/service/notification.service';
import { environment } from 'src/environments/environment';
import { DatePipe } from '@angular/common';
import { ConfirmationService } from 'src/app/shared/service/confirmation.service';
import { ClientSettings } from 'src/settings/clientSettings';
import { ModalDismissReasons, NgbModal } from '@ng-bootstrap/ng-bootstrap';
@Component({
  selector: 'app-notice-list',
  templateUrl: './notice-list.component.html',
  styleUrls: ['./notice-list.component.scss']
})
export class NoticeListComponent implements OnInit {
  client: ClientSettings  = new ClientSettings();
  clientInfo :any;

  public notice_list = []
  pageNo: number = 1;
  pageSize = 30;
  totalRecords : number;
  public actionPermission_list =[];
  Log_History = [];
  totalRecorLog:number;
  pageSizeLog = 30;
  templeteId: any;
  closeResult: string;
  pageNoLog: number = 1;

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

  constructor(  private modalService: NgbModal,
                private confirmationService:ConfirmationService,
                private datePipe: DatePipe,private http:HttpClient,
                public commonService: CommonService,
                private router:Router,
                private toastr: ToastrService,
                private notifyService : NotificationService) {
    this.clientInfo = this.client.getClientInfo();
  }
  ngOnInit() {
    this.getMenuPermissionList();
    this.noticeList(this.pageNo, this.pageSize);
  }
  noticeList(pageNo, pageSize) {
    this.commonService.getData(environment.noticeList +`?pageNumber=${pageNo}&pageSize=${pageSize}`).subscribe(
      (res: any) => {

        this.notice_list=res.data;
        this.totalRecords = res.totalRecords;
        console.log(this.notice_list)
      },
      (error) => {
        console.log(error)
      }
    );
  }
  createEvent()
  {
      localStorage.setItem("rowData", "");
      this.router.navigate(['/apis/notice-entry/Add']);

  }
  customEvent(event,data) {
    switch ( event) {
      case 'editEvent':
        {
          localStorage.setItem("rowData", JSON.stringify(data));
          this.router.navigate(['/apis/notice-entry/Edit']);
        }

        break;
        case 'viewEvent':
          {
            localStorage.setItem("rowData", JSON.stringify(data));
            this.router.navigate(['/apis/notice-view']);
          }

          break;
      case 'deleteEvent':
        this.deleteConfirm(data);
        break;
    }
  }
  deleteConfirm(data) {
    this.confirmationService.confirm('md','Are you sure?', 'Want to delete '+ data.title)
    .then((confirmed) => {
      if(confirmed){
        this.commonService.putData(environment.deleteNotice+"/"+data.id,null).subscribe(
          (res: any) => {
            console.log(res)
            this.notifyService.showSuccess("Notice successfully deleted..","Thanks!");
            this.noticeList(this.pageNo, this.pageSize);
          },
          (error) => {
            console.log(error);
            this.notifyService.showWarning("Notice not deleted..","Fail!");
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
    this.pageSize = 10
    this.noticeList(this.pageNo, this.pageSize);
  }

  pageChangeEventLogHistory(pageNo: number){
    this.pageNoLog = pageNo;
    this.getTemplatetatusLogHistory(this.templeteId);
  }
  openTempleteStatusLogHistory(content, data) {
    this.templeteId = data.id;
    this.getTemplatetatusLogHistory(data.id);
    this.modalService.open(content, { size: 'xl', ariaLabelledBy: 'modal-basic-title' }).result.then((result) => {
      this.closeResult = `Closed with: ${result}`;
    }, (reason) => {
      this.closeResult = `Dismissed ${this.getDismissReason(reason)}`;
    });
  }
  private getDismissReason(reason) {
    if (reason === ModalDismissReasons.ESC) {
      return 'by pressing ESC';
    } else if (reason === ModalDismissReasons.BACKDROP_CLICK) {
      return 'by clicking on a backdrop';
    } else {
      return `with: ${reason}`;
    }
  }
  getTemplatetatusLogHistory(templeteId){
    let templeteType = 'Notice'
    this.commonService.getData(environment.templeteStatusLogHistory +'/'+templeteId+'/'+templeteType+'/'+this.pageNoLog+'/'+this.pageSizeLog).subscribe(
      (res: any) => {
        this.Log_History= res.data;
        this.totalRecorLog = res.totalRecords;
        console.log(this.Log_History)
      },
      (error) => {
        console.log(error)
      }
    );
  }

  getMenuPermissionList()
  {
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
}
