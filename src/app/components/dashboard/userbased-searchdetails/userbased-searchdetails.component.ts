import {DatePipe} from '@angular/common';
import {HttpEventType, HttpResponse} from '@angular/common/http';
import {Component, HostListener, OnDestroy, OnInit} from '@angular/core';
import {FormBuilder, FormGroup} from '@angular/forms';
import {ActivatedRoute, Router} from '@angular/router';
import {NgbModal} from '@ng-bootstrap/ng-bootstrap';
import {CommonService} from 'src/app/shared/service/common.service';
import {NotificationService} from 'src/app/shared/service/notification.service';
import {environment} from 'src/environments/environment';
import {ClientSettings} from 'src/settings/clientSettings';

@Component({
  selector: 'app-userbased-searchdetails',
  templateUrl: './userbased-searchdetails.component.html',
  styleUrls: ['./userbased-searchdetails.component.scss']
})
export class UserbasedSearchdetailsComponent implements OnInit, OnDestroy {
  client: ClientSettings = new ClientSettings();
  clientInfo: any;

  public reportForm: FormGroup;
  public reportList = [];
  public salesreportsTotal;
  public agentList = [];
  public totalAdults = 0;
  public totalChilds = 0;
  public totalInfants = 0;
  public urlStatus = '';
  pageNo = 1;
  pageSize = 30;
  totalRecords: number;
  isCollapsed = false;
  public reportDetailsList = [];
  public fromDate = '';
  public toDate = '';
  public pnr = '';
  oldFromDate = '';
  oldToDate = '';
  oldAgentId = null;
  searchValueChanged = false;
  pageNoChanged = false;
  pageSizeList = [
    {id: 5, name: 5},
    {id: 15, name: 15},
    {id: 30, name: 30},
    {id: 50, name: 50},
    {id: 100, name: 100}
  ];
  bookingStatusList = [
    {id: 1, name: 'Booked'},
    {id: 2, name: 'Not Booked'},
    {id: 3, name: 'Ticketing'}
  ];
  gTotal: any;
  exportTypeList = [];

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

  constructor(private modalService: NgbModal,
              private datePipe: DatePipe,
              private formBuilder: FormBuilder,
              private router: Router,
              private route: ActivatedRoute,
              private commonService: CommonService,
              private notifyService: NotificationService) {
    this.createForm();
    this.clientInfo = this.client.getClientInfo();
  }

  loadRowClick(data) {
    this.reportList.forEach((item, index) => {
      if (data.uniqueTransID !== item.uniqueTransID) {
        item.isExpand = false;
      }
    });
    if (data.isExpand === false) {
      this.commonService.getData(environment.salesreportPaxwise + '/' + data.uniqueTransID).subscribe(
        (res: any) => {
          this.reportDetailsList = res.data;
          // console.log(res.data);
        },
      );
    }
    return data.isExpand = !data.isExpand;
  }

  createForm() {
    this.reportForm = this.formBuilder.group({
      agentId: [null],
      fromDate: [null],
      toDate: [null],
      booked:null,
      ticketed:null,
      pnr: '',
      status:null,
      uniqueTransId: '',
      pageSize: [30],
      pageNo: [1],
    });
  }

  ngOnInit(): void {
    this.createForm();
    this.exportTypeList = this.commonService.GetExportType();
    const currentdate = new Date();
    const previousdate = new Date();
    this.fromDate = this.datePipe.transform(previousdate.setDate(previousdate.getDate() - 1), 'yyyy-MM-dd');
    this.toDate = this.datePipe.transform(currentdate, 'yyyy-MM-dd');
    this.reportForm.controls.fromDate.setValue(this.fromDate);
    this.reportForm.controls.toDate.setValue(this.toDate);

    const searchValue = JSON.parse(localStorage.getItem('agetnwiseSearchData'));
    if (searchValue) {
      this.reportForm.patchValue({
        agentId: searchValue.agentId,
        toDate: searchValue.toDate,
        fromDate: searchValue.fromDate,
      });
    } else {
      this.SetDate(0);
    }

    this.getAgentList();
    this.getDatalist();

    this.reportForm.valueChanges.subscribe(() => {
      this.searchValueChanged = true;
    });
    this.onResize(null);
  }

  clearForm() {
    this.reportForm.reset();
    this.reportForm.controls.pageSize.setValue(30);
  }

  OnAgentDropdownChange() {
    this.reportForm.controls.fromDate.setValue(null);
    this.reportForm.controls.toDate.setValue(null);
  }

  customEvent(e, flag, data) {
    switch (flag) {
      case 3:
        window.open('/reports/ticketdetails/' + data.uniqueTransID + '/Confirmed', '_blank');
        break;
    }
  }

  getAgentList() {
    this.commonService.getData(environment.agentinfoDrpodownList).subscribe(
      (res: any) => {
        this.agentList = res;
        // console.log(this.agent_List);
      },
    );
  }

