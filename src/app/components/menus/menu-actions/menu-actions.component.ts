import { Component, HostListener, OnInit } from '@angular/core';
import { CommonService } from 'src/app/shared/service/common.service';
import { environment } from 'src/environments/environment';
import { EditMenuActionsComponent } from '../../modals/edit-menu-actions/edit-menu-actions.component';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { FormGroup, FormBuilder } from '@angular/forms';

@Component({
  selector: 'app-menu-actions',
  templateUrl: './menu-actions.component.html',
  styleUrls: ['./menu-actions.component.scss']
})
export class MenuActionsComponent implements OnInit {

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
  
  constructor(
    private modalService: NgbModal,
    private _commonService: CommonService,
    private formBuilder: FormBuilder
  ) { }

  public searchForm: FormGroup;

  public menu_list = [];
  public child_menu_list = []
  public pageNo = 1;
  public pageSize = 20;
  public totalRecords = 0;
  public actionPermission_list =[];

  ngOnInit(): void {
    this.createForm();
    this.getAllMenuList();
    this.getAllChildMenus();
  }

  createForm(){
    this.searchForm = this.formBuilder.group({
      menuId: [null]
    });
  }

  openMenuActionModalForm(menuId, menuName) {
      const modalRef = this.modalService.open(EditMenuActionsComponent, {
          size: 'l',
          backdrop: 'static',
          scrollable: true
      });
      modalRef.componentInstance.intMenuId = menuId;
      modalRef.componentInstance.strMenuName = menuName;
      modalRef.result.then((res) => {
        if (res === true) {
            this.getAllMenuList();
        }
    });
  }

  getAllChildMenus() {
    this._commonService.getData(environment.getChildMenus).subscribe(
      (res: any) => {
        this.child_menu_list = res.data;
      },
      (error) => {
        console.log(error)
      }
    );
  }

  pageChangeEvent(pageNo: number) {
    this.pageNo = pageNo;
    this.pageSize = 20
    this.getAllMenuList();
  }

  getAllMenuList() {
    var menuId = this.searchForm.controls.menuId.value;
    if(menuId > 0){
      this.pageNo = 1;
    }
    this._commonService.getData(environment.getMenuActionList+
       `?menuId=${menuId ?? 0}&pageNumber=${this.pageNo}&pageSize=${this.pageSize}`).subscribe(
      (res: any) => {
        this.menu_list = res.data.data;
        this.totalRecords = res.data.totalRecords;
      },
      (error) => {
        console.log(error)
      }
    );
  }
}
