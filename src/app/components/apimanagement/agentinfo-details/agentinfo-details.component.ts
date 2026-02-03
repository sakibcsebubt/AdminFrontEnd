import { DatePipe } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { FormBuilder } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { CommonService } from 'src/app/shared/service/common.service';
import { NotificationService } from 'src/app/shared/service/notification.service';
import { environment } from 'src/environments/environment';

@Component({
  selector: 'app-agentinfo-details',
  templateUrl: './agentinfo-details.component.html',
  styleUrls: ['./agentinfo-details.component.scss']
})
export class AgentinfoDetailsComponent implements OnInit {
  pageNo: number = 1;
  pageSize = 30;
  totalRecords: number;
  public paramData = null;
  public agentId = 0;
  public fromDate = "";
  public toDate = "";
  public flag = '';
  public currentAgent;
  public searchInfo = [];
  public loginInfo = [];
  public bookingInfo = [];
  public ticketInfo = [];
  public salesInfo = [];
  public topupInfo = [];
  public cancelInfo = [];
  public refundInfo = [];
  public reportDetailsList = [];
  constructor(private route: ActivatedRoute, private modalService: NgbModal, private datePipe: DatePipe, private formBuilder: FormBuilder, private router: Router, private commonSevice: CommonService, private notifyService: NotificationService) { }

  ngOnInit(): void {
    this.paramData = this.route.snapshot.paramMap.get('data');
    let splitData = this.paramData.split(',');
    this.agentId = splitData[0],
      this.fromDate = splitData[1],
      this.toDate = splitData[2],
      this.flag = splitData[3],
      this.getAgentById(this.agentId);
    this.getDetailsInformation();
  }

  loadRowClick(data) {
    this.reportDetailsList.forEach((item, index) => {
      if (data.uniqueTransID !== item.uniqueTransID) {
        item.isExpand = false;
      }
    });
    if (data.isExpand == false) {
      this.commonSevice.getData(environment.salesreportPaxwise + "/" + data.uniqueTransID).subscribe(
        (res: any) => {
          this.reportDetailsList = res.data;
          console.log(res.data)
        },
      );
    }
    return data.isExpand = !data.isExpand;
  }
  getDetailsInformation() {
    this.commonSevice.getData(environment.agentHistoryDetails + `?type=${this.flag}&agentId=${this.agentId}&fromDate=${this.fromDate}&toDate=${this.toDate}&pageNo=${this.pageNo}&pageSize=${this.pageSize}`).subscribe(
      (res: any) => {
        this.totalRecords = res.totalRecords
        if (this.flag == "SearchLog") {
          this.searchInfo = res.data;
          console.log('search log :', this.searchInfo)
        }
        else if (this.flag == "Login") {
          this.loginInfo = res.data;
          console.log('Login log :', this.loginInfo)
        }
        else if (this.flag == "Booking") {
          this.bookingInfo = res.data;
          console.log('bookingInfo log :', this.bookingInfo)
        }
        else if (this.flag == "Ticket") {
          this.ticketInfo = res.data;
          console.log('ticketInfo log :', this.ticketInfo)
        }
        else if (this.flag == "Sales") {
          this.salesInfo = res.data;
          console.log('salesInfo log :', this.salesInfo)
        }
        else if (this.flag == "Topup") {
          this.topupInfo = res.data;
          console.log('topupInfo log :', this.topupInfo)
        }
        else if (this.flag == "CancelledTicket") {
          this.cancelInfo = res.data;
          console.log('cancelInfo log :', this.cancelInfo)
        }
        else if (this.flag == "RefundedTicket") {
          this.refundInfo = res.data;
          console.log('refundInfo log :', this.refundInfo)
        }


      },
      (error) => {
        console.log(error)
      });
  }
  getInvoiceDetails(data) {
    window.open('/reports/invoice/' + data.uniqueTransID, '_blank');
  }
  getAgentById(id) {

    this.commonSevice.getData(environment.agentInfo + "/" + id).subscribe(
      (res: any) => {
        this.currentAgent = res;
        console.log(this.currentAgent)
      },
      (error) => {
        console.log(error)
      }
    );
  }
  pageChangeEvent(pageNo: number) {
    this.pageNo = pageNo;
    this.getDetailsInformation();
  }
  backToList() {
    this.router.navigate(['/apis/agentinfo-history/Approved/' + this.agentId + "," + this.fromDate + "," + this.toDate]);
  }
  customEvent(e, flag, data) {
    switch (flag) {
      case 1:
        {
          window.open('/reports/agentinfo/' + data.bookingId, '_blank');
        }
        break;
      case 3:
        {
          window.open('/reports/ticketdetails/' + data.uniqueTransID + '/Confirmed', '_blank');
        }
        break;
    }
  }
}
