import { DatePipe } from '@angular/common';
import { Component, HostListener, OnInit } from '@angular/core';
import { FormBuilder, FormGroup } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { CommonService } from 'src/app/shared/service/common.service';
import { NotificationService } from 'src/app/shared/service/notification.service';
import { environment } from 'src/environments/environment';
import { AutocompleteLibModule } from 'angular-ng-autocomplete';
import { DataValidationService } from 'src/app/shared/service/data-validation.service';

@Component({
  selector: 'app-sales-all',
  templateUrl: './sales-all.component.html',
  styleUrls: ['./sales-all.component.scss']
})
export class SalesAllComponent implements OnInit {
  @HostListener('document:keydown.enter')
  onDocumentKeydownEnter() {
    this.search();
  }
  public reportForm: FormGroup;
  public reportList = [];
  zoneList = [];
  public totalPriceBuying = 0;
  public totalBasePriceSelling = 0;
  public totalPriceSelling = 0;
  public totalProfit = 0;
  pageNo: number = 1;
  pageSize = 30;
  totalRecords: number;
  isCollapsed: boolean = false;
  public fromDate = '';
  public toDate = '';
  public data = [];
  public channel = '';
  public TPtotalSellingPrice = 0;
  public TPtotalBuingPrice = 0;
  public TPtotalProfitLoss = 0;
  public isDetailsView = false;
  public hideAutoComplete = false;
  public isDetailsViewButtonText = true

  constructor(private modalService: NgbModal, private dateValidation: DataValidationService, private datePipe: DatePipe, private formBuilder: FormBuilder, private router: Router, private route: ActivatedRoute, private commonSevice: CommonService, private notifyService: NotificationService) {
    this.createForm();
  }
  createForm() {
    this.reportForm = this.formBuilder.group({
      fromDate: [null],
      toDate: [null],
      channel: ['ALL'],
      zoneId: [null]
    })
  }
  ngOnInit(): void {
    let currentdate = new Date();
    let previousdate = new Date();
    this.fromDate = this.datePipe.transform(previousdate.setDate(previousdate.getDate() - 0), 'yyyy-MM-dd')
    this.toDate = this.datePipe.transform(currentdate, 'yyyy-MM-dd');
    this.reportForm.controls.fromDate.setValue(this.fromDate);
    this.reportForm.controls.toDate.setValue(this.toDate);
    this.getAllSalesReports(this.pageNo, this.pageSize);
    this.getZoneList();
  }
  search() {
    this.getAllSalesReports(this.pageNo, this.pageSize);
  }

  getAllSalesReports(pageNo, pageSize) {
    const fromDate = this.reportForm.get('fromDate').value
    const toDate =  this.reportForm.get('toDate').value
    const zoneId =  this.reportForm.get('zoneId').value

    const dateDiff = this.dateValidation.DateDifference(fromDate, toDate)

    if(!zoneId && !dateDiff){
      this.dateValidation.InvalidDateError();
      return false;
    }
    this.commonSevice.postData(environment.salesreportAll + `?pageNumber=${pageNo}&pageSize=${pageSize}`, this.reportForm.value).subscribe(
      (res: any) => {
        this.reportList = res;
        this.totalRecords = res.totalRecords;
        console.log("report list :", this.reportList);
        this.TPtotalSellingPrice = this.reportList[0].totalSellingPrice + this.reportList[1].totalSellingPrice;
        this.TPtotalBuingPrice = this.reportList[0].totalBuyingPrice + this.reportList[1].totalBuyingPrice;
        this.TPtotalProfitLoss = this.reportList[0].profit + this.reportList[1].profit;
      },
    );
  }
  getChannelDetails(data) {
    var fdate = this.reportForm.controls.fromDate.value;
    var tdate = this.reportForm.controls.toDate.value;
    var channel = data;
    this.router.navigate(['/reports/channelagents/' + fdate + "," + tdate + "," + channel]);
  }
  selectEvent(data) {
    this.router.navigate(['/reports/salsbreakdown/' + data.id + "," + this.reportForm.controls.fromDate.value + "," + this.reportForm.controls.toDate.value + "," + this.channel + "," + data.name]);
  }
  SetDate(day) {
    this.reportForm.patchValue({
      fromDate: this.datePipe.transform(new Date().setDate(new Date().getDate() - Number(day)), 'yyyy-MM-dd'),
      toDate: this.datePipe.transform(new Date(), 'yyyy-MM-dd')
    });
    this.getAllSalesReports(this.pageNo, this.pageSize);
  }
  onChangeSearch(val: string) {
    // fetch remote data from here
    // And reassign the 'data' which is binded to 'data' property.
  }

  onFocused(e) {
    // do something when input is focused
  }
  searchCollapse() {
    this.isCollapsed = !this.isCollapsed;
    //this.onResize(null);
  }
  onOptionsSelected(data) {
    if (data == "B2B") {
      this.channel = data;
      this.commonSevice.getData(environment.agentinfoDrpodownList).subscribe(
        (res: any) => {
          this.data = res;
          this.hideAutoComplete = true;
        },
      );
    }

    else if (data == "B2C") {
      this.channel = data;
      this.commonSevice.getData(environment.b2cUserDropdown).subscribe(
        (res: any) => {
          this.data = res;
          this.hideAutoComplete = true;
        },
      );
    }
    else {
      this.data = [];
      this.hideAutoComplete = false;
    }
  }
  detailsView() {
    this.isDetailsView = !this.isDetailsView;
    this.isDetailsViewButtonText = !this.isDetailsViewButtonText;
  }

  pageChangeEvent(pageNo: number) {
    this.pageNo = pageNo;
    this.pageSize = this.pageSize
  }
  clearForm() {
    //this.reportList = [];
    this.reportForm.reset();
    this.hideAutoComplete = false;
  }

  getZoneList() {
    this.commonSevice.getData(environment.zoneDropdownList).subscribe(
      (res: any) => {
        this.zoneList = res;
        this.zoneList.push({ id: -1, name: 'No Zone' });
      }
    );
  }

  public channelType = [
    { id: 'ALL', name: "ALL" },
    { id: 'B2B', name: "B2B" },
    { id: 'B2C', name: "B2C" },
    // { id: 'API', name:"API"},
  ]

  keyword = 'name';

}


