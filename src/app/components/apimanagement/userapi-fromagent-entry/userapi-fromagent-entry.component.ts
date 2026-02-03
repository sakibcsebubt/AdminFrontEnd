import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { ModalDismissReasons, NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { ResponseData } from 'src/app/shared/models/ResponseData';
import { UserApi } from 'src/app/shared/models/UserApi';
import { CommonService } from 'src/app/shared/service/common.service';
import { ConfirmationService } from 'src/app/shared/service/confirmation.service';
import { NotificationService } from 'src/app/shared/service/notification.service';
import { environment } from 'src/environments/environment';

@Component({
  selector: 'app-userapi-fromagent-entry',
  templateUrl: './userapi-fromagent-entry.component.html',
  styleUrls: ['./userapi-fromagent-entry.component.scss']
})
export class UserapiFromagentEntryComponent implements OnInit {

  [x: string]: any;

  public apiUserForm: FormGroup;
  public isEdit: boolean = false;
  userApi: UserApi = new UserApi();
  public apiuserList=[];
  public userList=[];
  public apiList=[];

  public apiuser_list = []
  pageNo: number = 1;
  pageSize = 30;
  totalRecords : number;

  closeResult: string;
  pageNoLog = 1;
  pageSizeLog = 30;
  supplierLog_History = [];
  totalRecordsLog = 0;
  userApiId: any;

  public agentInfo:{id:0,name:"",code:"",apiUserId:0,roleName:""}
  constructor(private modalService: NgbModal,private formBuilder: FormBuilder,private confirmationService:ConfirmationService, private router: Router, private route: ActivatedRoute, private commonSevice: CommonService, private notifyService: NotificationService) {
    this.createForm();

  }

  createForm() {
    this.apiUserForm = this.formBuilder.group({
      id: [0],
      apiUserId: [null, Validators.required],
      apiId: [null, Validators.required],
      isActive: [1]
    })
  }

  ngOnInit() {
    this.getAgentById();
  }

  onSubmit() {

    let apiUserObj = {
      "id": this.apiUserForm.controls.id.value??0,
      "apiUserId": this.apiUserForm.controls.apiUserId.value,
      "apiUserName": "",
      "apiId": this.apiUserForm.controls.apiId.value,
      "apiName": "",
      "isActive": this.apiUserForm.controls.isActive.value
    };
    if ((this.apiUserForm.controls.id.value??0) === 0) {
      this.commonSevice.postData(environment.userapiList, apiUserObj).subscribe(
        (res: any) => {
          if(res>0){
            this.notifyService.showSuccess("User Api successfully created..", "Thanks!");
            this.apiUserForm.controls.isActive.setValue(false);
            this.apiuserListBySuplierId();
            this.getAgentById();
            this.apiUserForm.controls.apiId.setValue(null);
          }
         else{
          this.notifyService.showWarning("User Api not created..", "Fail!");
         }
        },
        (error) => {
          this.notifyService.showWarning("User Api not created..", "Fail!");
          console.log(error)
        }
      );
    }
    else {
      this.commonSevice.putData(environment.userapiList, apiUserObj).subscribe(
        (res: any) => {
          if(res>0){
          this.notifyService.showSuccess("User Api successfully updated..", "Thanks!");
          this.apiuserListBySuplierId();
          this.getAgentById();
          this.apiUserForm.controls.apiId.setValue(null);
          }
          else{
            this.notifyService.showWarning("User Api not updated..", "Fail!");
           }
        },
        (error) => {
          this.notifyService.showWarning("User Api not updated..", "Fail!");
          console.log(error)
        }
      );
    }
  }

  backToList() {
    this.status= this.route.snapshot.params['status'];
    this.router.navigate(['/apis/agentinfo-list/'+this.status]);
  }

  apiuserListBySuplierId() {
    this.commonSevice.getData(environment.userwisesuplierList +`?userId=${this.agentInfo.apiUserId}&pageNumber=${this.pageNo}&pageSize=${this.pageSize}`).subscribe(
      (res: any) => {
        this.apiuser_list=res.data;
        this.totalRecords = res.totalRecords;
        this.getUserList()
        console.log(this.apiuser_list)
      },
      (error) => {
        console.log(error)
      }
    );
  }

  getApiuserList() {
    this.commonSevice.getData(environment.userapiDropdown).subscribe(
      (res: any) => {
          this.apiuserList = res;
          console.log("Api user ",this.apiuserList)
      },
      error => {
        // this.notifyService.showError("Data Not Found.", "Please Try again!");
      }
    );
  }
  getUserList() {
    let suplierId=  this.apiUserForm.controls.apiId.value??0;
    this.commonSevice.getData(environment.userDropdownbySupplierId + `?supplierId=${suplierId}&role=${this.agentInfo?.roleName}`).subscribe(
      (res: any) => {
          this.userList = res;
         
      },
      error => {
        // this.notifyService.showError("Data Not Found.", "Please Try again!");
      }
    );
  }
  getAgentById() {
    let agentId=   this.route.snapshot.paramMap.get('agentid');
    this.commonSevice.getData(environment.agentInfo+"/"+agentId).subscribe(
      (res: any) => {
          this.agentInfo = res;
         console.log(this.agentInfo)
         this.apiUserForm.controls.apiUserId.setValue(res.apiUserId)
         this.getApiList();
         this.apiuserListBySuplierId();
      },
      error => {
        // this.notifyService.showError("Data Not Found.", "Please Try again!");
      }
    );
  }
  getApiList() {

    this.commonSevice.getData(environment.apis_byuser_noassociatedDropdownList+`?userId=${this.agentInfo.apiUserId}`).subscribe(
      (res: any) => {
          this.apiList = res;
          console.log(this.apiList)
         
      },
      error => {
        // this.notifyService.showError("Data Not Found.", "Please Try again!");
      }
    );
  }


  onApiSelected(){
    this.apiuserListBySuplierId();
  }
  customEvent(event,data) {
    switch ( event) {
      case 'editEvent':
        {
          console.log(data)
          localStorage.setItem("rowData", JSON.stringify(data));
          this.router.navigate(['/apis/apiinfo-entry']);
        }
       
        break;
      case 'deleteEvent':
        this.deleteConfirm(data);
        break;
      case 'statusEvent':
          this.asociteUserStatusChange(data)
          break;
    }
  }
  asociteUserStatusChange(event) {
    if(event.isActive){
      this.confirmationService.confirm('md','Are you sure?', 'Want to Inactive user '+event.agentName)
      .then((confirmed) => {
        if(confirmed){
          this.commonSevice.putData(environment.userApiStatusChange+"/"+event.id,null).subscribe(
            (res: ResponseData) => {
              this.notifyService.showSuccess("User successfully Inactive..","Thanks!");
              this.apiuserListBySuplierId();
            },
            (error) => {
              this.notifyService.showWarning("User not Inactive..","Fail!");
            }
          );
        }
      })
      .catch((err) =>
      {
        console.log(err)
    });
    }
    else{
      this.confirmationService.confirm('md','Are you sure?', 'Want to Activated user '+event.agentName)
      .then((confirmed) => {
        if(confirmed){
          this.commonSevice.putData(environment.userApiStatusChange+"/"+event.id,null).subscribe(
            (res: ResponseData) => {
              this.notifyService.showSuccess("User successfully Activated..","Thanks!");
              this.apiuserListBySuplierId();
            },
            (error) => {
              this.notifyService.showWarning("User not Activated..","Fail!");
            }
          );
        }
      })
      .catch(() =>
      {});
    }
  }

  AirlineBlock(data){
    this.status= this.route.snapshot.params['status'];
    let agentId=   this.route.snapshot.paramMap.get('agentid');
    this.router.navigate(['/apis/airlineblock-byuserapi-entry/'+data.apiId + "," + data.apiUserId+ "," + agentId+","+this.status]);
    //this.router.navigate(['/reports/salsbreakdown/' + data.id +","+this.reportForm.controls.fromDate.value+","+this.reportForm.controls.toDate.value+","+this.channel]);
  }

  pageChangeEvent(pageNo: number) {
    this.pageNo = pageNo;
    this.apiuserListBySuplierId();
  }

  openApiInfoStatusLogHistory(content, data) {
    this.userApiId = data.id;
    console.log('user api data :', data)
    this.getSupplierInfoLogHistory(data.id);
    this.modalService.open(content, { size: 'xl', ariaLabelledBy: 'modal-basic-title' }).result.then((result) => {
      this.closeResult = `Closed with: ${result}`;
    }, (reason) => {
      this.closeResult = `Dismissed ${this.getDismissReason(reason)}`;
    });
  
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
