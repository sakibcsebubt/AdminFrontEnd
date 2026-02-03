import { HttpClient } from '@angular/common/http';
import { Component, HostListener, OnInit } from '@angular/core';
import { FormBuilder, FormGroup } from '@angular/forms';
import { Router } from '@angular/router';
import { ToastrService } from 'ngx-toastr';
import { CommonService } from 'src/app/shared/service/common.service';
import { NotificationService } from 'src/app/shared/service/notification.service';
import { environment } from 'src/environments/environment';
import {  NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { CurrencyListHistoryComponent } from './currency-list-hsitory/currency-list-history.component';

@Component({
  selector: 'app-currency-list',
  templateUrl: './currency-list.component.html',
  styleUrls: ['./currency-list.component.scss']
})
export class CurrencyListComponent implements OnInit {
  public actionPermission_list =[];
  public currency_list = []
  pageNo: number = 1;
  pageSize = 30;
  totalRecords : number;
  isCollapsed: boolean = true;
  public searchForm: FormGroup;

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

  constructor(private http:HttpClient, private formBuilder: FormBuilder,public _commonService: CommonService,private router:Router,private toastr: ToastrService,private _ModalService: NgbModal,private notifyService : NotificationService) {
    this.createForm();
  }

  createForm() {

    this.searchForm = this.formBuilder.group({
      roleId: [null]
    })
  }
 

  ngOnInit() {
    this.getMenuPermissionList();
    this.currencyList();
  }
 

  currencyList() {
    let roleId=this.searchForm.controls.roleId.value??0;
    this._commonService.getData(environment.currencyList +`?pageNumber=${this.pageNo}&pageSize=${this.pageSize}`).subscribe(
      (res: any) => {
        
        this.currency_list=res.data;
        this.totalRecords = res.totalRecords;
        console.log(this.currency_list)
      },
      (error) => {
        console.log(error)
      }
    );
  }
  createEvent()
  {
      localStorage.setItem("rowData", "");
      this.router.navigate(['/currencies/currency-entry/Add']);
  }

  customEvent(flag,event) {
    console.log(flag)
    switch (flag) {
      case 'editEvent':
        {
          localStorage.setItem("rowData", JSON.stringify(event));
          this.router.navigate(['/currencies/currency-entry/Edit']);
        }
        break;
      case 'deleteEvent':
        this.deleteConfirm(event)
        break;
    }
  }
  deleteConfirm(event) {
    let text = "Are you confirm! Currency will be deleted?";
    if (confirm(text) == true) {
      this._commonService.putData(environment.deleteCurrency+"/"+event.id,null).subscribe(
        (res: any) => {
          console.log(res)
          this.notifyService.showSuccess("Currency successfully deleted..","Thanks!");
          this.currencyList();
        },
        (error) => {
          console.log(error);
          this.notifyService.showWarning("Currency not deleted..","Fail!");
        }
      );
    } 
  }

  pageChangeEvent(pageNo: number) {
    this.pageNo = pageNo;
    this.pageSize = 10
    this.currencyList();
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
    const modalRef = this._ModalService.open(CurrencyListHistoryComponent, {
      size: 'xl',
      backdrop: 'static',
      scrollable: true
    });
    
    modalRef.componentInstance.data = data;
  
    modalRef.result.then(() => {
    });
  }
  

}
