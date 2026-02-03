import { HttpClient } from '@angular/common/http';
import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { ToastrService } from 'ngx-toastr';
import { element } from 'screenfull';
import { Role } from 'src/app/shared/models/Role';
import { CommonService } from 'src/app/shared/service/common.service';
import { NotificationService } from 'src/app/shared/service/notification.service';
import { environment } from 'src/environments/environment';
import { MenuAction } from 'src/settings/menu-action';

export interface SimpleMunu {
  id: string;
  name: string;
  parentId: string;
  isSelected: boolean;
}

@Component({
  selector: 'app-role-wise-menu',
  templateUrl: './role-wise-menu.component.html',
  styleUrls: ['./role-wise-menu.component.scss']
})
export class RoleWiseMenuComponent implements OnInit {
  // public MenuTreeForm: FormGroup;
  // public roleForm: FormGroup;
  // public permissionForm: FormGroup;
  public isEdit: boolean = false;
  public menus: any = [];
  private flatMenu: SimpleMunu[] = [];
  role: Role = new Role();
  isMasterSel: boolean;
  public allChecked = false;
  public isCollapsed = true;

  static emailsWithUserMenuAccess: string[] = [ "techadmin@email.com", "admin@email.com" ];

  constructor(private formBuilder: FormBuilder, private router: Router, private route: ActivatedRoute, private commonSevice: CommonService, private notifyService: NotificationService) {
    if (localStorage.getItem("rowData") != "") {
      this.role = JSON.parse(localStorage.getItem("rowData"));
      console.log('role information :', this.role);
      this.isEdit = true;
      // this.getallRolePermission();
    }
    else {
      this.role.id = 0;
    }
    this.isMasterSel = false;
    this.getallRolePermission();
  }

  ngOnInit(): void {
    if (localStorage.getItem("rowData") != "") {
      this.role = JSON.parse(localStorage.getItem("rowData"));
      console.log('role information :', this.role);
      this.isEdit = true;
      // this.getallRolePermission();
    }
  }

  getallRolePermission() {
    const userEmail = JSON.parse(localStorage.getItem('authModel'))?.email;

    this.commonSevice.getData(environment.roleMenuPerissionList + "/" + this.role?.id ?? 0).subscribe(
      (res: any) => {
        this.menus = res.data.filter(menu => {
          if(menu.menuCaption == "User Management" || menu.menuName == "UserManagement") {
            return RoleWiseMenuComponent.emailsWithUserMenuAccess.includes(userEmail);
          } else {
            return true;
          }
        });


        console.log('role wise menu list :', this.menus);
        this.MakeFlatMenu(this.menus);
        if (!this.flatMenu.find(x => x.isSelected === false)) {
          this.allChecked = true;
        }
        // console.log('parent menu list :',this.parent_menu_list)
      },
      (error) => {
        console.log(error)
      }
    );
  }
  onSubmit() {
    console.log('menus permission :', this.menus);
    this.commonSevice.postData(environment.roleMenuPermissionAdd + '/' + this.role.id, this.menus).subscribe(
      (res: any) => {
        console.log(res)
        this.notifyService.showSuccess("Role successfully updated..", "Thanks!");
        this.router.navigate(['/users/role-list']);
      },
      (error) => {
        this.notifyService.showWarning("Role not updated..", "Fail!");
        console.log(error)
      }
    );
  }

  backToList() {
    this.router.navigate(['/users/role-list']);
  }


  checkUncheckAll(e: any) {
    this.recursiveCheckUncheckAll(e, this.menus)
    // this.menus.forEach(element1 => {
    //   if (element1.children.length > 0) {
    //     element1.children.forEach(element2 => {
    //       element2.isSelected = values.currentTarget.checked;
    //       element2.actionList.forEach(action => {
    //         action.isSelected = values.currentTarget.checked;
    //       })
    //       if (element2.children.length > 0) {
    //         element2.children.forEach(element3 => {
    //           element3.isSelected = values.currentTarget.checked;
    //           element3.actionList.forEach(action => {
    //             action.isSelected = values.currentTarget.checked;
    //           })
    //         });
    //       }
    //     });
    //   }
    //   element1.actionList.forEach(action => {
    //     action.isSelected = values.currentTarget.checked;
    //   })
    //   element1.isSelected = values.currentTarget.checked;
    // });
    // this.menus = this.menus;
  }

  recursiveCheckUncheckAll(e, menus) {
    menus.forEach(item => {
      if (!item.children || item.children.length == 0) {
        item.isSelected = e.currentTarget.checked;
        if (item.actionList.length > 0) {
          item.actionList.forEach(act => {
            act.isSelected = e.currentTarget.checked;
          });
        }
      }
      else {
        this.recursiveCheckUncheckAll(e, item.children);
        item.isSelected = e.currentTarget.checked;
      }
    });
  }


