import {Component, OnInit} from '@angular/core';
import {FormBuilder, FormGroup, Validators} from '@angular/forms';
import {ActivatedRoute, Router} from '@angular/router';
import { ModalDismissReasons, NgbModal } from '@ng-bootstrap/ng-bootstrap';
import {ResponseData} from 'src/app/shared/models/ResponseData';
import {UserApi} from 'src/app/shared/models/UserApi';
import {CommonService} from 'src/app/shared/service/common.service';
import {ConfirmationService} from 'src/app/shared/service/confirmation.service';
import {NotificationService} from 'src/app/shared/service/notification.service';
import {environment} from 'src/environments/environment';

@Component({
  selector: 'app-userapi-entry',
  templateUrl: './userapi-entry.component.html',
  styleUrls: ['./userapi-entry.component.scss']
})
export class UserapiEntryComponent implements OnInit {
  [x: string]: any;

  public apiUserForm: FormGroup;
  public isEdit = false;
  userApi: UserApi = new UserApi();
  public apiuserList = [];
  public userList = [];
  public apiList = [];
  public userApiId;
  public pageNoLog = 1;
  public pageSizeLog = 30;
  public supplierLog_History =[];

  public apiuser_list = [];
  pageNo = 1;
  pageSize = 30;
  totalRecords: number;

  currentRoleName = 'B2B';

  constructor(private formBuilder: FormBuilder,
              private confirmationService: ConfirmationService,
              private router: Router, private route: ActivatedRoute,
              private commonSevice: CommonService,
              private notifyService: NotificationService,
              private modalService: NgbModal,) {
    this.createForm();
    this.createSearchForm();
  }

  createSearchForm() {
    this.searchForm = this.formBuilder.group({
      userName: [''],
      supplierName: [''],
      roleName: ['']
    });
  }

  createForm() {
    this.apiUserForm = this.formBuilder.group({
      id: [0],
      apiUserId: [null, Validators.required],
      apiId: [null, Validators.required],
      isActive: [true],
      roleName: [this.currentRoleName]
    });
  }

