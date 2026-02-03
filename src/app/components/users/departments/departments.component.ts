import { Component, HostListener, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { ModalDismissReasons, NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { ResponseData } from 'src/app/shared/models/ResponseData';
import { CommonService } from 'src/app/shared/service/common.service';
import { ConfirmationService } from 'src/app/shared/service/confirmation.service';
import { NotificationService } from 'src/app/shared/service/notification.service';
import { environment } from 'src/environments/environment';
import { DepartmentsHistoryComponent } from './department-history/departments-history.component';

@Component({
  selector: 'app-departments',
  templateUrl: './departments.component.html',
  styleUrls: ['./departments.component.scss']
})
export class DepartmentsComponent implements OnInit {

  public department_list=[];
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
               private router : Router,
               private notifyService : NotificationService,
               private confirmationService : ConfirmationService,
    ) 
    { 
      this.createForm();
    }
    public deptCreateForm : FormGroup;

  ngOnInit(): void {

    this._commonService.GetRoleWiseActionsPermission(this.router.url).subscribe(
      (res: any) => {
        this.actionPermission_list = res; 
      },
      (error) => {
        console.log(error);
        this.actionPermission_list = [];
      }
    );
    this.getAllDepartmentList();
    
  }
  createForm(){
      this.deptCreateForm = this.formbuilder.group({
      departmentId:[0],
      departmentName:['',[Validators.required]]
    })
  }
  pageChangeEvent(pageNo: number) {
    this.pageNo = pageNo;
    this.itemsPerPage = this.itemsPerPage;
    this.getAllDepartmentList();
  }
  getAllDepartmentList(){
    this._commonService.getData(environment.departmentDropdownList).subscribe(
      (res: any) => {
        console.log('Department list:',res);
        this.department_list = res;
      },
      (error) => {
        console.log(error);
      }
    );
  }
  openCreateDeptForm(content, data) {
    if(data != null) {
      console.log(data)
      this.deptCreateForm.reset();
      this.deptCreateForm.controls.departmentId.setValue(data.id);
      this.deptCreateForm.controls.departmentName.setValue(data.name);
      this._ModalService.open(content, {size: 'md', ariaLabelledBy: 'modal-basic-title'}).result.then((result) => {
        this.closeResult = `Closed with: ${result}`;
      }, (reason) => {
        this.closeResult = `Dismissed ${this.getDismissReason(reason)}`;
      });
    }
    else{
      console.log('menu data :',data)
      this.deptCreateForm.reset();
      this._ModalService.open(content, {size: 'md', ariaLabelledBy: 'modal-basic-title'}).result.then((result) => {
        this.closeResult = `Closed with: ${result}`;
      }, (reason) => {
        this.closeResult = `Dismissed ${this.getDismissReason(reason)}`;
      });
    }
  }
  onClickCreateDepartment(){
    const Obj = {
      Id: this.deptCreateForm.controls.departmentId.value == null ? 0 : this.deptCreateForm.controls.departmentId.value,
      departmentName: this.deptCreateForm.controls.departmentName.value,
    }
    //console.log(menuObj.menuId)
    // alert(this.MenuCreateForm.controls.menuId.value);
    if (Obj.Id === 0) {
      this._commonService.postData(environment.DepartmentData, Obj).subscribe(//change End point
        (res: any) => {
          console.log('Department response :',res);
          if(res.isSuccess = true){
            this.notifyService.showSuccess("Department successfully created..", "Thanks!");
            this.deptCreateForm.reset();
            this.getAllDepartmentList();
            //window.location.reload();
            this._ModalService.dismissAll();
          }
         else{
          this.notifyService.showWarning("Department not created..", "Fail!");
         }
        },
        (error) => {
          this.notifyService.showWarning("Department not created..", "Fail!");
          console.log(error)
        }
      );
    }
    else {
      this._commonService.putData(environment.DepartmentData, Obj).subscribe(//change End point
        (res: any) => {
          if(res.isSuccess == true){
          this.notifyService.showSuccess("Department successfully updated..", "Thanks!");
          //this.router.navigate(['/apis/notice-list']);
          this.deptCreateForm.reset();
          this.getAllDepartmentList();
          //window.location.reload();
          this._ModalService.dismissAll();
          }
          else{
            this.notifyService.showWarning("Department not updated..", "Fail!");
          }
        },
        (error) => {
          this.notifyService.showWarning("Department not updated..", "Fail!");
          console.log(error)
        }
      );
    }
  }

  customEvent(flag, data) {
    switch (flag) {
      case 'deleteEvent':
        this.deleteConfirm(data);
        break;
    }
  }
  deleteConfirm(event) {
    this.confirmationService.confirm('md','Are you sure?', 'Want to delete '+ event.name)
    .then((confirmed) => {
      if(confirmed){
        this._commonService.putData(environment.DeleteDepartmentData+"/"+event.id,null).subscribe(
          (res: ResponseData) => {
            this.notifyService.showSuccess("Department Successfully Deleted..","Thanks!");
            this.getAllDepartmentList();
          },
          (error) => {
            this.notifyService.showWarning("Department not deleted..","Fail!");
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
    const modalRef = this._ModalService.open(DepartmentsHistoryComponent, {
      size: 'xl',
      backdrop: 'static',
      scrollable: true
    });
    
    modalRef.componentInstance.data = data;

    modalRef.result.then(() => {
    });
  }
 
}
