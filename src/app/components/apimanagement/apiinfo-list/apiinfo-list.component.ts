import { HttpClient } from '@angular/common/http';
import { Component, HostListener, OnInit } from '@angular/core';
import { FormBuilder, FormGroup } from '@angular/forms';
import { Router } from '@angular/router';
import { ModalDismissReasons, NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { Width } from 'ngx-owl-carousel-o/lib/services/carousel.service';
import { ToastrService } from 'ngx-toastr';
import { CommonService } from 'src/app/shared/service/common.service';
import { ConfirmationService } from 'src/app/shared/service/confirmation.service';
import { NotificationService } from 'src/app/shared/service/notification.service';
import { environment } from 'src/environments/environment';

@Component({
  selector: 'app-apiinfo-list',
  templateUrl: './apiinfo-list.component.html',
  styleUrls: ['./apiinfo-list.component.scss']
})
export class ApiinfoListComponent implements OnInit {

  public apiinfo_list = []
  pageNo: number = 1;
  pageNoLog: number = 1;
  pageSize = 30;
  pageSizeLog = 30;
  totalRecords : number;
  totalRecordsLog: number;
  public searchForm: FormGroup;
  public apitypeList=[];
  public apiinfoLog_History = [];
  public closeResult: string;
  apiId: any;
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
          : `calc(100vh - ${style.marginTop} - 220px`;
      }
    }, 0.5);
  }

  constructor(  private modalService: NgbModal,
                private confirmationService:ConfirmationService,
                private http:HttpClient,
                private formBuilder: FormBuilder,
                public _commonService: CommonService,
                private router:Router,
                private toastr: ToastrService,
                private notifyService : NotificationService) 
                {
    this.createForm();
  }

  createForm() {

    this.searchForm = this.formBuilder.group({
      apiTypeId: [null]
    })
  }
 
  getApitypeList() {
    this._commonService.getData(environment.apitypeDropdownList).subscribe(
      (res: any) => {
          this.apitypeList = res;
          console.log(this.apitypeList)
      },
      error => {
        // this.notifyService.showError("Data Not Found.", "Please Try again!");
      }
    );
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
    this.getApitypeList();
    this.apiinfoList();
  }
  apiinfoList() {
    let apiTypeId=this.searchForm.controls.apiTypeId.value??0;
    this._commonService.getData(environment.apiInfoList +`?apiTypeId=${apiTypeId}&pageNumber=${this.pageNo}&pageSize=${this.pageSize}`).subscribe(
      (res: any) => {
        
        this.apiinfo_list=res.data;
        this.totalRecords = res.totalRecords;
        console.log(this.apiinfo_list)
      },
      (error) => {
        console.log(error)
      }
    );
  }
  createEvent()
  {
      localStorage.setItem("rowData", "");
      this.router.navigate(['/apis/apiinfo-entry/Add']);
    
  }
  customEvent(event,data) {
    switch ( event) {
      case 'editEvent':
        {
          console.log(data)
          localStorage.setItem("rowData", JSON.stringify(data));
          this.router.navigate(['/apis/apiinfo-entry/Edit']);
        }
       
        break;
      case 'deleteEvent':
        this.deleteConfirm(data);
        break;
      case 'statusEvent':
          this.apiStatusChange(data)
          break;

      case 'historyEvent':
        {
          console.log(data)
          //localStorage.setItem("rowData", JSON.stringify(data));
          //this.router.navigate(['/apis/apiinfo-entry']);
        }
        break;    
    }
  }
  apiStatusChange(data) {
    if(data.isActive){
      this.confirmationService.confirm('md','Are you sure?', 'Want to Inactive Api '+data.name)
      .then((confirmed) => {
        if(confirmed){
          this._commonService.putData(environment.apiInfoStatus+"/"+data.id, null).subscribe(
            (res: any) => {
              console.log(res)
              this.notifyService.showSuccess("Api successfully Inactive..","Thanks!");
              this.apiinfoList();
            },
            (error) => {
              console.log(error);
              this.notifyService.showWarning("Api not Inactive..","Fail!");
            }
          );
        }
      })
      .catch(() =>
      {});
    }
    else{
      this.confirmationService.confirm('md','Are you sure?', 'Want to Activated Api '+data.name)
      .then((confirmed) => {
        if(confirmed){
          this._commonService.putData(environment.apiInfoStatus+"/"+data.id, null).subscribe(
            (res: any) => {
              console.log(res)
              this.notifyService.showSuccess("Api successfully Activated..","Thanks!");
              this.apiinfoList();
            },
            (error) => {
              console.log(error);
              this.notifyService.showWarning("Api not Activated..","Fail!");
            }
          );
        }
      })
      .catch(() =>
      {});
    }
  }
  deleteConfirm(data) {
    this.confirmationService.confirm('md','Are you sure?', 'Want to delete '+ data.name)
    .then((confirmed) => {
      if(confirmed){
        this._commonService.putData(environment.deleteApiInfo+"/"+data.id,null).subscribe(
          (res: any) => {
            console.log(res)
            this.notifyService.showSuccess("Api Info successfully deleted..","Thanks!");
            this.apiinfoList();
          },
          (error) => {
            console.log(error);
            this.notifyService.showWarning("Api Info not deleted..","Fail!");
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
    this.apiinfoList();
  }
  
  pageChangeEventLogHistory(pageNo: number) {
    this.pageNoLog = pageNo;
    this.getApiInfoLogHistory(this.apiId);
  }
  getApiInfoLogHistory(apiId){
    this._commonService.getData(environment.apiInfoStatusLogHistory +'/'+apiId+'/'+this.pageNoLog+'/'+this.pageSizeLog).subscribe(
      (res: any) => {
        this.apiinfoLog_History= res.data;
        this.totalRecordsLog = res.totalRecords;
        console.log(this.apiinfoLog_History)
      },
      (error) => {
        console.log(error)
      }
    );
  }

  openApiInfoStatusLogHistory(content, data) {
    this.pageNoLog = 1;
    this.apiId = data.id;
    this.getApiInfoLogHistory(data.id);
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
}