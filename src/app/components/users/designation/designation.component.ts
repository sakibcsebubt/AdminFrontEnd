import { Component, HostListener, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { ModalDismissReasons, NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { ResponseData } from 'src/app/shared/models/ResponseData';
import { CommonService } from 'src/app/shared/service/common.service';
import { ConfirmationService } from 'src/app/shared/service/confirmation.service';
import { NotificationService } from 'src/app/shared/service/notification.service';
import { environment } from 'src/environments/environment';
import { DesignationHistoryComponent } from './designation-history/designation-history.component';


@Component({
  selector: 'app-designation',
  templateUrl: './designation.component.html',
  styleUrls: ['./designation.component.scss']
}) 

export class DesignationComponent implements OnInit {

  public designation_list=[];
  public itemsPerPage=20;
  public pageNo=1;  
  public totalRecords=0;
  public closeResult: string;
  public actionPermission_list =[];
  test = true;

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
    public desCreateForm : FormGroup;

  ngOnInit(): void {
    this._commonService.GetRoleWiseActionsPermission(this.router.url).subscribe(
      (res: any) => {
        this.actionPermission_list = res; 
        this.getAllDesignationList();
      },
      (error) => {
        console.log(error);
        this.actionPermission_list = [];
      }
    );
    this.getAllDesignationList();
    
  }
  createForm(){
      this.desCreateForm = this.formbuilder.group({
      designationId:[0],
      designationName:['',[Validators.required]]
    })
  }
  pageChangeEvent(pageNo: number) {
    this.pageNo = pageNo;
    this.itemsPerPage = this.itemsPerPage;
    this.getAllDesignationList();
  }
  getAllDesignationList(){
    this._commonService.getData(environment.DesignationData).subscribe(
      (res: any) => {
        console.log('Designation list:',res);
        this.designation_list = res;
      },
      (error) => {
        console.log(error);
      }
    );
  }
  openCreateDesForm(content, data) {
    if(data != null) {
      console.log(data)
      this.desCreateForm.reset();
      this.desCreateForm.controls.designationId.setValue(data.id);
      this.desCreateForm.controls.designationName.setValue(data.designationName);
      this._ModalService.open(content, {size: 'md', ariaLabelledBy: 'modal-basic-title'}).result.then((result) => {
        this.closeResult = `Closed with: ${result}`;
      }, (reason) => {
        this.closeResult = `Dismissed ${this.getDismissReason(reason)}`;
      });
    }
    else{
      console.log('menu data :',data)
      this.desCreateForm.reset();
      this._ModalService.open(content, {size: 'md', ariaLabelledBy: 'modal-basic-title'}).result.then((result) => {
        this.closeResult = `Closed with: ${result}`;
      }, (reason) => {
        this.closeResult = `Dismissed ${this.getDismissReason(reason)}`;
      });
    }
  }
  onClickCreateDesignation(){
    const Obj = {
      Id: this.desCreateForm.controls.designationId.value == null ? 0 : this.desCreateForm.controls.designationId.value,
      designationName: this.desCreateForm.controls.designationName.value,
    }
    //console.log(menuObj.menuId)
    // alert(this.MenuCreateForm.controls.menuId.value);
    if (Obj.Id === 0) {
      this._commonService.postData(environment.DesignationData, Obj).subscribe(//change End point
        (res: any) => {
          console.log('Designation response :',res);
          if(res.isSuccess = true){
            this.notifyService.showSuccess("Designation successfully created..", "Thanks!");
            this.desCreateForm.reset();
            this.getAllDesignationList();
            //window.location.reload();
            this._ModalService.dismissAll();
          }
         else{
          this.notifyService.showWarning("Designation not created..", "Fail!");
         }
        },
        (error) => {
          this.notifyService.showWarning("Designation not created..", "Fail!");
          console.log(error)
        }
      );
    }
    else {
      this._commonService.putData(environment.DesignationData, Obj).subscribe(//change End point
        (res: any) => {
          if(res.isSuccess == true){
          this.notifyService.showSuccess("Designation successfully updated..", "Thanks!");
          //this.router.navigate(['/apis/notice-list']);
          this.desCreateForm.reset();
          this.getAllDesignationList();
          //window.location.reload();
          this._ModalService.dismissAll();
          }
          else{
            this.notifyService.showWarning("Designation not updated..", "Fail!");
          }
        },
        (error) => {
          this.notifyService.showWarning("Designation not updated..", "Fail!");
          console.log(error)
        }
      );
    }
  }

  customEvent(flag,data) {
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
    this.confirmationService.confirm('md','Are you sure?', 'Want to delete '+event.designationName)
    .then((confirmed) => {
      if(confirmed){
        this._commonService.putData(environment.DeleteDesignationData+"/"+event.id,null).subscribe(
          (res: ResponseData) => {
            this.notifyService.showSuccess("Designation successfully deleted..","Thanks!");
            this.getAllDesignationList();
          },
          (error) => {
            this.notifyService.showWarning("Designation not deleted..","Fail!");
          }
        );
        console.log(' Call Api')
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
  openHistory(data) {
    const modalRef = this._ModalService.open(DesignationHistoryComponent, {
      size: 'xl',
      backdrop: 'static',
      scrollable: true
    });
    modalRef.componentInstance.data = data;

    modalRef.result.then(() => {
    });
  }
}

