import { HttpClient } from '@angular/common/http';
import { Component, HostListener, OnInit } from '@angular/core';
import { FormBuilder, FormGroup } from '@angular/forms';
import { Router } from '@angular/router';
import { ModalDismissReasons, NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { ToastrService } from 'ngx-toastr';
import { CommonService } from 'src/app/shared/service/common.service';
import { ConfirmationService } from 'src/app/shared/service/confirmation.service';
import { NotificationService } from 'src/app/shared/service/notification.service';
import { environment } from 'src/environments/environment';
import { ClientSettings } from 'src/settings/clientSettings';
import { ApicommisionmatrixLogComponent } from '../apicommisionmatrix-log/apicommisionmatrix-log.component';

@Component({
  selector: 'app-apicommissionmatrix-list',
  templateUrl: './apicommissionmatrix-list.component.html',
  styleUrls: ['./apicommissionmatrix-list.component.scss']
})
export class ApicommissionmatrixListComponent implements OnInit {
  client: ClientSettings  = new ClientSettings();
  clientInfo :any;

  public apicomissionMatrix_list = []
  pageNo: number = 1;
  pageSize = 30;
  totalRecords : number = 0;
  pageNoLog: number = 1;
  apiMatrixId: any;
  closeResult: string;
  Log_History =[];
  pageSizeLog = 30;
  public actionPermission_list =[];
  public searchForm: FormGroup;
  apiList=[];
  airlineList=[];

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

  constructor(  
				private formBuilder: FormBuilder,
				private modalService: NgbModal,
                private confirmationService:ConfirmationService,
                private http: HttpClient, 
                public _commonService: CommonService, 
                private router: Router, 
                private toastr: ToastrService, 
                private notifyService: NotificationService) {
  }
  onClickClear() {
    this.searchForm.reset();
    // this.apiuserList();
  }
  ngOnInit(): void {
this.searchForm = this.formBuilder.group({
      apiId: [null],
      airlineCode: [null],
      sourceAirports: [''],
      destinationAirports:[''],
      Commission:[null]
    });  this.clientInfo = this.client.getClientInfo();
    this.getMenuPermissionList(); 
    this.apiComissionList();
    this.getApiList();
    this.getAirlineList();  }
  customEvent(flag,data) {
    console.log(flag)
    switch (flag) {
      case 'editEvent':
        {
          this.router.navigate(['/apis/apicomissionmatrix-update/' + data.id]);
        }

        break;
      case 'deleteEvent':
        this.deleteConfirm(data)
        break;
    }
  }
  deleteConfirm(data) {
    this.confirmationService.confirm('md','Are you sure?', 'Want to delete '+ data.apiName)
    .then((confirmed) => {
      if(confirmed){
        this._commonService.putData(environment.apiComissionMatrixList + "/Delete/" + data.id, null).subscribe(
          (res: any) => {
            console.log(res)
            this.notifyService.showSuccess("API Comission Matrix successfully deleted..", "Thanks!");
            this.apiComissionList();
          },
          (error) => {
            console.log(error);
            this.notifyService.showWarning("API Comission Matrix not deleted..", "Fail!");
          }
        );
      }
    })
    .catch((err) =>
    {
      console.log(err)
    });
  }

  createEvent() {
    this.router.navigate(['/apis/apicomissionmatrix-entry']);
  }
  isFilter=false;
  apiComissionListFilter(){
    this.isFilter=true;
    this.apiComissionList();
  }
  apiComissionList() {
    if(this.isFilter){
      this.pageNo=1;
    }
      this.apicomissionMatrix_list=[];
      this.totalRecords =0;
      this._commonService.postData(environment.apiComissionMatrixAll +`?pageNumber=${this.pageNo}&pageSize=${this.pageSize}`,this.searchForm.value).subscribe(
      (res: any) => {
        this.apicomissionMatrix_list = res.data;
        this.totalRecords = res.totalRecords;
        console.log(this.apicomissionMatrix_list)
      },
      (error) => {
        console.log(error)
      }
    );
    this.isFilter=false;
  }

  pageChangeEvent(pageNo: number) {
    this.pageNo = pageNo;
    this.apiComissionList();
  }

getApiList() {
    
    this._commonService.getData(environment.apiDrpodownList).subscribe(
      (res: any) => {
          this.apiList = res;
      },
      error => {
        // this.notifyService.showError("Data Not Found.", "Please Try again!");
      }
    );
  }
  getAirlineList() {
    
    this._commonService.getData(environment.airlineListDropdown).subscribe(
      (res: any) => {
        console.log(res)
          this.airlineList = res;
          //this.dynamicmarkupForm.controls.apiId.setValue(this.dynamicmarkup.apiId);
      },
      error => {
        // this.notifyService.showError("Data Not Found.", "Please Try again!");
      }
    );
  }
  pageChangeEventLogHistory(pageNo: number){
    this.pageNoLog = pageNo;
    this.getApiComMatrixStatusLogHistory(this.apiMatrixId);
  }
   openApiComMatrixStatusLogHistory(data) {
    const modalRef = this.modalService.open(ApicommisionmatrixLogComponent, {
      size: 'xl',
      backdrop: 'static',
      scrollable: true
    });
    modalRef.componentInstance.data = data;

    modalRef.result.then(() => {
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
  getApiComMatrixStatusLogHistory(apiMatrixId){
    this._commonService.getData(environment.apiComMatrixLogHistory +'/'+apiMatrixId+'/'+this.pageNoLog+'/'+this.pageSizeLog).subscribe(
      (res: any) => {
        this.Log_History= res.data;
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
