import { DatePipe } from '@angular/common';
import { HttpEventType, HttpResponse } from '@angular/common/http';
import { Component, OnInit } from '@angular/core';
import { FormBuilder } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { CommonService } from 'src/app/shared/service/common.service';
import { NotificationService } from 'src/app/shared/service/notification.service';
import { environment } from 'src/environments/environment';

@Component({
  selector: 'app-agentsals-breakdown',
  templateUrl: './agentsals-breakdown.component.html',
  styleUrls: ['./agentsals-breakdown.component.scss']
})
export class AgentsalsBreakdownComponent implements OnInit {
  pageNo: number = 1;
  pageSize = 30;
  totalRecords : number;

  public totalBasePriceBuying = 0;
  public totalTaxBuying = 0;
  public totalPriceBuying = 0;
  public totalBasePriceSelling = 0;
  public totalsDiscount = 0;
  public totalpurchaseCommission = 0;
  public totalTaxSelling = 0;
  public totalPriceSelling = 0;
  public totalBasePricePurchase = 0;
  public totalTaxesPurchase = 0;
  public totalPricePurchase = 0;
  public totalProfit = 0;
  public totalAit = 0;

  public reportList = [];
  public paramData = null;
  public reportDetailsList = [];
  public grandTotal;
  exportTypeList = [];

  constructor(private route:ActivatedRoute,private modalService: NgbModal, private datePipe: DatePipe, private formBuilder: FormBuilder, private router: Router, private commonSevice: CommonService, private notifyService: NotificationService) { }

  loadRowClick(data){
    this.reportList.forEach((item)=>{
      if(data.uniqueTransID!==item.uniqueTransID){
        item.isExpand=false;
      }
    });
    if(data.isExpand==false){
      this.commonSevice.getData(environment.salesreportPaxwise+"/"+data.uniqueTransID).subscribe(
        (res: any) => {
          this.reportDetailsList = res.data;
          console.log(res.data)
        },
      );
    }
    return  data.isExpand = !data.isExpand;
  }

  ngOnInit(): void {
     this.paramData = this.route.snapshot.paramMap.get('data');
     console.log('params :', this.paramData);
    this.getSealsBreakdown(this.pageNo, this.pageSize);
    this.exportTypeList = this.commonSevice.GetExportType();
  }

  customEvent(e, flag, data) {
    switch (flag) {
      case 1:
        {
          window.open('/reports/agentinfo/'+data.bookingId, '_blank');
        }
        break;
        case 3:
          {
            window.open('/reports/ticketdetails/' + data.uniqueTransID+'/Confirmed', '_blank');
          }
          break;
    }
  }

  getSealsBreakdown(pageNo, pageSize) {
    console.log('agggggggggggggggggggggg aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa')
        let splitData = this.paramData.split(',');
    let model = {
      AgentId : splitData[0],
      FromDate : splitData[1],
      ToDate : splitData[2],
      SalsFor: splitData[3],
    }
    this.commonSevice.postData(environment.salesreportList + `?pageNumber=${pageNo}&pageSize=${pageSize}`, model).subscribe(
      (res: any) => {
        console.log('data list : ',res);
        this.reportList = res.data;
        this.grandTotal=res.grandTotal;
        this.totalRecords = res.totalRecords;
        console.log(this.reportList);
        this.totalRecords = res.totalRecords;
        this.totalBasePriceBuying = 0;
        this.totalsDiscount = 0;
        this.totalpurchaseCommission = 0;
        this.totalTaxBuying = 0;
        this.totalPriceBuying = 0;
        this.totalBasePriceSelling = 0;
        this.totalTaxSelling = 0;
        this.totalPriceSelling = 0;
        this.totalProfit = 0;
        this.reportList.forEach((item, index) => {
          this.totalBasePriceBuying += item.basePriceBuying;
          this.totalsDiscount += item.discount;
          this.totalpurchaseCommission += item.purchaseCommision;
          this.totalTaxBuying += item.taxesBuying;
          this.totalPriceBuying += item.priceBuying;
          this.totalBasePriceSelling += item.basePriceSelling;
          this.totalTaxSelling += item.taxesSelling;
          this.totalPriceSelling += item.priceSelling;
          this.totalProfit += item.profit;
          this.totalBasePricePurchase += item.basePurchasePrice;
          this.totalTaxesPurchase += item.taxesPurchase;
          this.totalPricePurchase += item.pricePurchase;
          this.totalAit += item.ait;
        });
      },
    );
  }

  pageChangeEvent(pageNo: number) {
    this.pageNo = pageNo;
    this.getSealsBreakdown(this.pageNo, this.pageSize);
  }

  backToList() {
    this.router.navigate(['/reports/channelagents/'+ this.paramData.split(',')[1]+","+this.paramData.split(',')[2]+","+this.paramData.split(',')[3]]);
  }

  fileDownloadExcel = (fileName) => {
    this.commonSevice.fileDownload(environment.excelExportSalesreportList + `?type=${fileName}&fromDate=${this.paramData.split(',')[1]}&toDate=${this.paramData.split(',')[2]}&agentId=${this.paramData.split(',')[0]}&Channel=${this.paramData.split(',')[3]}`).subscribe((event:any) => {
      console.log(event)
      if (event!=undefined &&  event.type === HttpEventType.UploadProgress) {
        console.log("download in progress");
      }
      else if (event!=undefined && event.type === HttpEventType.Response) {
        this.downloadFile(event);
      }
    });
  }
  exportSearch(event) {
    if (event === undefined) { return false };
    console.log('Event value ', event);
    this.fileDownloadExcel(event);
  }

  private downloadFile = (data: HttpResponse<Blob>) => {
    const downloadedFile = new Blob([data.body], { type: data.body.type });
    const a = document.createElement('a');
    a.setAttribute('style', 'display:none;');
    document.body.appendChild(a);
    a.href = URL.createObjectURL(downloadedFile);
    a.download='Agent Sales breakdown '+this.datePipe.transform(new Date(), 'dd-MM-yyyy hh:mm');
    a.target = '_blank';
    a.click();
    document.body.removeChild(a);
  }
}
