import { HttpClient } from '@angular/common/http';
import { Component, HostListener, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { ToastrService } from 'ngx-toastr';
import { CommonService } from 'src/app/shared/service/common.service';
import { ConfirmationService } from 'src/app/shared/service/confirmation.service';
import { NotificationService } from 'src/app/shared/service/notification.service';
import { environment } from 'src/environments/environment';

@Component({
  selector: 'app-currencyconversion-list',
  templateUrl: './currencyconversion-list.component.html',
  styleUrls: ['./currencyconversion-list.component.scss']
})
export class CurrencyconversionListComponent implements OnInit {

  public currencyconversion_list = []
  pageNo: number = 1;
  pageSize = 30;
  totalRecords : number;
  currencyName:"";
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

  constructor(private confirmationService:ConfirmationService,
              private http:HttpClient,
              public _commonService: CommonService,
              private router:Router,
              private toastr: ToastrService,
              private notifyService : NotificationService) {  }

  ngOnInit() {
    this.getMenuPermissionList();
    this.currencyconversionList(this.pageNo, this.pageSize);
    this.getCurrencyFromWebconfig();
  }
  currencyconversionList(pageNo, pageSize) {
    this._commonService.getData(environment.currencyconversionList+`?pageNumber=${pageNo}&pageSize=${pageSize}`).subscribe(
      (res: any) => {
        
        this.currencyconversion_list=res.data;
        this.totalRecords = res.totalRecords;
        console.log(this.currencyconversion_list)
      },
      (error) => {
        console.log(error)
      }
    );
  }
  createEvent()
  {
      localStorage.setItem("rowData", "");
      this.router.navigate(['/apis/currencyconversion-entry/Add']);
    
  }
  customEvent(event, data) {
    switch ( event) {
      case 'editEvent':
        {
          console.log(data)
          localStorage.setItem("rowData", JSON.stringify(data));
          this.router.navigate(['/apis/currencyconversion-entry/Edit']);
        }
       
        break;
      case 'historyEvent':
        {
          console.log(data)
          localStorage.setItem("rowData", JSON.stringify(data));
          this.router.navigate(['/apis/currencyconversion-history']);
        }
       
        break;
      case 'deleteEvent':
        this.deleteConfirm(data);
        break;
    }
  }
  deleteConfirm(data) {
    this.confirmationService.confirm('md','Are you sure?', 'Want to delete '+ data.currencyName)
    .then((confirmed) => {
      if(confirmed){
        this._commonService.putData(environment.deleteCurrencyconversion+"/"+data.id,null).subscribe(
          (res: any) => {
            console.log(res)
            this.notifyService.showSuccess("Currency Conversion successfully deleted..","Thanks!");
            this.currencyconversionList(this.pageNo, this.pageSize);
          },
          (error) => {
            console.log(error);
            this.notifyService.showWarning("Currency Conversion not deleted..","Fail!");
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
    this.currencyconversionList(this.pageNo, this.pageSize);
  }
  getCurrencyFromWebconfig(){
    this._commonService.getData(environment.baseCurrency).subscribe(
      (res: any) => {
        this.currencyName=res;
        console.log('base currency :', res)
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