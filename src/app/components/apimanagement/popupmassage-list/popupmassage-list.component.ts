import {Component, HostListener, OnInit} from '@angular/core';
import {FormBuilder, FormGroup} from '@angular/forms';
import {ActivatedRoute, Router} from '@angular/router';
import {ResponseData} from 'src/app/shared/models/ResponseData';
import {CommonService} from 'src/app/shared/service/common.service';
import {ConfirmationService} from 'src/app/shared/service/confirmation.service';
import {NotificationService} from 'src/app/shared/service/notification.service';
import {environment} from 'src/environments/environment';
import {ClientSettings} from 'src/settings/clientSettings';

@Component({
  selector: 'app-popupmassage-list',
  templateUrl: './popupmassage-list.component.html',
  styleUrls: ['./popupmassage-list.component.scss']
})

export class PopupmassageListComponent implements OnInit {
  public PopupmassageList = [];
  public UserCatergoryList = [];
  pageNo = 1;
  pageSize = 30;
  public categoryId = 0;
  public searchForm: FormGroup;
  totalRecords: number;
  clientInfo: any;
  public localURL = "";
  public status = false;
  public staticURL = "wwwroot/Uploads/Agent/";
  client: ClientSettings = new ClientSettings();
  public actionPermission_list = [];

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
          : `calc(100vh - ${style.marginTop} - 220px`;
      }
    }, 0.5);
  }

  constructor(public commonService: CommonService,
              private formBuilder: FormBuilder,
              private router: Router,
              private confirmationService: ConfirmationService,
              private notifyService: NotificationService,
              private route: ActivatedRoute,
  ) {
    this.createForm();
    this.localURL = environment.baseUrl + this.staticURL;
  }

  ngOnInit(): void {
    this.clientInfo = this.client.getClientInfo();
    this.getMenuPermissionList();
    console.log('Menu Permission ', this.actionPermission_list)
    this.getUserCatergoryList();
    this.categoryId = Number(this.route.snapshot.params.categoryId);
    console.log('Event value : ', this.categoryId);
    this.searchForm.patchValue({
      categoryId: this.categoryId == 0 ? null : this.categoryId,
    });
    this.search();
  }

  createForm() {

    this.searchForm = this.formBuilder.group({
      categoryId: [null]
    })
  }

  getpopUpmassageList(categoryId) {
    console.log('catergory id going Serach :  ', this.categoryId)
    this.commonService.getData(environment.popupMassagesList + `?Id=${categoryId}`).subscribe(
      (res: any) => {
        this.PopupmassageList = res.data.data;
        this.totalRecords = res.totalRecords;
        console.log('Popup List : ', this.PopupmassageList);
      },
      (error) => {
        console.log(error);
      }
    );
  }

  createEvent() {
    localStorage.setItem("rowDatapopup", "");
    this.router.navigate(['/apis/popupemassage-entry/true']);
  }

  getUserCatergoryList() {
    this.commonService.getData(environment.userCatergoryList).subscribe(
      (res: any) => {
        this.UserCatergoryList = res.data;
        console.log('Catergory list :', this.UserCatergoryList);
      },
      (error) => {
        console.log(error);
      }
    );
  }

  customEvent(e, flag, data) {
    e.preventDefault();
    switch (flag) {
      case 1:
        console.log('setdata', data)
        localStorage.setItem('rowDatapopup', JSON.stringify(data));
        localStorage.setItem('dropdownid', JSON.stringify(this.categoryId));
        this.router.navigate(['/apis/popupemassage-entry/' + this.status]);
        break;
      case 0:
        this.deleteConfirm(data);
        break;
      case 2:
        this.changeStatus(0, data);
        break;
      case 3:
        this.changeStatus(1, data);
        break;
    }
  }

  deleteConfirm(data) {
    this.confirmationService.confirm('md', 'Are you sure?', 'Want to Delete Item " ' + data.name + ' "')
      .then((confirmed) => {
        if (confirmed) {
          this.commonService.putData(environment.removepopup + '/' + data.id, null).subscribe(
            (res: ResponseData) => {
              console.log(res);
              this.notifyService.showSuccess('Item successfully Deleted..', 'Thanks!');
              this.search();
            },
            (error) => {
              console.log(error);
              this.notifyService.showWarning('Item not Deleted..', 'Fail!');
            }
          );
        }
      })
      .catch(() => {
      });
  }


  changeStatus(status, data) {
    if (status === 0) {
      this.confirmationService.confirm('md', 'Are you sure?', 'Want to Inactive this Popup " ' + data.name + ' "')
        .then((confirmed) => {
          if (confirmed) {
            this.commonService.putData(environment.changeStatusPopup + '/' + data.id, null).subscribe(
              (res: ResponseData) => {
                console.log(res);
                this.search();
                this.notifyService.showSuccess('Popup successfully Inactive..', 'Thanks!');
              },
              (error) => {
                console.log(error);
                this.notifyService.showWarning('Popup not Inactive..', 'Fail!');
              }
            );
          }
        })
        .catch(() => {
        });
    } else {
      this.confirmationService.confirm('md', 'Are you sure?', 'Want to Activated this Popup " ' + data.name + ' "')
        .then((confirmed) => {
          if (confirmed) {
            this.commonService.putData(environment.changeStatusPopup + '/' + data.id, null).subscribe(
              (res: ResponseData) => {
                console.log(res);
                this.search();
                this.notifyService.showSuccess('Popup Activated..', 'Thanks!');
              },
              (error) => {
                console.log(error);
                this.notifyService.showWarning('Popup not Activated..', 'Fail!');
              }
            );
          }
        })
        .catch(() => {
        });
    }
  }

  search() {
    console.log('fORM category ID :  ', this.searchForm.controls.categoryId.value);
    this.categoryId = this.searchForm.controls.categoryId.value ?? 0;
    this.getpopUpmassageList(this.categoryId);
  }

  pageChangeEvent(pageNo: number) {
    this.pageNo = pageNo;
    this.getpopUpmassageList(this.categoryId);
  }

  getStatus(From, To): (1 | 2 | 3) {
    From = From === null ? new Date() : From;
    To = To === null ? new Date() : To;
    const from = new Date(From);
    const to = new Date(To);

    if (to < new Date()) {
      return 3;
    } else if (from > new Date()) {
      return 2;
    } else {
      return 1;
    }
  }

  getMenuPermissionList() {
    const cUrl = this.router.url;
    const url = cUrl.substring(0, cUrl.length - 2) + '/0';
    console.log('url after substring', url);
    this.commonService.GetRoleWiseActionsPermission(url).subscribe(
      (res: any) => {
        this.actionPermission_list = res;
      },
      (error) => {
        console.log(error);
        this.actionPermission_list = [];

      }
    );
  }

}
