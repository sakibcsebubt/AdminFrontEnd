import {HttpClient} from '@angular/common/http';
import {Component, HostListener, OnInit} from '@angular/core';
import {FormBuilder, FormGroup} from '@angular/forms';
import {Router} from '@angular/router';
import { ModalDismissReasons, NgbModal } from '@ng-bootstrap/ng-bootstrap';
import {ToastrService} from 'ngx-toastr';
import {CommonService} from 'src/app/shared/service/common.service';
import {ConfirmationService} from 'src/app/shared/service/confirmation.service';
import {NotificationService} from 'src/app/shared/service/notification.service';
import {environment} from 'src/environments/environment';

@Component({
  selector: 'app-userapi-list',
  templateUrl: './userapi-list.component.html',
  styleUrls: ['./userapi-list.component.scss']
})
export class UserapiListComponent implements OnInit {
  public userApiSearchForm: FormGroup;
  public apiuser_list = [];
  pageNo = 1;
  pageSize = 30;
  totalRecords: number;
  closeResult: string;
  pageNoLog = 1;
  pageSizeLog = 30;
  supplierLog_History = [];
  totalRecordsLog = 0;
  userApiId: any;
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
          : `calc(100vh - ${style.marginTop} - 250px`;
      }
    }, 0.5);
  }

  constructor(  private modalService: NgbModal,
                private formBuilder: FormBuilder, 
                private confirmationService: ConfirmationService,
                private http: HttpClient, 
                public _commonService: CommonService, 
                private router: Router,
                private toastr: ToastrService, 
                private notifyService: NotificationService) { }

  ngOnInit() {
    this.getMenuPermissionList();
    this.createAccountForm();
    this.apiuserList();
  }

  createAccountForm() {
    this.userApiSearchForm = this.formBuilder.group({
      userName: [''],
      supplierName: [''],
      roleName: ['B2B']
    });
  }

  searchdata(){
    this.pageNo = 1;
  this.pageSize = 30;
    this.apiuserList();
  }
  apiuserList() {
    this._commonService.postData(environment.userapiListAll + `?pageNumber=${this.pageNo}&pageSize=${this.pageSize}`,
      this.userApiSearchForm.value).subscribe(
      (res: any) => {
        this.apiuser_list = res.data;
        this.totalRecords = res.totalRecords;
        console.log(this.apiuser_list);
      },
      (error) => {
        console.log(error);
      }
    );
  }

  createEvent() {
    localStorage.setItem('rowData', '');
    this.router.navigate(['/apis/userapi-entry/0/Add']);

  }

  customEvent(event, data) {
    switch (event) {
      case 'editEvent': {
        console.log(data);
        localStorage.setItem('rowData', JSON.stringify(data));
        this.router.navigate(['/apis/userapi-entry/0/Edit']);
      }

        break;
      case 'deleteEvent':
        this.deleteConfirm(data);
        break;
      case 'statusEvent':
        this.asociteUserStatusChange(data);
        break;
    }
  }

  asociteUserStatusChange(event) {
    if (event.isActive) {
      this.confirmationService.confirm('md', 'Are you sure?', 'Want to Inactive user ' + event.agentName)
        .then((confirmed) => {
          if (confirmed) {
            this._commonService.putData(environment.userApiStatusChange + '/' + event.id, null).subscribe(
              (res: any) => {
                this.notifyService.showSuccess('User successfully Inactive..', 'Thanks!');
                this.apiuserList();
              },
              (error) => {
                this.notifyService.showWarning('User not Inactive..', 'Fail!');
              }
            );
          }
        })
        .catch((err) => {
          console.log(err);
        });
    } else {
      this.confirmationService.confirm('md', 'Are you sure?', 'Want to Activated user ' + event.agentName)
        .then((confirmed) => {
          if (confirmed) {
            this._commonService.putData(environment.userApiStatusChange + '/' + event.id, null).subscribe(
              (res: any) => {
                this.notifyService.showSuccess('User successfully Activated..', 'Thanks!');
                this.apiuserList();
              },
              (error) => {
                this.notifyService.showWarning('User not Activated..', 'Fail!');
              }
            );
          }
        })
        .catch(() => {
        });
    }
  }

  deleteConfirm(data) {
    this.confirmationService.confirm('md', 'Are you sure?', 'Want to delete ' + data.apiName)
      .then((confirmed) => {
        if (confirmed) {
          this._commonService.putData(environment.deleteUserapi + '/' + data.id, null).subscribe(
            (res: any) => {
              console.log(res);
              this.notifyService.showSuccess('User Api successfully deleted..', 'Thanks!');
              this.apiuserList();
            },
            (error) => {
              console.log(error);
              this.notifyService.showWarning('User Api not deleted..', 'Fail!');
            }
          );
        }
      }).catch((err) => {
      console.log(err);
    });
  }

  pageChangeEvent(pageNo: number) {
    this.pageNo = pageNo;
    this.apiuserList();
  }

  onClickClear() {
    this.userApiSearchForm.controls.userName.setValue('');
    this.userApiSearchForm.controls.supplierName.setValue('');
    // this.apiuserList();
  }

  loadUser(channel) {
    this.userApiSearchForm.controls.roleName.setValue(channel);
    this.apiuserList();
  }

  pageChangeEventLogHistory(pageNo: number) {
    this.pageNoLog = pageNo;
    this.getSupplierInfoLogHistory(this.userApiId);
  }
  getSupplierInfoLogHistory(userApiId){
    this._commonService.getData(environment.supplierStatusLogHistory +'/'+userApiId+'/'+this.pageNoLog+'/'+this.pageSizeLog).subscribe(
      (res: any) => {
        this.supplierLog_History= res.data;
        this.totalRecordsLog = res.totalRecords;
        console.log(this.supplierLog_History)
      },
      (error) => {
        console.log(error)
      }
    );
  }

  openApiInfoStatusLogHistory(content, data) {
    this.userApiId = data.id;
    this.getSupplierInfoLogHistory(data.id);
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