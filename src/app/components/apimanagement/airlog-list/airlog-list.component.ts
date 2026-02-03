import { DatePipe } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { Component, HostListener, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { ToastrService } from 'ngx-toastr';
import { CommonService } from 'src/app/shared/service/common.service';
import { NotificationService } from 'src/app/shared/service/notification.service';
import { environment } from 'src/environments/environment';

@Component({
  selector: 'app-airlog-list',
  templateUrl: './airlog-list.component.html',
  styleUrls: ['./airlog-list.component.scss']
})
export class AirlogListComponent implements OnInit {

  public airlog_list = []
  public searchForm: FormGroup;
  public apiUserList = [];
  public apiList = [];
  public logDataTypeList = [];
  public logTypeList = [];

  pageNo: number = 1;
  pageSize = 30;
  totalRecords: number;
  isCollapsed: boolean = false;
  pageSizeList = [];
  searchValueChanged = false;
  pageNoChanged = false;

  constructor(private formBuilder: FormBuilder, private http: HttpClient,
    private _commonService: CommonService, private router: Router, private toastr: ToastrService,
    private notifyService: NotificationService,
    private datePipe: DatePipe) {
    this.createForm();
  }
  createForm() {
    this.searchForm = this.formBuilder.group({
      id: [0],
      apiUserId: [null],
      apiUserName: [null],
      apiId: [null],
      apiName: [null],
      logDataType: [null],
      logType: [null],
      transactionId: [null],
      pageSize: [30],
      pageNo: [1]
    })
  }

  onClickClear() {
    this.searchForm.reset();
    this.searchForm.controls.pageSize.setValue(30);
    this.searchForm.controls.id.setValue(0);
  }

  ngOnInit() {
    this.getApiUserList();
    this.getApiList();
    this.pageSizeList = this._commonService.GetItemPerPage();
    this.getReport();
    this.getLogDataTypeList();
    this.getLogTypeList();
    this.searchForm.valueChanges.subscribe(() => {
      this.searchValueChanged = true;
    });
    this.onResize(null);
  }
  getReport() {
    const pageNoToSend = this.searchValueChanged && !this.pageNoChanged ? 1 : this.searchForm.get('pageNo').value ?? 1;
    const pageSizeToSend = this.searchValueChanged ? this.searchForm.get('pageSize').value ?? 30 : this.pageSize;
    this.searchForm.patchValue({
      pageNo: pageNoToSend
    });
    this._commonService.postData(environment.airlogSearchList + `?pageNumber=${pageNoToSend}&pageSize=${pageSizeToSend}`,
      this.searchForm.value).subscribe(
        (res: any) => {
          this.airlog_list = res.data;
          this.totalRecords = res.totalRecords;
          this.pageSize = res.pageSize;
          this.pageNo = res.currentPageNumber;
          console.log(this.airlog_list)
        },
        (error) => {
          this.airlog_list = [];
          console.log(error)
        }
      );
    this.pageNoChanged = false;
    this.searchValueChanged = false;
  }
  createEvent() {
    localStorage.setItem("rowData", "");
    this.router.navigate(['/apis/airlog-entry']);

  }
  searchEvent() {
    console.log(this.searchForm.value)
    this.getReport();
  }
  customEvent(event, data) {
    switch (event) {
      case 'editEvent':
        {
          console.log(data)
          localStorage.setItem("rowData", JSON.stringify(data));
          this.router.navigate(['/apis/airlog-entry']);
        }

        break;
      case 'deleteEvent':
        this.deleteConfirm(event);
        break;
    }
  }
  deleteConfirm(event) {

    let text = "Are you confirm! Air Log will be deleted?";
    if (confirm(text) == true) {
      this._commonService.putData(environment.deleteAirlog + "/" + event.data.id, null).subscribe(
        (res: any) => {
          console.log(res)
          this.notifyService.showSuccess("Air Log successfully deleted..", "Thanks!");
          this.getReport();
        },
        (error) => {
          console.log(error);
          this.notifyService.showWarning("Air Log not deleted..", "Fail!");
        }
      );
    }
  }
  getApiUserList() {
    this._commonService.getData(environment.userDropdown).subscribe(
      (res: any) => {
        this.apiUserList = res;
        console.log(this.apiUserList)
      },
      error => {
        // this.notifyService.showError("Data Not Found.", "Please Try again!");
      }
    );
  }
  getApiList() {
    this._commonService.getData(environment.apiDrpodownList).subscribe(
      (res: any) => {
        this.apiList = res;
        console.log(this.apiList)
      },
      error => {
        // this.notifyService.showError("Data Not Found.", "Please Try again!");
      }
    );
  }
  getLogDataTypeList() {
    this._commonService.getData(environment.logdatatypesDropdownList).subscribe(
      (res: any) => {
        this.logDataTypeList = res;
        console.log(this.logDataTypeList)
      },
      error => {
        // this.notifyService.showError("Data Not Found.", "Please Try again!");
      }
    );
  }
  getLogTypeList() {
    this._commonService.getData(environment.logtypesDropdownList).subscribe(
      (res: any) => {
        this.logTypeList = res;
        console.log(this.logTypeList)
      },
      error => {
        // this.notifyService.showError("Data Not Found.", "Please Try again!");
      }
    );
  }
  pageChangeEvent(pageNo: number) {
    this.searchForm.patchValue({
      pageNo
    });
    this.pageNoChanged = true;
    this.getReport();
  }

  searchCollapse() {
    this.isCollapsed = !this.isCollapsed;
    this.onResize(null);
  }

  @HostListener('window:resize', ['$event'])
  onResize(event: any) {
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
}