import { DatePipe } from '@angular/common';
import { Component, HostListener, OnInit } from '@angular/core';
import { FormBuilder, FormGroup } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { NgbCalendar, NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { CommonService } from 'src/app/shared/service/common.service';
import { NotificationService } from 'src/app/shared/service/notification.service';
import { environment } from 'src/environments/environment';

@Component({
  selector: 'app-flightsearchlog-list',
  templateUrl: './flightsearchlog-list.component.html',
  styleUrls: ['./flightsearchlog-list.component.scss']
})
export class FlightsearchlogListComponent implements OnInit {
  pageNo: number = 1;
  pageSize = 30;
  totalRecords: number;
  public reportForm: FormGroup;
  isCollapsed: boolean = false;
  public agentList = [];
  searchInfo = [];
  fromDate = '';
  toDate = '';
  agentId = 0;
  pageSizeList = [];
  searchValueChanged = false;
  pageNoChanged = false;

  constructor(private calendar: NgbCalendar, private modalService: NgbModal, private datePipe: DatePipe,
    private formBuilder: FormBuilder, private router: Router, private route: ActivatedRoute,
    private commonService: CommonService, private notifyService: NotificationService) {
    this.createForm();
  }

  hasValue() {
    try {
      return this.searchInfo.length > 0;
    }
    catch (ex) {
      return false;
    }
  }

  createForm() {
    this.reportForm = this.formBuilder.group({
      agentId: [null],
      fromDate: [''],
      toDate: [''],
      pageSize: [30],
      pageNo: [1]
    })
  }
  ngOnInit(): void {
    this.getAgentList();
    this.pageSizeList = this.commonService.GetItemPerPage();
    this.setDate(0);
    this.reportForm.valueChanges.subscribe(() => {
      this.searchValueChanged = true;
    });
    this.onResize(null);
  }

  clearForm() {
    this.reportForm.reset();
    this.reportForm.controls.pageSize.setValue(30);
  }

  pageChangeEvent(pageNo: number) {
    this.reportForm.patchValue({
      pageNo
    });
    this.pageNoChanged = true;
    this.getReport();
  }

  getAgentList() {
    this.commonService.getData(environment.agentinfoDrpodownList).subscribe(
      (res: any) => {
        this.agentList = res;
        console.log(this.agentList)
      },
      error => {
        // this.notifyService.showError("Data Not Found.", "Please Try again!");
      }
    );
  }

  getReport() {
    this.searchInfo = [];
    const pageNoToSend = this.searchValueChanged && !this.pageNoChanged ? 1 : this.reportForm.get('pageNo').value ?? 1;
    const pageSizeToSend = this.searchValueChanged ? this.reportForm.get('pageSize').value ?? 30 : this.pageSize;
    this.reportForm.patchValue({
      pageNo: pageNoToSend
    });
    this.commonService.getData(environment.flightSearchlogDetails_v2 + `?agentId=${this.reportForm.controls.agentId.value ?? 0}&fromDate=${this.reportForm.controls.fromDate.value}&toDate=${this.reportForm.controls.toDate.value}&pageNo=${pageNoToSend}&pageSize=${pageSizeToSend}`)
      .subscribe(
        (res: any) => {
          this.totalRecords = res.totalRecords
          this.searchInfo = res.data;
          this.pageSize = res.pageSize;
          this.pageNo = res.currentPageNumber;
          console.log('search log :', this.searchInfo)
        },
        (error) => {
          console.log(error)
        }
      );
    this.pageNoChanged = false;
    this.searchValueChanged = false;
  }
  search() {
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

  setDate(day) {
    var tempFromDate = this.datePipe.transform(new Date().setDate(new Date().getDate() - Number(day)), 'yyyy-MM-dd');
    var tempToDate = this.datePipe.transform(new Date(), 'yyyy-MM-dd');
    if (tempFromDate != this.reportForm.controls.fromDate.value || tempToDate != this.reportForm.controls.toDate.value) {
      this.reportForm.patchValue({
        fromDate: this.datePipe.transform(new Date().setDate(new Date().getDate() - Number(day)), 'yyyy-MM-dd'),
        toDate: this.datePipe.transform(new Date(), 'yyyy-MM-dd')
      });
    }
    this.reportForm.controls.pageNo.setValue(1);
    this.getReport();
  }

   
    fileDownloadExcel = (fileType) => {
      const obj = { 
          agentId: this.reportForm.controls.agentId?.value ?? 0,
          fromDate: this.reportForm.controls.fromDate?.value??'',
          toDate: this.reportForm.controls.toDate?.value??'', 
      };
      let url = environment.flight_searchlog_v2_excel + `?agentId=${obj.agentId}&filetype=${fileType}`;
      
      if (obj.fromDate?.trim() !== '' && obj.fromDate !== null && obj.fromDate !== undefined) {
          url += `&fromDate=${obj?.fromDate}`;
      }
      
      if (obj.toDate?.trim() !== '' && obj.toDate !== null && obj.toDate !== undefined) {
       url += `&toDate=${obj?.toDate}`;
      }  
      this.commonService.nativeDownload(url)
  }
}
