import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import * as moment from 'moment';
import { CommonService } from 'src/app/shared/service/common.service';
import { NotificationService } from 'src/app/shared/service/notification.service';
import { environment } from 'src/environments/environment';
import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';
import { NgxSpinnerService } from 'ngx-spinner';

@Component({
  selector: 'app-voucher',
  templateUrl: './voucher.component.html',
  styleUrls: ['./voucher.component.scss']
})
export class VoucherComponent implements OnInit {

  public moment=moment;
  public reportList=[];
  public passengerList=[];
  public agent;
  ticketInfo: any;
  segmentInfo =[];
  fareBreakdown: any;
  status: string = 'Confirmed';
  constructor(private ngSpinner:NgxSpinnerService, private router: Router, private route: ActivatedRoute, private commonSevice: CommonService, private notifyService: NotificationService) { }

  ngOnInit(): void {
    this.search();
  }
  search() {
    let uniqueTransID=this.route.snapshot.paramMap.get('id');
    this.commonSevice.getData(environment.airTicketingDetails+"/"+uniqueTransID+"/"+this.status).subscribe(
      (res: any) => {
        this.reportList = res.passengerInfo;
        this.ticketInfo = res.ticketInfo;
        this.segmentInfo = res.segments;
        this.fareBreakdown = res.fareBreakdown;
        console.log('Report passengerInfo list :', this.reportList);
        console.log('Report ticketInfo----- :', this.ticketInfo);
        console.log('Report segments list :', this.segmentInfo);
        this.passengerInfos(res.ticketInfo.passengerIds,uniqueTransID);
        if(this.ticketInfo.agentId > 0){
          this.agentInfo(this.ticketInfo.agentId);
        }
      },
      error => {
        // this.notifyService.showError("Data Not Found.", "Please Try again!");
        this.ngSpinner.hide();
      }
    );
  }
  agentInfo(agentId){
    this.commonSevice.getData(environment.agentInfo+"/"+agentId).subscribe(
      (res: any) => {
        this.agent = res;
        console.log(this.agent)
      },
      error => {
        // this.notifyService.showError("Data Not Found.", "Please Try again!");
        this.ngSpinner.hide();
      }
    );
  }
  passengerInfos(ids,uniqueTransID) {
    this.commonSevice.getData(environment.passengerListByIds+"/"+ids+"/"+uniqueTransID).subscribe(
      (res: any) => {
        this.passengerList = res.passengers;
        console.log(this.passengerList)
      },
      error => {
        // this.notifyService.showError("Data Not Found.", "Please Try again!");
        this.ngSpinner.hide();
      }
    );
  }
  backToList() {
    this.router.navigate(['/reports/airbooking']);
  }
  calcDifferential(from, to) {
    console.log(from)
    console.log(to)
    const fromTime = this.moment(from)
    const toTime = this.moment(to)
    const ms = toTime.diff(fromTime)
    const d = this.moment.duration(ms)
    console.log(d)
    return d
  }

  sendMailVouchar(){

  }
  public config = {
    printMode: 'template',
    popupProperties: 'toolbar=yes,scrollbars=yes,resizable=yes,top=0,left=0,fullscreen=yes',
    pageTitle: '',
    // templateString: '<header>I\'m part of the template header</header>{{printBody}}<footer>I\'m part of the template footer</footer>',
    stylesheets: [{ rel: 'stylesheet', href: 'https://cdn.jsdelivr.net/npm/bootstrap@5.0.2/dist/css/bootstrap.min.css' }],
    styles: ['']
  };

  public openPDF(): void {
    let DATA: any = document.getElementById('ui-view');
    html2canvas(DATA).then((canvas) => {
      let fileWidth = 208;
      let fileHeight = (canvas.height * fileWidth) / canvas.width;
      const FILEURI = canvas.toDataURL('image/png');
      let PDF = new jsPDF('p', 'mm', 'a4');
      let position = 0;
      PDF.addImage(FILEURI, 'PNG', 0, position, fileWidth, fileHeight,'','FAST');
      PDF.save('Voucher details.pdf');
    });
  }

  print() {
    document.body.innerHTML = document.getElementById('ui-view').innerHTML;
    window.print();
    location.reload();
  }
}
