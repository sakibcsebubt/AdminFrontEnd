import { DatePipe } from '@angular/common';
import { HttpEventType, HttpResponse } from '@angular/common/http';
import { Component, HostListener, OnInit } from '@angular/core';
import { FormBuilder, FormGroup } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { CommonService } from 'src/app/shared/service/common.service';
import { NotificationService } from 'src/app/shared/service/notification.service';
import { environment } from 'src/environments/environment';

@Component({
  selector: 'app-inactiveagent-info',
  templateUrl: './inactiveagent-info.component.html',
  styleUrls: ['./inactiveagent-info.component.scss']
})
export class InactiveagentInfoComponent implements OnInit {
  @HostListener('document:keydown.enter')
  onDocumentKeydownEnter() {
    this.getReport();
  }
  public reportForm: FormGroup;
  public reportList = [];
  public totalDebit = 0;
  public totalCredit = 0;
  public isCollapsed = false;
  public fromDate = '';
  public toDate = '';
  pageNo: number = 1;
  pageSize = 30;
  totalRecords: number;
  pageSizeList = [];
  searchValueChanged = false;
  pageNoChanged = false;
  zoneList=[];
  constructor(private modalService: NgbModal, private datePipe: DatePipe, private formBuilder: FormBuilder, private router: Router, private route: ActivatedRoute, private commonSevice: CommonService, private notifyService: NotificationService) {
    this.createForm();
  }
  createForm() {
    this.reportForm = this.formBuilder.group({
      fromDate: [''],
      toDate: [''],
      phone: [''],
      email: [''],
      agentName: [''],
      pageSize: [30],
      pageNo: [1],
      agentCode: [''],
      zoneId: [null]
    })
  }

