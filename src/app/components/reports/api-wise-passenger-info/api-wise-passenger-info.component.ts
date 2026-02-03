import { DatePipe } from '@angular/common';
import { Component, HostListener, OnInit } from '@angular/core';
import { FormBuilder, FormGroup } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import {
  NgbCalendar,
  NgbDateStruct,
  NgbModal,
} from '@ng-bootstrap/ng-bootstrap';
import { CommonService } from 'src/app/shared/service/common.service';
import { NotificationService } from 'src/app/shared/service/notification.service';
import { environment } from 'src/environments/environment';
import { ClientSettings } from '../../../../settings/clientSettings';
import { HttpResponse } from '@angular/common/http';
import { Subscription } from 'rxjs';


@Component({
  selector: 'app-api-wise-passenger-info',
  templateUrl: './api-wise-passenger-info.component.html',
  styleUrls: ['./api-wise-passenger-info.component.scss'],
})
export class ApiWisePassengerInfoComponent implements OnInit {
  paramsSubscription: Subscription;

  @HostListener('document:keydown.enter')
  onDocumentKeydownEnter() {
    this.search();
  }

  client: ClientSettings = new ClientSettings();
  public reportForm: FormGroup;
  public reportList = [];
  pageNo = 1;
  pageSize = 30;
  totalRecords: number;
  isPageLoading = false;
  isCollapsed = false;
  public closeResult: string;
  public toDate = '';
  clientInfo: any;
  public now = new Date();
  currentDate: NgbDateStruct = {
    year: this.now.getFullYear(),
    month: this.now.getMonth() + 1,
    day: this.now.getDate(),
  };
  pageSizeList = [];
  // searchValueChanged = false;
  pageNoChanged = false;
  apiDropdownList = [];

  public allColumnsVisible = true;

