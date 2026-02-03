import { HttpClient } from '@angular/common/http';
import { Component, HostListener, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { ToastrService } from 'ngx-toastr';
import { CommonService } from 'src/app/shared/service/common.service';
import { ConfirmationService } from 'src/app/shared/service/confirmation.service';
import { NotificationService } from 'src/app/shared/service/notification.service';
import { environment } from 'src/environments/environment';
import {  NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { CategoryListHistoryComponent } from './category-list-history/category-list-history.component';

@Component({
  selector: 'app-category-list',
  templateUrl: './category-list.component.html',
  styleUrls: ['./category-list.component.scss']
})
export class CategoryListComponent implements OnInit {
  public category_list = []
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

  constructor(private confirmationService:ConfirmationService,private http:HttpClient,public _commonService: CommonService,private router:Router,private toastr: ToastrService,private _ModalService: NgbModal,private notifyService : NotificationService) {
  }
  ngOnInit() {
    this.getMenuPermissionList();
    this.categoryList(this.pageNo, this.pageSize);
  }
  categoryList(pageNo, pageSize) {
    this._commonService.getData(environment.categoryList +`?pageNumber=${pageNo}&pageSize=${pageSize}`).subscribe(
      (res: any) => {
        
        this.category_list=res.data;
        this.totalRecords = res.totalRecords;
        console.log(this.category_list)
      },
      (error) => {
        console.log(error)
      }
    );
  }
  createEvent()
  {
      localStorage.setItem("rowData", "");
      this.router.navigate(['/apis/category-entry/Add']);
    
  }
  customEvent(event, data) {
    switch ( event) {
      case 'editEvent':
        {
          console.log(data)
          localStorage.setItem("rowData", JSON.stringify(data));
          this.router.navigate(['/apis/category-entry/Edit']);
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
        this._commonService.putData(environment.deleteCategory+"/"+data.id,null).subscribe(
          (res: any) => {
            console.log(res)
            this.notifyService.showSuccess("Category successfully deleted..","Thanks!");
            this.categoryList(this.pageNo, this.pageSize);
          },
          (error) => {
            console.log(error);
            this.notifyService.showWarning(error.error.text, "Fail!");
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
    this.categoryList(this.pageNo, this.pageSize);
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
  openHistory(data) {
    const modalRef = this._ModalService.open(CategoryListHistoryComponent, {
      size: 'xl',
      backdrop: 'static',
      scrollable: true
    });
    
    modalRef.componentInstance.data = data;
  
    modalRef.result.then(() => {
    });
  }
}