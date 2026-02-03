import {DatePipe} from '@angular/common';
import {HttpEventType, HttpResponse} from '@angular/common/http';
import {Component, HostListener, OnDestroy, OnInit, ViewChild} from '@angular/core';
import {FormBuilder, FormGroup} from '@angular/forms';
import {ActivatedRoute, Router} from '@angular/router';
import {NgbModal} from '@ng-bootstrap/ng-bootstrap';
import {NgSelectComponent} from '@ng-select/ng-select';
import {CommonService} from 'src/app/shared/service/common.service';
import {NotificationService} from 'src/app/shared/service/notification.service';
import {environment} from 'src/environments/environment';
import {ClientSettings} from 'src/settings/clientSettings';
import {Subscription} from "rxjs";
import { DataValidationService } from 'src/app/shared/service/data-validation.service';


@Component({
  selector: 'app-sales-b2b',
  templateUrl: './sales-b2b.component.html',
  styleUrls: ['./sales-b2b.component.scss']
})
export class SalesB2bComponent implements OnInit, OnDestroy {
  paramsSubscription: Subscription;

  @HostListener('document:keydown.enter')
  onDocumentKeydownEnter() {
    this.getReports(this.isPageLoading);
  }

  @ViewChild("pageSizeSelect") pageSizeSelect: NgSelectComponent
  client: ClientSettings = new ClientSettings();
  clientInfo: any;

  public reportForm: FormGroup;
  public userList = [];
  public agentList = [];
  public airportList = [];
  public airlineList = [];
  public reportList = [];
  public statusList = [];
  public dateTypeList=[{id:0, name :'Booking Date'},
                       {id:1, name :'Ticket Issue Date'}
                      ];
  public bookingTypeList=[{id:'Online', name :'Online'},
                      {id:'Ticket Invoice', name :'Ticket Invoice'},
                      {id:'Manual', name :'Manual'},
                      {id:'Import', name :'Import'}
                     ];
  public bookingId = '';
  public supplierPNR = '';
  public zoneList = []; 
                                            
  public status = '';
  public reportDetailsList = [];
  public fromDate = '';
  public toDate = '';
  public totalBaseFare: number = 0;
  public totalTax1: number = 0;
  public totalAIT: number = 0;
  public totalNetFAre: number = 0;
  public totalGrossFare: number = 0;
  public totalSupAirlineTktCom: number = 0;
  public totalAirlineCom: number = 0;
  public totalSupPayblePrice: number = 0;
  public totalUserTktComm: number = 0;
  public totalUserComm: number = 0;
  public totalMarkup: number = 0;
  public totalServiceCharge: number = 0;
  public totalDiscount: number = 0;
  public totalRabate: number = 0;
  public totalB2BPrice: number = 0;
  currentdate = new Date();
  oldFromDate = '';
  oldToDate = '';
  oldAgentId = null;
  pageSizeList = [];
  pageNo: number = 1;
  pageSize = 30;
  totalRecords: number;
  isPageLoading: boolean = true;
  isCollapsed: boolean = false;
  searchValueChanged = false;
  pageNoChanged = false;

  constructor(private modalService: NgbModal, private dateValidation: DataValidationService, private datePipe: DatePipe, private formBuilder: FormBuilder, private router: Router, private route: ActivatedRoute, private commonSevice: CommonService, private notifyService: NotificationService) {
    this.createForm();
    this.clientInfo = this.client.getClientInfo();
    this.paramsSubscription = this.route.params.subscribe((event:any) => {
      this.status = this.route.snapshot.params['data'];
      this.reportForm.reset();
      let currentdate = new Date();
      let previousdate = new Date();
      this.fromDate = this.datePipe.transform(previousdate.setDate(previousdate.getDate() - 6), 'yyyy-MM-dd')
      this.toDate = this.datePipe.transform(currentdate, 'yyyy-MM-dd');
      this.reportForm.controls.fromDate.setValue(this.fromDate);
      this.reportForm.controls.toDate.setValue(this.toDate);
      this.reportForm.controls.status.setValue(this.status);
      this.reportForm.controls.dateType.setValue(0);
      this.getReports(this.isPageLoading);
    })
  }

  createForm() {
    this.reportForm = this.formBuilder.group({
      agentId: [null],
      dateType:[0],
      bookingType: [null],
      status: [""],
      fromDate: [''],
      toDate: [''],
      uniqueTransID: [""],
      pnr: [""],
      zoneId: [null],
      airlineCode: [""],
      isPageLoading: [true],
      pageSize: [30],
      pageNo: [1],
    })
  }

