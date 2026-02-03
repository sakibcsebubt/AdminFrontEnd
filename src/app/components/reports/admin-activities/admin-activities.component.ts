import {HttpClient} from '@angular/common/http';
import {Component, HostListener, OnInit} from '@angular/core';
import {FormBuilder, FormGroup, Validators} from '@angular/forms';
import {ActivatedRoute, Router} from '@angular/router';
import {NgbModal} from '@ng-bootstrap/ng-bootstrap';
import {NgxSpinnerService} from 'ngx-spinner';
import {CommonService} from 'src/app/shared/service/common.service';
import {ConfirmationService} from 'src/app/shared/service/confirmation.service';
import {NotificationService} from 'src/app/shared/service/notification.service';
import {environment} from 'src/environments/environment';

@Component({
  selector: 'app-admin-activities',
  templateUrl: './admin-activities.component.html',
  styleUrls: ['./admin-activities.component.scss']
})

export class AdminActivitiesComponent implements OnInit {
  public user_list = []
  pageNo: number = 1;
  pageSize = 30;
  totalRecords: number;
  isCollapsed: boolean = false;
  public searchForm: FormGroup;
  public SendMailUserForm: FormGroup;
  public closeResult: string;
  public role_List = [];
  public roleType = 4;
  searchValueChanged = false;
  pageNoChanged = false;
  pageSizeList = [];

  constructor(private ngSpinner: NgxSpinnerService,
              private route: ActivatedRoute,
              private confirmationService: ConfirmationService,
              private http: HttpClient,
              private formBuilder: FormBuilder,
              private _commonService: CommonService,
              private router: Router,
              private notifyService: NotificationService,
              private modalService: NgbModal,
              private commonService: CommonService) {
    this.createForm();
    if (this.roleType == 4) {
      this.searchForm.controls.roleId.setValue(4);
      this.getRoleList();
      this.userList();
    }
    if (this.roleType == 0) {

    }
  }

  createForm() {

    this.searchForm = this.formBuilder.group({
      roleId: [null],
      pageSize: [30],
      pageNo: [1]
    })

    this.SendMailUserForm = this.formBuilder.group({
      mailTo: ['', Validators.required],
      subject: ['', Validators.required],
      mailBody: ['']
    })
  }


  ngOnInit() {
    this.pageSizeList = this.commonService.GetItemPerPage();
    this.searchForm.valueChanges.subscribe(() => {
      this.searchValueChanged = true;
    });
    this.onResize();
  }

  getRoleList() {

    this._commonService.getData(environment.roleDropdownList).subscribe(
      (res: any) => {
        if (this.roleType == 4) {
          this.role_List = res.filter(f => f.id != 2 && f.id != 3 && f.id != 5 && f.id != 6);
        }
        if (this.roleType == 3) {
          this.role_List = res.filter(f => f.id == 3 || f.id == 6);
        }
      });
  }

  userList() {
    const pageNoToSend = this.searchValueChanged && !this.pageNoChanged ? 1 : this.searchForm.get('pageNo').value ?? 1;
    const pageSizeToSend = this.searchValueChanged ? this.searchForm.get('pageSize').value ?? 30 : this.pageSize;
    this.searchForm.patchValue({
      pageNo: pageNoToSend
    });
    this._commonService.getData(environment.allUsers + `?roleId=${this.searchForm.controls.roleId.value ?? -1}&pageNumber=${pageNoToSend}&pageSize=${pageSizeToSend}`)
      .subscribe((res: any) => {
          this.user_list = res.data;
          this.totalRecords = res.totalRecords;
          this.pageSize = res.pageSize;
          this.pageNo = res.currentPageNumber;
          console.log(this.user_list)
        },
        (error) => {
          this.notifyService.showError(error.error.Message, 'Sorry');
        }
      );
    this.pageNoChanged = false;
    this.searchValueChanged = false;
  }

  customEvent(flag, data) {
    console.log(flag)
    switch (flag) {
      case 'editEvent':
        localStorage.setItem("rowData", JSON.stringify(data));
        this.router.navigate(['/users/user-entry/' + this.roleType]);
        break;
      case 'historyEvent':
        this.router.navigate(['/reports/admin-history/' + data.id]);
        break;
    }
  }

  pageChangeEvent(pageNo: number) {
    this.searchForm.patchValue({
      pageNo
    });
    this.pageNoChanged = true;
    this.userList();
  }

  @HostListener('window:resize', ['$event'])
  onResize() {
    setTimeout(() => {
      const style = window.getComputedStyle(document.getElementById('main-page-body'));
      const searchElement = document.getElementById('search');
      const targetDiv = document.getElementById('auto-height');
      if (targetDiv) {
        targetDiv.style.maxHeight = searchElement ? `calc(100vh - ${style.marginTop} - ${searchElement.clientHeight}px - 80px)` :
          `calc(100vh - ${style.marginTop} - 80px`;
      }
    }, .5);
  }

  searchCollapse() {
    this.isCollapsed = !this.isCollapsed;
    this.onResize();
  }
}
