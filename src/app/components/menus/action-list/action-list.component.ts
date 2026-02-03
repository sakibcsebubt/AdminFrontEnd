import { HttpClient } from '@angular/common/http';
import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { ToastrService } from 'ngx-toastr';
import { CommonService } from 'src/app/shared/service/common.service';
import { ConfirmationService } from 'src/app/shared/service/confirmation.service';
import { NotificationService } from 'src/app/shared/service/notification.service';
import { environment } from 'src/environments/environment';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ModalDismissReasons, NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { ActionListHistoryComponent } from './action-list-history/action-list-history.component';


@Component({
  selector: 'app-action-list',
  templateUrl: './action-list.component.html',
  styleUrls: ['./action-list.component.scss']
})
export class ActionListComponent implements OnInit {

  public pageNo = 1;
  public pageSize = 30;
  public action_list = [];
  public parent_menu_list = [];
  public totalRecords = 0;
  public closeResult: string;
  public actionPermission_list = [];
  public isAuthorize : boolean = true;
  
  constructor(private modalService: NgbModal,
    private formBuilder: FormBuilder,
    private confirmationService: ConfirmationService,
    private http: HttpClient,
    public _commonService: CommonService,
    private router: Router,
    private toastr: ToastrService,
    private notifyService: NotificationService) {
    this.createForm();
  }
  public ActionCreateForm: FormGroup;
  ngOnInit(): void {
    this.getMenuPermissionList();
    this.getAllmenuList();
  }
  createForm() {

    this.ActionCreateForm = this.formBuilder.group({
      Id: [0],
      actionName: ['', [Validators.required]],
    })
  }
  getAllmenuList() {
    this._commonService.getData(environment.createActionList + `?pageNumber=${this.pageNo}&pageSize=${this.pageSize}`).subscribe(
      (res: any) => { 
        this.action_list = res;
        // this.totalRecords = res.totalRecords;
        // console.log('action list :', this.action_list)
      },
      (error) => {
        console.log(error)
      }
    );
  }
  onClickCreateAction() {
    const actionObj = {
      Id: this.ActionCreateForm.controls.Id.value ?? 0,
      actionName: this.ActionCreateForm.controls.actionName.value,
    }
    console.log('Action create  : ', actionObj);
    // alert(this.MenuCreateForm.controls.menuId.value);
    if (this.ActionCreateForm.controls.Id.value === 0) {
      // alert('add')
      this._commonService.postData(environment.createActionList, actionObj).subscribe(
        (res: any) => {
          if (res.isSuccess == true) {
            this.notifyService.showSuccess("Action successfully created..", "Thanks!");
            this.ActionCreateForm.reset();
            this.modalService.dismissAll();
            this.getAllmenuList();
          }
          else {
            this.notifyService.showWarning("Action not created..", "Fail!");
          }
        },
        (error) => {
          this.notifyService.showWarning("Action not created..", "Fail!");
          console.log(error)
        }
      );
    }
    else {
      // alert('edit')
      this._commonService.putData(environment.createActionList, actionObj).subscribe(
        (res: any) => {
          if (res.isSuccess == true) {
            this.notifyService.showSuccess("Action successfully updated..", "Thanks!");
            this.ActionCreateForm.reset();
            this.modalService.dismissAll();
            this.getAllmenuList();
          }
          else {
            this.notifyService.showWarning("Action not updated..", "Fail!");
          }
        },
        (error) => {
          this.notifyService.showWarning("Action not updated..", "Fail!");
          console.log(error)
        }
      );
    }
  }

  openCreateActionForm(content, data) {
    if (data != null) {
      this.ActionCreateForm.reset();
      this.ActionCreateForm.controls.actionName.setValue(data.actionName);
      this.ActionCreateForm.controls.Id.setValue(data.id);
      this.modalService.open(content, { size: 'md', ariaLabelledBy: 'modal-basic-title' }).result.then((result) => {
        this.closeResult = `Closed with: ${result}`;
      }, (reason) => {
        this.closeResult = `Dismissed ${this.getDismissReason(reason)}`;
      });
    }
    else {
      this.ActionCreateForm.reset();
      this.ActionCreateForm.controls.Id.setValue(0);
      this.modalService.open(content, { size: 'md', ariaLabelledBy: 'modal-basic-title' }).result.then((result) => {
        this.closeResult = `Closed with: ${result}`;
      }, (reason) => {
        this.closeResult = `Dismissed ${this.getDismissReason(reason)}`;
      });
    }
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
  getMenuPermissionList() {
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
    const modalRef = this.modalService.open(ActionListHistoryComponent, {
      size: 'xl',
      backdrop: 'static',
      scrollable: true
    });
    modalRef.componentInstance.data = data;

    modalRef.result.then(() => {
    });
  }
}