  ngOnInit() {
    this.getApiuserList();
    this.getUserList();
    this.getApiList();
    if (localStorage.getItem('rowData') !== '') {
      this.userApi = JSON.parse(localStorage.getItem('rowData'));
      console.log('row data', this.userApi);
      this.isEdit = true;

      this.apiUserForm.patchValue({
        id: this.userApi.id ?? 0,
        apiUserId: this.userApi.apiUserId,
        apiId: this.userApi.apiId,
        isActive: this.userApi.isActive ?? true,
        roleName: this.userApi.roleName
      });
      console.log('api user form data', this.apiUserForm.value);
      this.supplierId = this.userApi.apiId;

    }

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
  pageChangeEventLogHistory(pageNo: number) {
    this.pageNoLog = pageNo;
    this.getSupplierInfoLogHistory(this.userApiId);
  }
  getSupplierInfoLogHistory(userApiId){
    this.commonSevice.getData(environment.supplierStatusLogHistory +'/'+userApiId+'/'+this.pageNoLog+'/'+this.pageSizeLog).subscribe(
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

  loadUser(channel) {
    if (this.currentRoleName !== channel) {
      this.currentRoleName = channel;
      this.pageNo = 1;
    }
    this.apiUserForm.controls.roleName.setValue(channel);
    this.getApiList();
  }

  onSubmit() {
    const apiUserObj = {
      id: this.apiUserForm.controls.id.value ?? 0,
      apiUserId: this.apiUserForm.controls.apiUserId.value,
      apiUserName: '',
      apiId: this.apiUserForm.controls.apiId.value,
      apiName: '',
      isActive: this.apiUserForm.controls.isActive.value,
      roleName: this.apiUserForm.controls.roleName.value
    };
    if ((this.apiUserForm.controls.id.value ?? 0) === 0) {
      this.commonSevice.postData(environment.userapiList, apiUserObj).subscribe(
        (res: any) => {
          if (res > 0) {
            this.notifyService.showSuccess('User Api successfully created..', 'Thanks!');
            this.apiUserForm.reset();
            this.apiUserForm.controls.isActive.setValue(true);
            this.apiUserForm.controls.roleName.setValue('B2B');
            this.apiuserListBySuplierId();
          } else {
            this.notifyService.showWarning('User Api not created..', 'Fail!');
          }
        },
        (error) => {
          this.notifyService.showWarning('User Api not created..', 'Fail!');
          console.log(error);
        }
      );
    } else {
      this.commonSevice.putData(environment.userapiList, apiUserObj).subscribe(
        (res: any) => {
          if (res > 0) {
            this.notifyService.showSuccess('User Api successfully updated..', 'Thanks!');

            this.apiUserForm.reset();
            this.apiUserForm.controls.isActive.setValue(true);
            this.apiuserListBySuplierId();
          } else {
            this.notifyService.showWarning('User Api not updated..', 'Fail!');
          }
        },
        (error) => {
          this.notifyService.showWarning('User Api not updated..', 'Fail!');
          console.log(error);
        }
      );
    }
  }

  backToList() {
    this.router.navigate(['/apis/userapi-list']);
  }

  apiuserListBySuplierId() {
    const suplierId = this.apiUserForm.controls.apiId.value ?? 0;
    const roleName = this.apiUserForm.controls.roleName.value;
    this.searchForm.controls.roleName.setValue(roleName);

   this.commonSevice.postData(environment.userapiListBySupplierId + `?supplierId=${suplierId}&pageNumber=${this.pageNo}&pageSize=${this.pageSize}`, this.searchForm.value)
    
    .subscribe(
      (res: any) => {
        this.apiuser_list = res.data;
        this.totalRecords = res.totalRecords;
        this.getUserList();
        console.log(this.apiuser_list);
      },
      (error) => {
        console.log(error);
      }
    );
  }

  onClickClear() {
    this.searchForm.reset();
    this.apiuserListBySuplierId();
  }

  getApiuserList() {
    this.commonSevice.getData(environment.userapiDropdown).subscribe(
      (res: any) => {
        this.apiuserList = res;
        console.log('Api user ', this.apiuserList);
      },
      error => {
        // this.notifyService.showError("Data Not Found.", "Please Try again!");
      }
    );
  }

  getUserList() {
    const suplierId = this.apiUserForm.controls.apiId.value ?? 0;
    const role = this.apiUserForm.controls.roleName.value ?? '';
    this.commonSevice.getData(environment.userDropdownbySupplierId + `?supplierId=${suplierId}&role=${role}`).subscribe(
      (res: any) => {
        this.userList = res;
        console.log(this.userList);
        const apiUserId = Number(this.route.snapshot.paramMap.get('apiUserId'));
        if (apiUserId > 0) {
          this.apiUserForm.controls.apiUserId.setValue(apiUserId);
        }
        // this.totalRecords=res.totalRecords;
      },
      error => {
        // this.notifyService.showError("Data Not Found.", "Please Try again!");
      }
    );
  }

  getApiList() {
    this.commonSevice.getData(environment.apisWithoutAllOptionDeopdownList).subscribe(
      (res: any) => {
        this.apiList = res;
        console.log(this.apiList);
        const apiid = Number(this.route.snapshot.paramMap.get('apiid'));
        if (apiid > 0) {
          this.supplierId = apiid;
          this.apiUserForm.controls.apiId.setValue(apiid);
        }
        this.apiuserListBySuplierId();
      },
      error => {
        // this.notifyService.showError("Data Not Found.", "Please Try again!");
      }
    );
  }

  onApiSelected() {
    this.pageNo = 1;
    this.apiuserListBySuplierId();
    this.apiUserForm.controls.apiUserId.setValue('');
  }

  customEvent(event, data) {
    switch (event) {
      case 'editEvent': {
        console.log(data);
        localStorage.setItem('rowData', JSON.stringify(data));
        this.router.navigate(['/apis/apiinfo-entry']);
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
            this.commonSevice.putData(environment.userApiStatusChange + '/' + event.id, null).subscribe(
              (res: ResponseData) => {
                this.notifyService.showSuccess('User successfully Inactive..', 'Thanks!');
                // this.userList();
                this.apiuserListBySuplierId();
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
            this.commonSevice.putData(environment.userApiStatusChange + '/' + event.id, null).subscribe(
              (res: ResponseData) => {
                this.notifyService.showSuccess('User successfully Activated..', 'Thanks!');
                // this.userList();
                this.apiuserListBySuplierId();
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

  AirlineBlock(data) {
    const apiUserId = (data.apiUserId == null ? 0 : data.apiUserId);
    this.router.navigate(['/apis/airlineblock-byuserapi-entry/' + data.apiId + ',' + apiUserId]);
    // this.router.navigate(['/reports/salsbreakdown/' + data.id +","+this.reportForm.controls.fromDate.value+","+this.reportForm.controls.toDate.value+","+this.channel]);
  }

  pageChangeEvent(pageNo: number) {
    this.pageNo = pageNo;
    this.apiuserListBySuplierId();
  }
}

