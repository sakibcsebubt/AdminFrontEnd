import { HttpClient } from '@angular/common/http';
import { Component, HostListener, OnInit } from '@angular/core';
import { FormBuilder, FormGroup } from '@angular/forms';
import { Router } from '@angular/router';
import { ToastrService } from 'ngx-toastr';
import { CommonService } from 'src/app/shared/service/common.service';
import { ConfirmationService } from 'src/app/shared/service/confirmation.service';
import { NotificationService } from 'src/app/shared/service/notification.service';
import { environment } from 'src/environments/environment';

@Component({
  selector: 'app-defaultmarkup-list',
  templateUrl: './defaultmarkup-list.component.html',
  styleUrls: ['./defaultmarkup-list.component.scss']
})
export class DefaultmarkupListComponent implements OnInit {
  public defaultMarkupSearchForm: FormGroup;
  public defaultmarkup_list = []
  pageNo: number = 1;
  pageSize = 30;
  totalRecords: number;
  public role_List = [];
  isCollapsed = false;
  public actionPermission_list =[];

  constructor( private formBuilder: FormBuilder,
               private confirmationService: ConfirmationService, 
               private http: HttpClient,
                public _commonService: CommonService, 
                private router: Router, 
                private toastr: ToastrService, 
                private notifyService: NotificationService) { }
  ngOnInit() {
    this.getMenuPermissionList();
    this.createAccountForm();
    this.defaultmarkupList();
    this.getRoleList();
  }
  createAccountForm() {
    this.defaultMarkupSearchForm = this.formBuilder.group({
      apiName: [''],
      apiType: [''],
      markupType: [''],
      discountType: [''],
      roleName: [null],
    })
  }
  defaultmarkupList() {
    this._commonService.postData(environment.defaultmarkupGetAll + `?pageNumber=${this.pageNo}&pageSize=${this.pageSize}`, this.defaultMarkupSearchForm.value).subscribe(
      (res: any) => {

        this.defaultmarkup_list = res.data;
        this.totalRecords = res.totalRecords;
        console.log(this.defaultmarkup_list)
      },
      (error) => {
        console.log(error)
      }
    );
  }
  createEvent() {
    localStorage.setItem("rowData", "");
    this.router.navigate(['/apis/defaultmarkup-entry/all/all/Add/0']);

  }
  getRoleList() {
    this._commonService.getData(environment.roleDropdownList).subscribe(
      (res: any) => {

        this.role_List = res.filter(f => f.id == 2 || f.id == 3 || f.id == 5 || f.id == 6 || f.id == 19);

      },
      (error) => {

      }
    );
  }
  customEvent(event, data) {
    switch (event) {
      case 'editEvent':
        {
          console.log(data)
          localStorage.setItem("rowData", JSON.stringify(data));
          this.router.navigate(['/apis/defaultmarkup-entry/all/all/Edit/0']);
        }

        break;
      case 'deleteEvent':
        this.deleteConfirm(data);
        break;
      
      case 'logEvent':
        {
          localStorage.setItem("defaultMarkupData", JSON.stringify(data));
          window.open('/reports/markup-log/' + data.id,'_blank');
        }  
    }
  }
  deleteConfirm(data) {

    this.confirmationService.confirm('md', 'Are you sure?', 'Want to delete ' + data.apiName)
      .then((confirmed) => {
        if (confirmed) {
          this._commonService.putData(environment.deleteDefaultmarkup + "/" + data.id, null).subscribe(
            (res: any) => {
              console.log(res)
              this.notifyService.showSuccess("Default Markup successfully deleted..", "Thanks!");
              this.defaultmarkupList();
            },
            (error) => {
              console.log(error);
              this.notifyService.showWarning("Default Markup not deleted..", "Fail!");
            }
          );
        }
      })
      .catch((err) => {
        console.log(err)
      });
  }
  clearForm() {
    this.defaultMarkupSearchForm.reset();
    //this.defaultmarkupList();
  }
  pageChangeEvent(pageNo: number) {
    this.pageNo = pageNo;
    this.defaultmarkupList();
  }

  searchCollapse() {
    this.isCollapsed = !this.isCollapsed;
    this.onResize(null);
  }

  @HostListener('window:resize', ['$event'])
  onResize(event: any) {
    setTimeout(() => {
      const style = window.getComputedStyle(document.getElementById('main-page-body'));
      const searchElement = document.getElementById('search');
      const targetDiv = document.getElementById('auto-height');
      if (targetDiv) {
        targetDiv.style.maxHeight = searchElement ? `calc(100vh - ${style.marginTop} - ${searchElement.clientHeight}px - 180px)` :
          `calc(100vh - ${style.marginTop} - 80px`;
      }
    }, .5);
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