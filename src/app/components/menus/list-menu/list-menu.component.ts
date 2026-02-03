import { HttpClient } from '@angular/common/http';
import { Component, HostListener, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { ToastrService } from 'ngx-toastr';
import { CommonService } from 'src/app/shared/service/common.service';
import { ConfirmationService } from 'src/app/shared/service/confirmation.service';
import { NotificationService } from 'src/app/shared/service/notification.service';
import { environment } from 'src/environments/environment';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { NgbModal, ModalDismissReasons } from '@ng-bootstrap/ng-bootstrap';

import { menulist } from '../menulist';
import { ClientSettings } from 'src/settings/clientSettings';

@Component({
  selector: 'app-list-menu',
  templateUrl: './list-menu.component.html',
  styleUrls: ['./list-menu.component.scss']
})
export class ListMenuComponent implements OnInit {
  client: ClientSettings = new ClientSettings();
  clientInfo: any;

  menuInfo: menulist = new menulist();
  public menus = [];
  public selected = [];
  public pageNo = 1;
  public pageSize = 20;
  public menu_list = [];
  public menu_list_toShow = [];
  public parent_menu_search = []
  public totalRecords = 0;
  public itemsPerPage = 20;
  public closeResult: string;
  pageNoLog: number = 1;
  menuId: any;
  Log_History = [];
  totalRecorLog: number;
  pageSizeLog = 30;
  FilterMenu = null;
  public actionPermission_list = [];
  copyButtonText = 'Copy';
  tempData: any[] = [];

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
          ? `calc(100vh - ${style.marginTop} - ${searchElement.clientHeight}px - 210px)`
          : `calc(100vh - ${style.marginTop} - 80px`;
      }
    }, 0.5);
  }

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

  public MenuCreateForm: FormGroup;
  public MenuTreeForm: FormGroup;
  public searchForm: FormGroup;
  public parent_menu = null;
  ngOnInit() {
    this.clientInfo = this.client.getClientInfo();
    this._commonService.GetRoleWiseActionsPermission(this.router.url).subscribe(
      (res: any) => {
        this.actionPermission_list = res;
        console.log('permission', this.actionPermission_list)
      },
      (error) => {
        console.log(error);
        this.actionPermission_list = [];
      }
    );
    this.getAllmenuList("", 0);
  }

  createForm() {
    this.MenuCreateForm = this.formBuilder.group({
      menuId: [0],
      menuName: ['', [Validators.required]],
      parentMenuId: [null, [Validators.required]],
      menuCaption: ['', [Validators.required]],
      pageUrl: ['', [Validators.required]],
      menuIcon: [''],
      menuStatus: [1]
    }),
      this.MenuTreeForm = this.formBuilder.group({
        menuId: [0],
        menuName: [''],
        parentMenuId: [null],
        ActionName: ['']
      })
    this.searchForm = this.formBuilder.group({
      menuCaption: null,
      parentMenuId: null,
    })
  }

  clearParentMenu() {
    this.searchForm.get('parentMenu')?.reset();
  }

  OnchangeSearchFeild() {
    const menuCaption = this.searchForm.controls.menuCaption.value ?? '';
    const parentMenuId = this.searchForm.controls.parentMenuId.value ?? 0;
    this.pageNo = 1;
    console.log('search value : ', parentMenuId, menuCaption)
    if (parentMenuId === 0) {
      this.menu_list_toShow = this.menu_list
        .filter(f => f.menuCaption.toLowerCase().includes(menuCaption.toLowerCase()));
      this.totalRecords = this.menu_list_toShow.length;
    }
    else {
      this.menu_list_toShow = this.menu_list
        .filter(f => f.menuCaption.toLowerCase().includes(menuCaption.toLowerCase()) && f.parentMenuId == parentMenuId);
      this.totalRecords = this.menu_list_toShow.length;
    }
  }

  getAllmenuList(menuCaption, parentMenuId) {
    console.log('parent menu id  ', menuCaption)
    this._commonService.getData(environment.getMenuList + `?pageNumber=${this.pageNo}&pageSize=${this.pageSize}&MenuCaption=${menuCaption}&ParentMenuId=${parentMenuId}`).subscribe(
      (res: any) => {
        this.menu_list = res.data;
        this.menu_list_toShow = res.data;
        this.parent_menu_search = res.data.filter(f => f.pageUrl === '#')
        this.totalRecords = res.totalRecords;
        console.log('menu list 1 :', this.menu_list)
      },
      (error) => {
        console.log(error)
      }
    );
  }

  customEvent(event, data) {
    switch (event) {
      case 'statusEvent':
        this.StatusChange(data);
        break;
    }
  }

  StatusChange(data) {
    console.log('Menu id', data.menuId)
    var isMenuStatus = data.menuStatus == true ? 'Inactive' : 'Activated';
    this.confirmationService.confirm('md', 'Are you sure?', 'Want to ' + isMenuStatus + ' Menu ' + data.menuCaption)
      .then((confirmed) => {
        if (confirmed) {
          this._commonService.putData(environment.menuStatusChange + "/" + data.menuId, null).subscribe(
            (res: any) => {
              console.log(res)
              this.notifyService.showSuccess("Menu successfully " + isMenuStatus + "..", "Thanks!");
              this.getAllmenuList("", 0);
            },
            (error) => {
              console.log(error);
              this.notifyService.showWarning("Menu Account not " + isMenuStatus + "..", "Fail!");
            }
          );
        }
      })
      .catch(() => { });
  }

  onClickCreateMenu() {
    const menuObj = {
      menuId: this.MenuCreateForm.controls.menuId.value == null ? 0 : this.MenuCreateForm.controls.menuId.value,
      menuName: this.MenuCreateForm.controls.menuName.value,
      parentMenuId: this.MenuCreateForm.controls.parentMenuId.value,
      menuCaption: this.MenuCreateForm.controls.menuCaption.value,
      pageUrl: this.MenuCreateForm.controls.pageUrl.value,
      menuIcon: this.MenuCreateForm.controls.menuIcon.value,
      menuStatus: this.MenuCreateForm.controls.menuStatus.value ?? 1,
    }

    if (menuObj.menuId === 0) {
      this._commonService.postData(environment.createMenuList, menuObj).subscribe(
        (res: any) => {
          console.log('menu response :', res);
          if (res.isSuccess = true) {
            this.notifyService.showSuccess("Menu successfully created..", "Thanks!");
            this.MenuCreateForm.reset();
            this.getAllmenuList("", 0);
            window.location.reload();
            this.modalService.dismissAll();
          }
          else {
            this.notifyService.showWarning("Menu not created..", "Fail!");
          }
        },
        (error) => {
          this.notifyService.showWarning("Menu not created..", "Fail!");
          console.log(error)
        }
      );
    }
    else {
      this._commonService.putData(environment.updateMenuList, menuObj).subscribe(
        (res: any) => {
          if (res.isSuccess == true) {
            this.notifyService.showSuccess("Menu successfully updated..", "Thanks!");
            //this.router.navigate(['/apis/notice-list']);
            this.MenuCreateForm.reset();
            this.getAllmenuList("", 0);
            window.location.reload();
            this.modalService.dismissAll();
          }
          else {
            this.notifyService.showWarning("Menu not updated..", "Fail!");
          }
        },
        (error) => {
          this.notifyService.showWarning("Menu not updated..", "Fail!");
          console.log(error)
        }
      );
    }
  }
  public menuList = [
    { id: -1, name: 'Parent menu' },
  ];
  openCreateMenuForm(content, data) {

    if (data != null) {
      console.log(data)
      this.MenuCreateForm.reset();
      this.MenuCreateForm.controls.parentMenuId.setValue(data.parentMenuId);
      this.MenuCreateForm.controls.menuCaption.setValue(data.menuCaption);
      this.MenuCreateForm.controls.menuName.setValue(data.menuName);
      this.MenuCreateForm.controls.menuIcon.setValue(data.menuIcon);
      this.MenuCreateForm.controls.pageUrl.setValue(data.pageUrl);
      // this.MenuCreateForm.controls.serialNo.setValue(data.serialNo);
      this.MenuCreateForm.controls.menuId.setValue(data.menuId);
      this.MenuCreateForm.controls.menuStatus.setValue(data.menuStatus);
      this.modalService.open(content, { size: 'md', ariaLabelledBy: 'modal-basic-title' }).result.then((result) => {
        this.closeResult = `Closed with: ${result}`;
      }, (reason) => {
        this.closeResult = `Dismissed ${this.getDismissReason(reason)}`;
      });
    }
    else {
      console.log('menu data :', data)
      this.MenuCreateForm.reset();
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
  pageChangeEvent(pageNo: number) {
    this.pageNo = pageNo;
    this.pageSize = 10
    // this.getAllmenuList("", 0);
  }

  isEdit(): boolean {
    return this.MenuCreateForm.controls.menuId.value > 0;
  }

  onClickCopyForm() {
    this.tempData = this.menu_list.filter(item =>
      item.menuId === this.MenuCreateForm.value.parentMenuId && item.pageUrl === "#"
    );

    const formData = { ...this.MenuCreateForm.value };
    delete formData.menuStatus;
    delete formData.menuId;

    formData.parentMenuName = this.tempData.length > 0 ? this.tempData[0].menuCaption : "valueNotFound";
    const textToCopy = JSON.stringify(formData);

    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(textToCopy).then(() => {
        this.copyButtonText = 'Copied!';
      }).catch(() => {
        this.copyToClipboard(textToCopy);
      });
    } else {
      this.copyToClipboard(textToCopy);
    }
    setTimeout(() => this.copyButtonText = 'Copy', 500);
  }

  copyToClipboard(textToCopy) {
    const textArea = document.createElement('textarea');
    textArea.value = textToCopy;
    document.body.appendChild(textArea);
    textArea.focus();
    textArea.select();
    try {
      document.execCommand('copy');
      this.copyButtonText = 'Copied';
    } catch (error) {
      this.copyButtonText = 'Error!!';
    }
    document.body.removeChild(textArea);
  }

  pasteFormData(event) {
    const clipboardData = event.clipboardData.getData('text');
    if (clipboardData && clipboardData.trim().startsWith('{') && clipboardData.trim().endsWith('}')) {
      try {
        const parsedData = JSON.parse(clipboardData);

        this.tempData = this.menu_list.filter(item =>
          item.menuCaption === parsedData.parentMenuName && item.pageUrl === "#"
        );

        delete parsedData.parentMenuName;

        if (this.tempData.length > 0 || parsedData.parentMenuId === -1) {
          console.log("Matching data found:", this.tempData);
          this.MenuCreateForm.patchValue(parsedData);
        } else {
          this.notifyService.showWarning("No matching parentMenuName found.", "Paste Failed");
        }
      } catch (error) {
        this.notifyService.showWarning("Clipboard data is not in JSON format.", "Paste Failed");
      }
    } else {
      this.notifyService.showWarning("Clipboard data is not in valid JSON format.", "Paste Failed");
    }
  }





  collapsMenuPermissionList() {
    var toggler = document.getElementsByClassName("caret");
    var i;

    for (i = 0; i < toggler.length; i++) {
      toggler[i].addEventListener("click", function () {
        this.parentElement.querySelector(".nested").classList.toggle("active");
        this.classList.toggle("caret-down");
      });
    }
  }


  pageChangeEventLogHistory(pageNo: number) {
    this.pageNoLog = pageNo;
    this.getMenuStatusLogHistory(this.menuId);
  }
  openMenuStatusLogHistory(content, data) {
    console.log('test data menus----', data)
    this.menuId = data.menuId;
    this.getMenuStatusLogHistory(data.menuId);
    this.modalService.open(content, { size: 'xl', ariaLabelledBy: 'modal-basic-title' }).result.then((result) => {
      this.closeResult = `Closed with: ${result}`;
    }, (reason) => {
      this.closeResult = `Dismissed ${this.getDismissReason(reason)}`;
    });

  }
  getMenuStatusLogHistory(menuId) {
    this._commonService.getData(environment.menuStatusLogHistory + '/' + menuId + '/' + this.pageNoLog + '/' + this.pageSizeLog).subscribe(
      (res: any) => {
        this.Log_History = res.data;
        this.totalRecorLog = res.totalRecords;
        console.log(this.Log_History)
      },
      (error) => {
        console.log(error)
      }
    );
  }
}