  public tableColumns = [
    {
      headerName: 'API Code',
      isVisible: true,
    },
    {
      headerName: 'First Name',
      isVisible: true,
    },
    {
      headerName: 'Last Name',
      isVisible: true,
    },
    {
      headerName: 'Issue Date',
      isVisible: true,
    },
    {
      headerName: 'Nationality',
      isVisible: true,
    },
    {
      headerName: 'Passport Expiry Date',
      isVisible: true,
    },
    {
      headerName: 'Passport Number',
      isVisible: true,
    },
    {
      headerName: 'PNR',
      isVisible: true,
    },
  ];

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
          ? `calc(100vh - ${style.marginTop} - ${searchElement.clientHeight}px - 80px)`
          : `calc(100vh - ${style.marginTop} - 80px`;
      }
    }, 0.5);
  }

  constructor(
    private calendar: NgbCalendar,
    private modalService: NgbModal,
    private datePipe: DatePipe,
    private formBuilder: FormBuilder,
    private router: Router,
    private route: ActivatedRoute,
    private commonService: CommonService,
    private notifyService: NotificationService
  ) {
    this.createForm();
  }

  createForm() {
    const currentDate = this.datePipe.transform(new Date(), 'yyyy-MM-dd');

    this.reportForm = this.formBuilder.group({
      apiCodes: [null],
      fromDate: [currentDate],
      toDate: [currentDate],
      pageSize: [30],
      pageNo: [1],
    });
  }

  onChangeAllColumnVisibilityCheckbox() {
    for(let column of this.tableColumns) {
      column.isVisible = this.allColumnsVisible;
    }
  }

  onChangeColumnVisibilityCheckbox() {
    this.allColumnsVisible = false;

    // If all columns are selected, set 'allColumnsVisible' to true.
    for(let column of this.tableColumns) {
      if(!column.isVisible) {
        return;
      }
    }

    this.allColumnsVisible = true;
  }

  ngOnInit(): void {
    this.pageSizeList = this.commonService.GetItemPerPage();
    this.setDate(0);
    this.onResize();
    this.isPageLoading = true;
    this.clientInfo = this.client.getClientInfo();
    this.getApiDropDownList();
    this.getReport();
    // console.log('client information :', this.clientInfo);
  }

  clearForm() {
    this.reportForm.reset();
    this.reportForm.controls.pageSize.setValue(30);
    this.reportForm.controls.pageNo.setValue(1);
  }

  search() {
    this.isPageLoading = false;
    this.reportForm.controls.pageNo.setValue(1);
    this.getReport();
  }

  getReport() {
    // console.log(this.reportForm.value);
    this.reportList = [];
    this.totalRecords = 0;
    // const pageNoToSend =
    //   this.searchValueChanged && !this.pageNoChanged
    //     ? 1
    //     : this.reportForm.get('pageNo').value ?? 1;
    // const pageNoToSend = this.reportForm.get('pageNo').value ?? 1;
    // const pageSizeToSend = this.searchValueChanged
    //   ? this.reportForm.get('pageSize').value ?? 30
    //   : this.pageSize;
    // const pageSizeToSend = this.reportForm.get('pageSize').value;

    // this.reportForm.patchValue({
    //   pageNo: pageNoToSend,
    // });
    this.commonService
      .getDataUsingModel(
        environment.getApiWisePassengerList,
        this.reportForm.value
      )
      .subscribe((res: any) => {
        this.reportList = res.data && res.data.data ? res.data.data : [];
        this.totalRecords = res.data ? res.data.totalRecords : 0;
        // this.pageSize = res.data.pageSize;
        // this.pageNo = res.data.currentPageNumber;
      });
    this.pageNoChanged = false;
    // this.searchValueChanged = false;
  }

  pageChangeEvent(pageNo: number) {
    this.reportForm.patchValue({
      pageNo,
    });
    this.pageNoChanged = true;
    this.getReport();
  }

  searchCollapse() {
    this.isCollapsed = !this.isCollapsed;
    this.onResize();
  }

  setDate(day) {
    const tempFromDate = this.datePipe.transform(
      new Date().setDate(new Date().getDate() - Number(day)),
      'yyyy-MM-dd'
    );
    const tempToDate = this.datePipe.transform(new Date(), 'yyyy-MM-dd');
    if (
      tempFromDate !== this.reportForm.controls.fromDate.value ||
      tempToDate !== this.reportForm.controls.toDate.value
    ) {
      this.reportForm.patchValue({
        fromDate: this.datePipe.transform(
          new Date().setDate(new Date().getDate() - Number(day)),
          'yyyy-MM-dd'
        ),
        toDate: this.datePipe.transform(new Date(), 'yyyy-MM-dd'),
      });
    }
    this.reportForm.controls.pageNo.setValue(1);
    this.getReport();
  }

  getApiDropDownList() {
    this.commonService.getData(environment.apiDrpodownList).subscribe(
      (res: any) => {
        this.apiDropdownList = res;
      },
      () => {
        this.notifyService.showError(
          'Error',
          'Something Went Wrong Loading Supplier List'
        );
      }
    );
  }

  exportSearch(event) {
    if (event === undefined) {
      return false;
    }
    console.log('Event value ', event);
    this.fileDownloadExcel(event);
  }

  fileDownloadExcel = (fileType) => {
    var file=false;
    for( var x of this.tableColumns){
      if(x.isVisible) {
        file=true;
      }
    }
    if(file){
      let url = environment.getApiWisePassengerExcel + `?fileType=EXCEL`;

    if (this.reportForm.controls.apiCodes.value) {
      url += `&apiCodes=${this.reportForm.controls.apiCodes.value}`;
    }

    if (this.reportForm.controls.fromDate.value) {
      url += `&fromDate=${this.reportForm.controls.fromDate.value}`;
    }

    if (this.reportForm.controls.toDate.value) {
      url += `&toDate=${this.reportForm.controls.toDate.value}`;
    }

    url +=`&visibleColumnNames=${this.tableColumns.filter(c => c.isVisible).map(c => c.headerName).join(',')}`;

    this.commonService.nativeDownload(url);
      
    }
    else{
      this.notifyService.showWarning(
        'Warning',
        'Please select atleast one column'
      );
    }
    
  };
}
