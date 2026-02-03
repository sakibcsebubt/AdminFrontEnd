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
  selector: 'app-apicredential-list',
  templateUrl: './apicredential-list.component.html',
  styleUrls: ['./apicredential-list.component.scss']
})
export class ApicredentialListComponent implements OnInit {
  client: ClientSettings  = new ClientSettings();
  clientInfo :any;

  public apicredential_list = []
  pageNo: number = 1;
  pageSize = 30;
  totalRecords : number;
  pageNoLog: number = 1;
  apiCredentialId: any;
  closeResult: string;
  pageSizeLog = 30;
  Log_History =[];
  totalRecorLog: number;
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

  constructor(private modalService: NgbModal,private confirmationService:ConfirmationService,private http:HttpClient,public _commonService: CommonService,private router:Router,private toastr: ToastrService,private notifyService : NotificationService) {
  }

  ngOnInit() {
    this.getMenuPermissionList();
    this.clientInfo = this.client.getClientInfo();
    this.apiinfoList(this.pageNo, this.pageSize);
  }
  apiinfoList(pageNo, pageSize) {
    this._commonService.getData(environment.apicredentialList +`?pageNumber=${pageNo}&pageSize=${pageSize}`).subscribe(
      (res: any) => {

        this.apicredential_list=res.data;
        this.totalRecords = res.totalRecords;
        console.log(this.apicredential_list)
      },
      (error) => {
        console.log(error)
      }
    );
  }
  createEvent()
  {
      localStorage.setItem("rowData", "");
      this.router.navigate(['/apis/apicredential-entry/Add']);

  }
  customEvent(event, data) {
    switch ( event) {
      case 'editEvent':
        {
          console.log(data)
          localStorage.setItem("rowData", JSON.stringify(data));
          this.router.navigate(['/apis/apicredential-entry/Edit']);
        }

        break;
      case 'deleteEvent':
        this.deleteConfirm(data);
        break;
    }
  }
  deleteConfirm(data) {
    this.confirmationService.confirm('md','Are you sure?', 'Want to delete '+ data.apiName)
    .then((confirmed) => {
      if(confirmed){
        this._commonService.putData(environment.deleteApicredential+"/"+data.id,null).subscribe(
          (res: any) => {
            console.log(res)
            this.notifyService.showSuccess("Api User Credential successfully deleted..","Thanks!");
            this.apiinfoList(this.pageNo, this.pageSize);
          },
          (error) => {
            console.log(error);
            this.notifyService.showWarning("Api User Credential not deleted..","Fail!");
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
    this.apiinfoList(this.pageNo, this.pageSize);
  }


  pageChangeEventLogHistory(pageNo: number){
    this.pageNoLog = pageNo;
    this.getApiCredentialStatusLogHistory(this.apiCredentialId);
  }
  openApiCredentialStatusLogHistory(content, data) {
    this.apiCredentialId = data.id;
    this.getApiCredentialStatusLogHistory(data.id);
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
  getApiCredentialStatusLogHistory(apiCredentialId){
    this._commonService.getData(environment.apiUserCredentialStatusLogHistory +'/'+apiCredentialId+'/'+this.pageNoLog+'/'+this.pageSizeLog).subscribe(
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
