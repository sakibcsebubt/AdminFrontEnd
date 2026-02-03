import { HttpClient } from '@angular/common/http';
import { Component, HostListener, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { ModalDismissReasons, NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { ToastrService } from 'ngx-toastr';
import { CommonService } from 'src/app/shared/service/common.service';
import { ConfirmationService } from 'src/app/shared/service/confirmation.service';
import { NotificationService } from 'src/app/shared/service/notification.service';
import { environment } from 'src/environments/environment';
import { ClientSettings } from 'src/settings/clientSettings';

@Component({
  selector: 'app-emailtemplate-list',
  templateUrl: './emailtemplate-list.component.html',
  styleUrls: ['./emailtemplate-list.component.scss']
})
export class EmailtemplateListComponent implements OnInit {
  client: ClientSettings  = new ClientSettings();
  clientInfo :any;
  public actionPermission_list =[];
  public emailtemplate_list = []
  pageNo: number = 1;
  pageSize = 30;
  totalRecords : number;
  Log_History =[];
  totalRecorLog: number;
  pageSizeLog = 30;
  pageNoLog = 1;
  closeResult: string;
  templeteId: any;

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

  constructor(private modalService: NgbModal,private confirmationService:ConfirmationService,private http:HttpClient,public _commonService: CommonService,private router:Router,private toastr: ToastrService,private notifyService : NotificationService) {
  }

  ngOnInit() {
    this.clientInfo = this.client.getClientInfo();
    this.getMenuPermissionList();
    this.emailtemplateList(this.pageNo, this.pageSize);
  }
  emailtemplateList(pageNo, pageSize) {
    this._commonService.getData(environment.emailtemplateList+`?pageNumber=${pageNo}&pageSize=${pageSize}`).subscribe(
      (res: any) => {

        this.emailtemplate_list=res.data;
        this.totalRecords = res.totalRecords;
        console.log(this.emailtemplate_list)
      },
      (error) => {
        console.log(error)
      }
    );
  }
  createEvent()
  {
      localStorage.setItem("rowData", "");
      this.router.navigate(['/apis/emailtemplate-entry/Add']);

  }
  customEvent(event, data) {
    switch ( event) {
      case 'editEvent':
        {
          localStorage.setItem("rowData", JSON.stringify(data));
          this.router.navigate(['/apis/emailtemplate-entry/Edit']);
        }

        break;
        case 'viewEvent':
          {
            localStorage.setItem("rowData", JSON.stringify(data));
            this.router.navigate(['/apis/emailtemplate-view']);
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
        this._commonService.putData(environment.deleteEmailtemplate+"/"+data.id,null).subscribe(
          (res: any) => {
            console.log(res)
            this.notifyService.showSuccess("Email Template successfully deleted..","Thanks!");
            this.emailtemplateList(this.pageNo, this.pageSize);
          },
          (error) => {
            console.log(error);
            this.notifyService.showWarning("Email Template not deleted..","Fail!");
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
    this.emailtemplateList(this.pageNo, this.pageSize);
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
    let templeteType = 'Email'
    this._commonService.getData(environment.templeteStatusLogHistory +'/'+templeteId+'/'+templeteType+'/'+this.pageNoLog+'/'+this.pageSizeLog).subscribe(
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