  ngOnInit(): void {
    this.reportForm.controls.dateType.setValue(0);
    // this.reportForm.patchValue({
    //   dateType:0
    // });
    this.SetDate(0);
    this.pageSizeList = this.commonSevice.GetItemPerPage();
    console.log('Page sixq', this.pageSizeList)
    this.getReports(this.isPageLoading);
    this.reportForm.valueChanges.subscribe(() => {
      this.searchValueChanged = true;
    });
    this.onResize(null);
    let currentdate = new Date();
    let previousdate = new Date();
    // this.fromDate = this.datePipe.transform(previousdate.setDate(previousdate.getDate() - 1), 'yyyy-MM-dd')
    // this.toDate = this.datePipe.transform(currentdate, 'yyyy-MM-dd');
    // this.reportForm.controls.fromDate.setValue(this.fromDate);
    // this.reportForm.controls.toDate.setValue(this.toDate);
    this.statusList = [
      {id: "", name: "All"},
      {id: "Hold", name: "Hold"},
      {id: "Pending", name: "Pending"},
      {id: "Booked", name: "Booked"},
      {id: "Failed", name: "Failed"},
      {id: "Cancelled", name: "Cancelled"},
      {id: "Issued", name: "Issued"},
      {id: "Ordered", name: "Ticket Ordered"}
    ];

  //  this.reportForm.controls.dateType.setValue(0);
    this.getAgentList();
    this.search(this.isPageLoading);
    this.getZoneList();
    this.getAirlineList();
  }
  getZoneList() {
    this.commonSevice.getData(environment.zoneDropdownList).subscribe(
      (res: any) => {
        this.zoneList = res;
        this.zoneList.push({ id: -1, name: 'No Zone' });
      }
    );
  }
  getAirlineList() {
    this.commonSevice.getData(environment.airlineListDropdown).subscribe(
      (res: any) => {
        this.airlineList = res;
      });
  }

  getUserList() {
    this.commonSevice.getData(environment.userList).subscribe(
      (res: any) => {
        this.userList = res;
        console.log('User list ', this.userList)
      },
      error => {
        // this.notifyService.showError("Data Not Found.", "Please Try again!");
      }
    );
  }

  getAgentList() {
    console.log(this.status);
    if(this.status==='API')
    {
      this.commonSevice.getData(environment.CustomagentinfoDrpodownList_SalseReportAPI).subscribe(
        (res: any) => {
          this.agentList = res;
        },
        error => {
          // this.notifyService.showError("Data Not Found.", "Please Try again!");
        }
      );
    }
    else{
      this.commonSevice.getData(environment.agentinfoDrpodownList).subscribe(
        (res: any) => {
          this.agentList = res;
        },
        error => {
          // this.notifyService.showError("Data Not Found.", "Please Try again!");
        }
      );
    }
  }

  clearForm() {
    // this.reportList = [];
    //this.reportForm.reset();
    this.reportForm.controls.agentId.setValue(null);
    this.reportForm.controls.fromDate.setValue(null);
    this.reportForm.controls.toDate.setValue(null);
    this.reportForm.controls.dateType.setValue(null);
    this.reportForm.controls.bookingType.setValue(null);
    //this.reportForm.controls.destinationAirportId.setValue(0);
    //this.reportForm.controls.carrierId.setValue(0);
    this.reportForm.controls.uniqueTransID.setValue(null);
    this.reportForm.controls.pnr.setValue(null);
    this.reportForm.controls.zoneId.setValue(null);
    this.reportForm.controls.airlineCode.setValue(null);
  }

  testPageSize: number = 0;

  search(val) {
    this.reportForm.controls.isPageLoading.setValue(val);
    this.getReports(this.isPageLoading);
  }
  
