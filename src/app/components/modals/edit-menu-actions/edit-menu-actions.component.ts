import { Component, OnInit } from '@angular/core';
import { Input } from '@angular/core';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
import { environment } from 'src/environments/environment';
import { CommonService } from 'src/app/shared/service/common.service';
import { FormGroup, FormBuilder, Validators, FormControl } from '@angular/forms';
import { NotificationService } from 'src/app/shared/service/notification.service';
import { Router } from '@angular/router';

@Component({
  selector: 'app-edit-menu-actions',
  templateUrl: './edit-menu-actions.component.html',
  styleUrls: ['./edit-menu-actions.component.scss']
})
export class EditMenuActionsComponent implements OnInit {

  @Input() intMenuId;
  @Input() strMenuName;

  public action_list = [];
  public single_menu_actions = [];

  dynamicMarkup: any;

  constructor(
    private formBuilder: FormBuilder,
    private activeModal: NgbActiveModal,
    private _commonService: CommonService,
    private notifyService: NotificationService,
    private router: Router
  ) { }

  public MenuCreateForm: FormGroup;

  ngOnInit(): void {
    this.createForm();
    this.getAllActions();
    this.getSingleMenuActions();
  }

  getAllActions() {
    this._commonService.getData(environment.roleWiseActionsPermission+`?PageUrl=/menus/menu-actions`).subscribe(
      (res: any) => {
        this.action_list = res;
      },
      (error) => {
        console.log(error)
      }
    );
  }

  getSingleMenuActions() {
    this._commonService.getData(environment.singleMenuWiseActions+`/`+this.intMenuId).subscribe(
      (res: any) => {
        for (let i = 0; i < res.data.length; i++) {
          let item = res.data[i];
          this.single_menu_actions.push(item.actionId);
        }

        this.MenuCreateForm.patchValue({
          menuName: this.strMenuName,
          menuId: this.intMenuId,
          actionName: this.single_menu_actions ? this.single_menu_actions : []
        });
        
      },
      (error) => {
        console.log(error)
      }
    );
  }

  onClickCreateMenuAction() {
    var userEmail = JSON.parse(localStorage.getItem("authModel")) ?? "";
    if(userEmail != ""){
      userEmail = userEmail.email
    }
    const menuObj = {
        menuId: this.MenuCreateForm.controls.menuId.value ?? 0,
        actionId: this.MenuCreateForm.controls.actionName.value,
        createdByEmail: userEmail
    }

    if (menuObj.menuId > 0 && menuObj.actionId.length > 0) {
      this._commonService.postData(environment.createMenuAction, menuObj).subscribe(
        (res: any) => {
          if (res == true) {
            this.notifyService.showSuccess("Menu action successfully updated..", "Thanks!");
            this.MenuCreateForm.reset();
            this.activeModal.close(true);
          }
          else {
            this.notifyService.showWarning("Menu action not updated..", "Fail!");
          }
        },
        (error) => {
          this.notifyService.showWarning("Menu action not updated..", "Fail!");
          console.log(error)
        }
      );
    }
    else {
      
      this.notifyService.showWarning("Please select menu & action", "Fail!");
    }
        
  }

  createForm() {
    this.MenuCreateForm = this.formBuilder.group({
      menuId: [0],
      actionId: [0],
      menuName: ['', [Validators.required]],
      actionName: ['', [Validators.required]]
    })
  }

  public decline() {
    this.activeModal.close(false);
  }

}