  getDatalist() {
    this.oldFromDate = this.reportForm.get('fromDate').value;
    this.oldToDate = this.reportForm.get('toDate').value;
    this.oldAgentId = this.reportForm.get('agentId').value;

    const pageNoToSend = this.searchValueChanged && !this.pageNoChanged ? 1 : this.reportForm.get('pageNo').value ?? 1;
    const pageSizeToSend = this.searchValueChanged ? this.reportForm.get('pageSize').value ?? 30 : this.pageSize;
    this.reportForm.patchValue({
      pageNo: pageNoToSend
    });
    this.commonService.postData(environment.agentwisesearchDetailsData + `?pageNumber=${pageNoToSend}&pageSize=${pageSizeToSend}`,
      this.reportForm.value).subscribe(
      (res: any) => {

        if(res.data.data.length>0){
        this.reportList = res.data.data;
        console.log('Search Result : ' , res.data)
        this.totalRecords = res.data.totalRecords;
        this.gTotal = res.data.grandTotal;
        this.pageSize = res.data.pageSize;
        this.pageNo = res.data.currentPageNumber;
        this.totalRecords = res.data.totalRecords;
        this.totalAdults = 0;
        this.totalChilds = 0;
        this.totalInfants = 0;
        this.reportList.forEach((item, index) => {
            this.totalAdults += item.adults;
            this.totalChilds += item.childs;
            this.totalInfants += item.infants;
          }

        );}
        else{
          this.reportList=[];        }
      },
    );

    this.pageNoChanged = false;
    this.searchValueChanged = false;
  }

  // getReportTotal() {
  //   this.commonService.postData(environment.salesreportTotal, this.reportForm.value).subscribe(
  //     (res: any) => {
  //       //console.log('test', res);
  //       this.salesreportsTotal = res.data;
  //       // console.log(this.salesreportsTotal);
  //     },
  //   );
  // }

  pageChangeEvent(pageNo: number) {
    this.reportForm.patchValue({
      pageNo
    });
    this.pageNoChanged = true;
    this.getDatalist();
  }
  exportSearch(event) {

    if (event === undefined) { return false };
    console.log('Event value ', event);
    this.fileDownloadExcel(event);
  }

  fileDownloadExcel = (fileName) => {
    const obj = {
      agentId: this.reportForm.controls.agentId.value ?? 0,
      fromDate: this.reportForm.controls.fromDate.value,
      toDate: this.reportForm.controls.toDate.value,
      pnr: this.reportForm.controls.pnr.value,
    };
    this.commonService.fileDownloadPost(environment.agentwisesearchDetailsDataExport + `?type=${fileName}`,this.reportForm.value ).subscribe((event: any) => {
      // console.log(event);
      if (event !== undefined && event.type === HttpEventType.UploadProgress) {
        console.log('download in progress');
      } else if (event !== undefined && event.type === HttpEventType.Response) {
        // console.log(event.body.type)
        if (event.body.type === 'application/json') {
          this.notifyService.showWarning('We could not find any data to build Excel File', 'No Data Found!!');
        } else {
          this.downloadFile(event);
        }
      }
    });
  }

  private downloadFile = (data: HttpResponse<Blob>) => {
    const downloadedFile = new Blob([data.body], {type: data.body.type});
    const a = document.createElement('a');
    a.setAttribute('style', 'display:none;');
    document.body.appendChild(a);
    a.download = 'Sales Report ' + this.datePipe.transform(new Date(), 'yyyy-MM-dd hh:mm');

    a.href = URL.createObjectURL(downloadedFile);
    a.target = '_blank';
    a.click();
    document.body.removeChild(a);
  }

  SetDate(day) {
    this.reportForm.patchValue({
      fromDate: this.datePipe.transform(new Date().setDate(new Date().getDate() - Number(day)), 'yyyy-MM-dd'),
      toDate: this.datePipe.transform(new Date(), 'yyyy-MM-dd')
    });
    this.getDatalist();
    //this.getReportTotal();
  }

  getalldata() {
    this.getDatalist();
    //this.getReportTotal();
  }

  getAgentName() {
    return this.agentList.find(x => x.id === this.oldAgentId)?.name;
  }

  searchCollapse() {
    this.isCollapsed = !this.isCollapsed;
    this.onResize(null);
  }

  ngOnDestroy(): void {
    // localStorage.removeItem('searchValue');
  }

  GetFinalStatus(type) {
    switch (type) {
      case(2):
        return 'Booked';
      case(3):
        return 'Ticketed';
      case(1):
        return 'Searched';
      default:
        return 'Undetermined';
    }
  }
  setValueForBookingStatus(value){
    
    switch (value) {
      case(1):
      this.reportForm.patchValue({
        booked: 1,
        ticketed:0
      }); break
      case(2):
      this.reportForm.patchValue({
        booked: 0,
        ticketed:0
      }); break
      case(3):
      this.reportForm.patchValue({
        
        ticketed:1
      }); break
        case(4):
        this.reportForm.patchValue({
          booked: 1,
          ticketed:1
        }); break
      default:
        break
    }
  }
}
