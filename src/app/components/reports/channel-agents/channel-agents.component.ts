
import { Component, OnInit } from '@angular/core';
import { HttpClient, HttpEventType, HttpResponse } from '@angular/common/http';
import { Router, ActivatedRoute } from '@angular/router';
import { ToastrService } from 'ngx-toastr';
import { CommonService } from 'src/app/shared/service/common.service';
import { ConfirmationService } from 'src/app/shared/service/confirmation.service';
import { NotificationService } from 'src/app/shared/service/notification.service';
import { environment } from 'src/environments/environment';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { DatePipe } from '@angular/common';
import { FormBuilder } from '@angular/forms';

@Component({
  selector: 'app-channel-agents',
  templateUrl: './channel-agents.component.html',
  styleUrls: ['./channel-agents.component.scss']
})
export class ChannelAgentsComponent implements OnInit {

  constructor(private route:ActivatedRoute,private modalService: NgbModal, private datePipe: DatePipe, private formBuilder: FormBuilder, private router: Router, private commonSevice: CommonService, private notifyService: NotificationService) { }
  pageNo: number = 1;
  pageSize = 30;
  totalRecords : number;
  public reportList = [];
  public grandTotal;
  public dateRange ;
  public grandTotalSellingPrice = 0;
  public grandTotalBuingPrice = 0;
  public grandTotalProfitLoss = 0;
  exportTypeList = [];
  ngOnInit(): void {
    this.getChannelAgents(this.pageNo, this.pageSize);
    let range = this.route.snapshot.paramMap.get('data');
    this.dateRange = range.split(',');
    this.exportTypeList = this.commonSevice.GetExportType();
  }

  getChannelAgents(pageNo,pageSize) {
    let data = this.route.snapshot.paramMap.get('data');
    console.log("data from route :",data.split(','))
    let splitData = data.split(',');   // 0- index from date, 1- index to date and 2- index channel
    let model = {
      FromDate : splitData[0],
      ToDate : splitData[1],
      SalsFor: splitData[2],
    }
    this.commonSevice.postData(environment.agentsbyChannel+`?pageNumber=${pageNo}&pageSize=${pageSize}`, model).subscribe(
      (res: any) => {
        this.reportList = res.data;
        this.grandTotal = res.grandTotal;
        console.log("channel agent data :",res);
        this.totalRecords=res.totalRecords;
        this.reportList.forEach(element => {
          this.grandTotalSellingPrice += element.totalSellingPrice;
          this.grandTotalBuingPrice += element.totalBuyingPrice;
          this.grandTotalProfitLoss += element.profit;
        });
      },
    );
  }

  getChannelAgentDetails(data){
    this.router.navigate(['/reports/salsbreakdown/' + data.id +","+this.dateRange[0]+","+this.dateRange[1]+","+this.dateRange[2]+","+ data.salsFor]);
  }

  pageChangeEvent(pageNo: number) {
    this.pageNo = pageNo;
    this.getChannelAgents(this.pageNo, this.pageSize);
  }
  backToList() {
    this.router.navigate(['/reports/salesreportall']);
  }

  fileDownloadExcel = (fileName) => {
    var obj = {
      fromDate: this.dateRange[0],
      toDate: this.dateRange[1],
      Channel: this.dateRange[2]
    }
    console.log(obj)
    this.commonSevice.fileDownload(environment.salesChannelExcelExport + `?type=${fileName}&fromDate=${obj.fromDate}&toDate=${obj.toDate}&Channel=${obj.Channel}`).subscribe((event:any) => {
      console.log(event)
      if (event!=undefined &&  event.type === HttpEventType.UploadProgress) {
        console.log("download in progress");
      }
      else if (event!=undefined && event.type === HttpEventType.Response) {
        if(event.body.type === 'application/json'){
          this.notifyService.showWarning('We could not find any data to build Excel File','No Data Found!!')
        }
        else{ this.downloadFile(event);}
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
    a.download='Sales Summary '+this.dateRange[2]+this.datePipe.transform(new Date(), 'yyyy-MM-dd hh:mm');
    a.href = URL.createObjectURL(downloadedFile);
    a.target = '_blank';
    a.click();
    document.body.removeChild(a);
  }

}