  getReports(isPageLoading) {
    const fromDate = this.reportForm.get('fromDate').value
    const toDate =  this.reportForm.get('toDate').value
    const agentId = this.reportForm.get('agentId').value

    const dateDiff = this.dateValidation.DateDifference(fromDate, toDate)

    if(agentId == null && !dateDiff){
      this.dateValidation.InvalidDateError();
      return false;
    }

    const pageNoToSend = this.searchValueChanged && !this.pageNoChanged ? 1 : this.reportForm.get('pageNo').value ?? 1;
    const pageSizeToSend = this.searchValueChanged ? this.reportForm.get('pageSize').value ?? 30 : this.pageSize;
    this.reportForm.patchValue({
      pageNo: pageNoToSend,
      pageSize: pageSizeToSend
    });
    this.oldFromDate = fromDate;
    this.oldToDate = toDate;
    this.oldAgentId = agentId;


    console.log(this.reportForm.value);
    this.commonSevice.postData(environment.salesreportListb2b + `?isPageLoading=${isPageLoading}&pageNumber=${pageNoToSend}&pageSize=${pageSizeToSend}`, this.reportForm.value).subscribe(
      (res: any) => {
        console.log('Result:', res);
        this.reportList = res.data;
        this.totalRecords = res.totalRecords;
        this.pageSize = res.pageSize;
        this.pageNo = res.currentPageNumber;

        this.totalBaseFare = 0;
        this.totalTax1 = 0;
        this.totalAIT = 0;
        this.totalNetFAre = 0;
        this.totalGrossFare = 0;
        this.totalSupAirlineTktCom = 0;
        this.totalAirlineCom = 0;
        this.totalSupPayblePrice = 0;
        this.totalUserTktComm = 0;
        this.totalUserComm = 0;
        this.totalMarkup = 0;
        this.totalServiceCharge = 0;
        this.totalDiscount = 0;
        this.totalRabate = 0;
        this.totalB2BPrice = 0;
        this.reportList.forEach(item => {
          this.totalBaseFare += item.baseFareBDT;
          this.totalTax1 += item.taX1;
          this.totalAIT += item.ait;
          this.totalNetFAre += item.netFare;
          this.totalGrossFare += item.grossFare;
          this.totalSupAirlineTktCom += item.supAirlinetktCom;
          this.totalAirlineCom += item.suplierCommissionBDT;
          this.totalSupPayblePrice += item.totalSupPayablePrice;
          this.totalUserTktComm += item.b2BTicketCom;
          this.totalUserComm += item.b2BComBDT;
          this.totalMarkup += item.markup;
          this.totalServiceCharge += item.serviceCharge;
          this.totalDiscount += item.discountBDT;
          this.totalRabate += item.rebateBDT;
          this.totalB2BPrice += item.totalB2BPrice;
        })
        // console.log('Sales report b2b :', res)
        //console.log('Sales report b2b :', res)
        console.log('Sales report b2b-activity :', res)
      },
      error => {
        // this.notifyService.showError("Data Not Found.", "Please Try again!");
      }
    );
    this.pageNoChanged = false;
    this.searchValueChanged = false;
  }

  loadRowClick(data) {
    this.reportList.forEach((item, index) => {
      if (data.uniqueTransID !== item.uniqueTransID) {
        item.isExpand = false;
      }
    });
    if (data.isExpand == false) {
      this.commonSevice.getData(environment.salesreportPaxwise + "/" + data.invNo).subscribe(
        (res: any) => {
          console.log('res.data: ', res.data);

          this.reportDetailsList = res.data;
        },
      );
    }
    return data.isExpand = !data.isExpand;
  }


  pageChangeEvent(pageNo: number) {
    this.reportForm.patchValue({
      pageNo
    });
    this.pageNoChanged = true;
    this.getReports(this.isPageLoading);
  }

  fileDownloadExcel = () => {
    var obj = {
      agentId: this.reportForm.controls.agentId.value ?? 0,
      fromDate: this.reportForm.controls.fromDate.value,
      toDate: this.reportForm.controls.toDate.value,
      dateType: this.reportForm.controls.dateType.value,
      bookingType: this.reportForm.controls.bookingType.value,
      zoneId:this.reportForm.controls.zoneId.value??0,
      airlineCode: this.reportForm.controls.airlineCode.value ?? "",
      uniqueTransID: this.reportForm.controls.uniqueTransID.value ?? "",
      pnr: this.reportForm.controls.pnr.value ?? "",
      
    }
    this.commonSevice.fileDownload(environment.excelExportSalesreportListb2b + `?agentId=${obj.agentId}&dateType=${obj.dateType}&fromDate=${obj.fromDate}&toDate=${obj.toDate}&status=${this.status}&bookingType=${obj.bookingType}&zoneId=${obj.zoneId}&airlineCode=${obj.airlineCode}&uniqueTransID=${obj.uniqueTransID}&pnr=${obj.pnr}`).subscribe((event:any) => {
      console.log(event)
      if (event != undefined && event.type === HttpEventType.UploadProgress) {
        console.log("download in progress");
      } else if (event != undefined && event.type === HttpEventType.Response) {
        if (event.body.type !== 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet') {
          this.notifyService.showWarning('We could not find any data to build Excel File', 'No Data Found!!')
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
    a.download = 'Air Sales Report ' + this.status + this.datePipe.transform(this.currentdate, 'yyyy-MM-dd hh:mm');
    a.href = URL.createObjectURL(downloadedFile);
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
        targetDiv.style.maxHeight = searchElement ? `calc(100vh - ${style.marginTop} - ${searchElement.clientHeight}px - 120px)` :
          `calc(100vh - ${style.marginTop} - 80px`;
      }
    }, .5);
  }

  searchCollapse() {
    this.isCollapsed = !this.isCollapsed;
    this.onResize(null);
  }

  getAgentName() {
    return this.agentList.find(x => x.id === this.oldAgentId)?.name;
  }

  SetDate(day) {
    this.reportForm.patchValue({
      fromDate: this.datePipe.transform(new Date().setDate(new Date().getDate() - Number(day)), 'yyyy-MM-dd'),
      toDate: this.datePipe.transform(new Date(), 'yyyy-MM-dd')
    });
    this.getReports(this.isPageLoading);
  }

  ngOnDestroy() {
    this.paramsSubscription.unsubscribe();
  }
}
