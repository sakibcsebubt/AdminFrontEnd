import { Component, HostListener, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { ModalDismissReasons, NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { ResponseData } from 'src/app/shared/models/ResponseData';
import { CommonService } from 'src/app/shared/service/common.service';
import { ConfirmationService } from 'src/app/shared/service/confirmation.service';
import { NotificationService } from 'src/app/shared/service/notification.service';
import { environment } from 'src/environments/environment';
import { GroupHistoryComponent } from './groups-history/groups-history.component';

@Component({
  selector: 'app-groups',
  templateUrl: './groups.component.html',
  styleUrls: ['./groups.component.scss']
})
export class GroupsComponent implements OnInit {
  
  public group_list=[];
  public itemsPerPage=20;
  public pageNo=1;  
  public totalRecords=0;
  public closeResult: string;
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

  constructor( private formbuilder : FormBuilder,
               public _commonService : CommonService,
               private _ModalService : NgbModal,
               private router:Router,
               private notifyService : NotificationService,
               private confirmationService : ConfirmationService,
    ) 
    { 
      this.createForm();
    }
    public groupCreateForm : FormGroup;

  ngOnInit(): void {
    this.getMenuPermissionList();
    this.getAllGroupList();
    
  }
  createForm(){
      this.groupCreateForm = this.formbuilder.group({
        groupId:[0],
        groupName:['',[Validators.required]],
        description : [''],
    })
  }
  pageChangeEvent(pageNo: number) {
    this.pageNo = pageNo;
    this.itemsPerPage = this.itemsPerPage;
    this.getAllGroupList();
  }
  getAllGroupList(){
    this._commonService.getData(environment.groupData).subscribe( //check
      (res: any) => {
        console.log('Group list:',res);
        this.group_list = res;
      },
      (error) => {
        console.log(error);
      }
    );
  }
  openCreateGroupForm(content, data) {
    if(data != null) {
      console.log(data)
      this.groupCreateForm.reset();
      this.groupCreateForm.controls.groupId.setValue(data.id);
      this.groupCreateForm.controls.groupName.setValue(data.groupName);
      this.groupCreateForm.controls.description.setValue(data.description);
      this._ModalService.open(content, {size: 'md', ariaLabelledBy: 'modal-basic-title'}).result.then((result) => {
        this.closeResult = `Closed with: ${result}`;
      }, (reason) => {
        this.closeResult = `Dismissed ${this.getDismissReason(reason)}`;
      });
    }
    else{
      console.log('menu data :',data);
      console.log(content);
      this.groupCreateForm.reset();
      this._ModalService.open(content, {size: 'md', ariaLabelledBy: 'modal-basic-title'}).result.then((result) => {
        this.closeResult = `Closed with: ${result}`;
      }, (reason) => {
        this.closeResult = `Dismissed ${this.getDismissReason(reason)}`;
      });
    }
  }
  onClickCreateGroup(){
    const Obj = {
      Id: this.groupCreateForm.controls.groupId.value == null ? 0 : this.groupCreateForm.controls.groupId.value,
      groupName: this.groupCreateForm.controls.groupName.value,
      description: this.groupCreateForm.controls.description.value == null ? '' : this.groupCreateForm.controls.description.value,
    }
    //console.log(menuObj.menuId)
    // alert(this.MenuCreateForm.controls.menuId.value);
    if (Obj.Id === 0) {
      this._commonService.postData(environment.groupData, Obj).subscribe(//change End point
        (res: any) => {
          console.log('Group response :',res);
          if(res.isSuccess = true){
            this.notifyService.showSuccess("Group successfully created..", "Thanks!");
            this.groupCreateForm.reset();
            this.getAllGroupList();
            //window.location.reload();
            this._ModalService.dismissAll();
          }
         else{
          this.notifyService.showWarning("Group not created..", "Fail!");
         }
        },
        (error) => {
          this.notifyService.showWarning("Group not created..", "Fail!");
          console.log(error)
        }
      );
    }
    else {
      this._commonService.putData(environment.groupData, Obj).subscribe(//change End point
        (res: any) => {
          if(res.isSuccess == true){
            
          this.notifyService.showSuccess(res.message, "Thanks!");
          //this.router.navigate(['/apis/notice-list']);
          this.groupCreateForm.reset();
          this.getAllGroupList();
          //window.location.reload();
          this._ModalService.dismissAll();
          }
          else{
            this.notifyService.showWarning(res.message, "Fail!");
          }
        },
        (error) => {
          this.notifyService.showWarning("Group not updated..", "Fail!");
          console.log(error)
        }
      );
    }
  }

  customEvent( flag, data) {
    switch (flag) {
      case 'deleteEvent':
        this.deleteConfirm(data)
        break;

      // case 'statusEvent':
      //   this.UserStatusChange(data)
      //   break;

      // case 'service':    
      //   localStorage.setItem("rowData", JSON.stringify(data));
      //   this.router.navigate(['/apis/agentinfo-services/'+"B2C-user,"+data.id]);
      //   break;  

      // case 'markup':
      //   localStorage.setItem("rowData", JSON.stringify(data));
      //   this.router.navigate(['/apis/defaultmarkup-entry/'+this.status+"/"+data.id]);
      //   break;    

    }
  }
  deleteConfirm(event) {
    this.confirmationService.confirm('md','Are you sure?', 'Want to delete '+event.fullName)
    .then((confirmed) => {
      if(confirmed){
        this._commonService.putData(environment.DeleteGroupData+"/"+event.id,null).subscribe(
          (res: ResponseData) => {
            this.notifyService.showSuccess("Group successfully deleted..","Thanks!");
            this.getAllGroupList();
          },
          (error) => {
            this.notifyService.showWarning("Group not deleted..","Fail!");
          }
        );
      }
    })
    .catch(() =>
    {});
    
  }
  private getDismissReason(reason) {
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
  openHistory(data) {
    const modalRef = this._ModalService.open(GroupHistoryComponent, {
      size: 'xl',
      backdrop: 'static',
      scrollable: true
    });
    modalRef.componentInstance.data = data;

    modalRef.result.then(() => {
    });
  }

}