  checkedUncheckedActions(i, j, k, a, menuId, pmenuId, event) {
    this.check(a, menuId, event);
    // if (event.currentTarget.checked == true) {
    //   // if(pmenuId == -11){
    //   //   this.checkChildAction(i, j, k, a, menuId,pmenuId, event);
    //   // }
    //   // else{
    //   this.checkedChildMenu(i, j, k, a, menuId, pmenuId, event)
    //   //}
    // }
    // else {
    //   //this.uncheckChildAction(i, j, k, a, menuId,pmenuId, event);
    //   this.checkedChildMenu(i, j, k, a, menuId, pmenuId, event)
    // }

    // let element = this.menus.find(element => element.menuId == menuId);
    // console.log('element find by id ',element);
    // console.log('menu id ',menuId);
    // if (element.children.length > 0){
    //   element.children.forEach(ch1 => {
    //     ch1.isSelected = event.currentTarget.checked;
    //     if(ch1.children.length > 0 ){
    //       ch1.children.forEach(ch2 => {
    //         ch2.isSelected = event.currentTarget.checked;
    //         ch2.actionList.forEach(element => {
    //           element.isSelected = event.currentTarget.checked;
    //         });
    //       })
    //     }
    //     else{
    //       ch1.actionList.forEach(ch => {
    //         ch.isSelected = event.currentTarget.checked;
    //       })
    //     }
    //   });
    // }
  }



  // checkChildAction(i, j, k, a, menuId, pmenuId, event) {
  //   console.log('print i , j, k , a, mId, pmenuId:', i, j, k, a, menuId, pmenuId);
  //   if (menuId == 28) {
  //     let element = this.menus.find(element => element.menuId == menuId);
  //     element.actionList.forEach(el => {
  //       el.isSelected = event.currentTarget.checked;
  //     })
  //     element.isSelected = event.currentTarget.checked;
  //   }
  //   let element = this.menus.find(element => element.menuId == menuId);
  //   console.log('element find by id ', element);
  //   console.log('menu id ', menuId);
  //   if (element.children.length > 0) {
  //     element.isSelected = event.currentTarget.checked;
  //     element.children.forEach(ch1 => {
  //       ch1.isSelected = event.currentTarget.checked;
  //       if (ch1.children.length > 0) {
  //         ch1.isSelected = event.currentTarget.checked;
  //         ch1.children.forEach(ch2 => {
  //           ch2.isSelected = event.currentTarget.checked;
  //           ch2.actionList.forEach(element => {
  //             element.isSelected = event.currentTarget.checked;
  //           });
  //         })
  //       }
  //       else {
  //         ch1.actionList.forEach(ch => {
  //           ch.isSelected = event.currentTarget.checked;
  //         })
  //       }
  //     });
  //   }
  // }
  // uncheckChildAction(i, j, k, a, menuId, pmenuId, event) {
  //   console.log('print i , j, k , a, mId:', i, j, k, a, menuId);
  //   if (menuId == 28) {
  //     let element = this.menus.find(element => element.menuId == menuId);
  //     element.actionList.forEach(el => {
  //       el.isSelected = event.currentTarget.checked;
  //     })
  //     element.isSelected = event.currentTarget.checked;
  //   }
  //   let element;
  //   if (pmenuId != -1) {
  //     element = this.menus.find(element => element.menuId == pmenuId);
  //   }
  //   element = this.menus.find(element => element.menuId == menuId);
  //   console.log('element find by id ', element);
  //   console.log('menu id ', menuId);
  //   if (element.children.length > 0) {
  //     element[menuId].isSelected = event.currentTarget.checked;
  //     element.children.forEach(ch1 => {
  //       ch1[j].isSelected = event.currentTarget.checked;
  //       if (ch1.children.length > 0) {
  //         ch1[j].isSelected = event.currentTarget.checked;
  //         ch1.children.forEach(ch2 => {
  //           ch2[j].isSelected = event.currentTarget.checked;
  //           ch2.actionList.forEach(element => {
  //             element[a].isSelected = event.currentTarget.checked;
  //           });
  //         })
  //       }
  //       else {
  //         ch1.actionList.forEach(ch => {
  //           ch[a].isSelected = event.currentTarget.checked;
  //         })
  //       }
  //     });
  //   }
  // }
  // checkedChildMenu(i, j, k, a, menuId, pmenuId, event) {
  //   this.check(a, menuId, event);

  // }

  check(actionId, menuId, event) {
    console.log(this.menus);
    if (event.currentTarget.checked) {
      const selectedMenuOfAction = this.flatMenu.find(x => x.id === menuId);
      console.log('selected Menu', selectedMenuOfAction);
      this.makeThingsChecked(selectedMenuOfAction, actionId);
    }
    else {
      const selectedMenuOfAction = this.flatMenu.find(x => x.id === menuId);
      console.log('selected Menu', selectedMenuOfAction);
      this.makeThingsUnchecked(selectedMenuOfAction, actionId, menuId);
    }
  }

