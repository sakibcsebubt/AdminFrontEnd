import { HttpClient } from '@angular/common/http';
import { Component, HostListener, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { ToastrService } from 'ngx-toastr';
import { CommonService } from 'src/app/shared/service/common.service';
import { ConfirmationService } from 'src/app/shared/service/confirmation.service';
import { NotificationService } from 'src/app/shared/service/notification.service';
import { environment } from 'src/environments/environment';

@Component({
  selector: 'app-marquee-list',
  templateUrl: './marquee-list.component.html',
  styleUrls: ['./marquee-list.component.scss']
})
export class MarqueeListComponent implements OnInit {
  public actionPermission_list =[];
  public marquee_list = []
  pageNo: number = 1;
  pageSize = 30;
  totalRecords : number;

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
          : `calc(100vh - ${style.marginTop} - 180px)`;
      }
    }, 0.5);
  }

  constructor(  private confirmationService:ConfirmationService,
                private http:HttpClient,
                public commonService: CommonService,
                private router:Router,
                private toastr: ToastrService,
                private notifyService : NotificationService) {
  }

  ngOnInit() {
    this.getMenuPermissionList();
    this.marqueeList(this.pageNo, this.pageSize);
  }
  marqueeList(pageNo, pageSize) {
    this.commonService.getData(environment.marqueeList+`?pageNumber=${pageNo}&pageSize=${pageSize}`).subscribe(
      (res: any) => {
        
        this.marquee_list=res.data;
        this.totalRecords = res.totalRecords;
        console.log(this.marquee_list)
      },
      (error) => {
        console.log(error)
      }
    );
  }
  createEvent()
  {
      localStorage.setItem("rowData", "");
      this.router.navigate(['/apis/marquee-entry/Add']);
    
  }
  customEvent(event, data) {
    switch ( event) {
      case 'editEvent':
        {
          console.log(data)
          localStorage.setItem("rowData", JSON.stringify(data));
          this.router.navigate(['/apis/marquee-entry/Edit']);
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
        this.commonService.putData(environment.deleteMarquee+"/"+data.id,null).subscribe(
          (res: any) => {
            console.log(res)
            this.notifyService.showSuccess("Marquee successfully deleted..","Thanks!");
            this.marqueeList(this.pageNo, this.pageSize);
          },
          (error) => {
            console.log(error);
            this.notifyService.showWarning("Marquee not deleted..","Fail!");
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
    this.marqueeList(this.pageNo, this.pageSize);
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