  ngOnInit(): void {
    this.SetDate(0);
    let currentdate = new Date();
    this.reportForm.controls.fromDate.setValue(this.fromDate);
    this.reportForm.controls.toDate.setValue(this.toDate);
    this.pageSizeList = this.commonSevice.GetItemPerPage();
    this.getReport();
    this.getZoneList();
    this.reportForm.valueChanges.subscribe(() => {
      this.searchValueChanged = true;
    });
    this.onResize(null);
  }
  getReport() {
    console.log(this.reportForm.value);
    this.fromDate = this.reportForm.get('fromDate').value;
    this.toDate = this.reportForm.get('toDate').value;
    this.reportForm.controls.agentCode.setValue(this.reportForm.controls.agentName.value); 
    const pageNoToSend = this.searchValueChanged && !this.pageNoChanged ? 1 : this.reportForm.get('pageNo').value ?? 1;
    const pageSizeToSend = this.searchValueChanged ? this.reportForm.get('pageSize').value ?? 30 : this.pageSize;
    this.reportForm.patchValue({
      pageNo: pageNoToSend
    });
    this.commonSevice.postData(environment.inactiveAgentInfo + `?pageNumber=${pageNoToSend}&pageSize=${pageSizeToSend}`,
      this.reportForm.value).subscribe(
        (res: any) => {
          this.reportList = res.inactiveAgent.data;
          this.totalRecords = res.inactiveAgent.totalRecords;
          this.pageSize = res.inactiveAgent.pageSize;
          this.pageNo = res.inactiveAgent.currentPageNumber;
          console.log(this.reportList);
        },
      );
    this.pageNoChanged = false;
    this.searchValueChanged = false;
  }
  lastThreeMonthReport() {

    const toDate = new Date();
    const fromDate = new Date();
    fromDate.setMonth(fromDate.getMonth() - Number(3));
    this.reportForm.patchValue({
      toDate: this.datePipe.transform(toDate, 'yyyy-MM-dd'),
      fromDate: this.datePipe.transform(fromDate, 'yyyy-MM-dd')
    });
    console.log(this.reportForm.value);
    this.commonSevice.postData(environment.inactiveAgentInfoLast3Month + `?pageNumber=${this.pageNo}&pageSize=${this.pageSize}`, this.reportForm.value).subscribe(
      (res: any) => {
        this.reportList = res.inactiveAgent.data;
        this.totalRecords = res.inactiveAgent.totalRecords;
        console.log(this.reportList);
      },
      error => {
        // this.notifyService.showError("Data Not Found.", "Please Try again!");
      }
    );
  }
  lastTwoMonthReport() {
    const toDate = new Date();
    const fromDate = new Date();
    fromDate.setMonth(fromDate.getMonth() - Number(2));
    this.reportForm.patchValue({
      toDate: this.datePipe.transform(toDate, 'yyyy-MM-dd'),
      fromDate: this.datePipe.transform(fromDate, 'yyyy-MM-dd')
    });
    console.log(this.reportForm.value);
    this.commonSevice.postData(environment.inactiveAgentInfoLast2Month + `?pageNumber=${this.pageNo}&pageSize=${this.pageSize}`, this.reportForm.value).subscribe(
      (res: any) => {
        this.reportList = res.inactiveAgent.data;
        this.totalRecords = res.inactiveAgent.totalRecords;
        console.log(this.reportList);
      },
      error => {
        // this.notifyService.showError("Data Not Found.", "Please Try again!");
      }
    );
  }
  pageChangeEvent(pageNo: number) {
    this.reportForm.patchValue({
      pageNo
    });
    this.pageNoChanged = true;
    this.getReport();
  }
  clearForm() {
    this.reportForm.reset();
    this.reportForm.controls.pageNo.setValue(1);
    this.reportForm.controls.pageSize.setValue(30);
  }
  fileDownloadExcel = () => {
    var obj = {
      fromDate: this.reportForm.controls.fromDate.value,
      toDate: this.reportForm.controls.toDate.value,
      agentcode: this.reportForm.controls.agentName.value,
      email: this.reportForm.controls.email.value,
      phone: this.reportForm.controls.phone.value,
      zoneId: this.reportForm.controls.zoneId.value
    }
    console.log(obj)
    let url = environment.inactiveAgentExcelExport + `?pageNumber=${this.pageNo}`
    if(obj.fromDate!=undefined && obj.fromDate!=null)
    {
      url+=`&fromDate=${obj.fromDate}`;
    }

    if(obj.toDate!=undefined && obj.toDate!=null)
    {
      url+=`&toDate=${obj.toDate}`;
    }

    if(obj.agentcode!=undefined && obj.agentcode!=null)
    {
      url+=`&agentcode=${obj.agentcode}`;
    }
    if(obj.email!=undefined && obj.email!=null)
    {
      url+=`&email=${obj.email}`;
    }  
    if(obj.phone!=undefined && obj.phone!=null)
    {
      url+=`&phone=${obj.phone}`;
    } 

    if(obj.zoneId!=undefined && obj.zoneId!=null)
    {
      url+=`&zoneId=${obj.zoneId}`;
    } 

    this.commonSevice.fileDownload(url).subscribe((event:any) => {
      console.log(event)
      if (event != undefined && event.type === HttpEventType.UploadProgress) {
        console.log("download in progress");
      }
      else if (event != undefined && event.type === HttpEventType.Response) {
        this.downloadFile(event);
      }
    });
  }

  private downloadFile = (data: HttpResponse<Blob>) => {
    const downloadedFile = new Blob([data.body], { type: data.body.type });
    const a = document.createElement('a');
    a.setAttribute('style', 'display:none;');
    document.body.appendChild(a);
    a.href = URL.createObjectURL(downloadedFile);
    a.download = 'Inactive agents details' + this.datePipe.transform(new Date, 'yyyy-MM-dd hh:mm');
    a.target = '_blank';
    a.click();
    document.body.removeChild(a);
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

  searchCollapse() {
    this.isCollapsed = !this.isCollapsed;
    this.onResize(null);
  }

  SetDate(day) {
    this.reportForm.patchValue({
      fromDate: this.datePipe.transform(new Date().setDate(new Date().getDate() - Number(day)), 'yyyy-MM-dd'),
      toDate: this.datePipe.transform(new Date(), 'yyyy-MM-dd')
    });
    this.getReport();
  }
  getZoneList() {
    this.commonSevice
      .getData(environment.getZoneList)
      .subscribe((res: any) => {
        if (res) {
          this.zoneList = res;
          this.zoneList.push({ id: -1, name: 'No Zone' });
        }
      });
  }
}

//excel-export-inactive-agents