  makeThingsUnchecked(item, actionId, menuId) {
    console.log(item);
    if (item.parentId !== -1) {
      const recMenu = this.makeThingsUnchecked(this.flatMenu.find(x => x.id === item.parentId), actionId, menuId);
      const m = recMenu.children.find(x => x.menuId === item.id);
      //m.isSelected = false;
      console.log('menu selected in intermediate menu', m);
      if (!m.children || m.children.length === 0) {
        if (actionId !== null && actionId !== undefined) {
          // const action = m.actionList[actionId];
          // console.log('action to mark', action);
          // action.isSelected = true;
          console.log('ac list', m.actionList);
          const x = m.actionList.filter(x => x.isSelected);
          console.log(x);
          if (!x || x.length === 1) {
            console.log('t');
            m.isSelected = false;
          }
        } else {
          m.actionList.forEach((ac) => {
            ac.isSelected = false;
          })
        }
      }
      if (menuId === m.menuId && (actionId === null || actionId === undefined)) {
        this.unselectChield(m);
      }
      return m;
    }
    else {
      const m = this.menus.find(x => x.menuId === item.id);
      //m.isSelected = false;
      console.log('menu selected in top menu', m);
      if (!m.children || m.children.length === 0) {
        if (actionId !== null && actionId !== undefined) {
          // const action = m.actionList[actionId];
          // console.log('action to mark', action);
          // action.isSelected = true;
          console.log('ac list', m.actionList);
          const x = m.actionList.filter(x => x.isSelected);
          console.log(x);
          if (!x || x.length === 1) {
            console.log('t');
            m.isSelected = false;
          }
        } else {
          m.actionList.forEach((ac) => {
            ac.isSelected = false;
          })
        }
      }
      if (menuId === m.menuId && (actionId === null || actionId === undefined)) {
        this.unselectChield(m);
      }
      return m;
    }
  }

  unselectChield(item) {
    item.isSelected = false;
    item.actionList.forEach(element => {
      element.isSelected = false;
    });
    item.children.forEach(element => {
      this.unselectChield(element);
    })
  }

  makeThingsChecked(item, actionId) {
    console.log(item);
    if (item.parentId !== -1) {
      const recMenu = this.makeThingsChecked(this.flatMenu.find(x => x.id === item.parentId), actionId);
      const m = recMenu.children.find(x => x.menuId === item.id);
      m.isSelected = true;
      console.log('menu selected in intermediate menu selection Value', m.isSelected)
      console.log('menu selected in intermediate menu', m);
      if (!m.children || m.children.length === 0) {
        if (actionId !== null && actionId !== undefined) {
          // const action = m.actionList[actionId];
          // console.log('action to mark', action);
          // action.isSelected = true;
        } else {
          m.actionList.forEach((ac) => {
            ac.isSelected = true;
          })
        }
      }
      return m;
    }
    else {
      const m = this.menus.find(x => x.menuId === item.id);
      m.isSelected = true;
      console.log('Top menu selection Value', m.isSelected);
      console.log('menu selected in top menu', m);
      if (!m.children || m.children.length === 0) {
        if (actionId !== null && actionId !== undefined) {
          // const action = m.actionList[actionId];
          // console.log('action to mark', action);
          // action.isSelected = true;
        } else {
          m.actionList.forEach((ac) => {
            ac.isSelected = true;
          })
        }
      }
      return m;
    }
  }

  MakeFlatMenu(menus: any[]) {
    console.log('received menu', menus);
    menus.forEach((item) => {
      if (!item.children || item.children.length === 0) {
        if (!this.flatMenu.find(x => x.id === item.menuId)) {
          const menuToInsert: SimpleMunu = {
            id: item.menuId,
            name: item.menuName,
            parentId: item.parentMenuId,
            isSelected: item.isSelected,
          }
          this.flatMenu.push(menuToInsert);
        }
      }
      else {
        this.MakeFlatMenu(item.children);
      }
      if (!this.flatMenu.find(x => x.id === item.menuId)) {
        const menuToInsert: SimpleMunu = {
          id: item.menuId,
          name: item.menuName,
          parentId: item.parentMenuId,
          isSelected: item.isSelected,
        }
        this.flatMenu.push(menuToInsert);
      }
    });
    console.log('flat menu', this.flatMenu);
  }

  collapsetest(id) {
    let elementId = document.getElementById('collapse' + id);
    if (elementId.style.display === 'block') {
      elementId.style.display = 'none'
    }
    else {
      elementId.style.display = 'block'
    }
  }
}

