import {Component, OnInit} from '@angular/core';
import {DatePipe} from '@angular/common';
import {FormBuilder} from '@angular/forms';
import {ActivatedRoute, Router} from '@angular/router';
import {NgbModal} from '@ng-bootstrap/ng-bootstrap';
import {CommonService} from 'src/app/shared/service/common.service';
import {NotificationService} from 'src/app/shared/service/notification.service';
import {environment} from 'src/environments/environment';
import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';
import {NgxSpinnerService} from 'ngx-spinner';
import {ClientSettings} from 'src/settings/clientSettings';

@Component({
  selector: 'app-invoice',
  templateUrl: './invoice.component.html',
  styleUrls: ['./invoice.component.scss']
})
export class InvoiceComponent implements OnInit {

  constructor(private ngSpinner: NgxSpinnerService,
              private modalService: NgbModal,
              private activeRoute: ActivatedRoute,
              private datePipe: DatePipe,
              private formBuilder: FormBuilder,
              private router: Router,
              private route: ActivatedRoute,
              private commonSevice: CommonService,
              private notifyService: NotificationService) {
  }

  public totalPrice = 0;
  public reportList = [];
  public passengerLists = [];
  public agent;
  ticketInfo: any;
  segmentInfo = [];
  fareBreakdown: any;
  clientInfo: any;
  penalty = [];
  client: ClientSettings = new ClientSettings();
  totalPaxCount = 0;
  totalAdditionalPrice = 0;
  totalPenalty = 0;
  TotalPrice = 0;
  individualMarkup = 0;
  extraService = [];
  extraServiceExists = false;
  totalExtraServiceCharge = 0;

  public config = {
    printMode: 'template',
    popupProperties: 'toolbar=yes,scrollbars=yes,resizable=yes,top=0,left=0,fullscreen=yes',
    pageTitle: '',
    stylesheets: [{rel: 'stylesheet', href: 'https://cdn.jsdelivr.net/npm/bootstrap@5.0.2/dist/css/bootstrap.min.css'}],
    styles: ['']
  };

  ngOnInit(): void {
    this.getInvoiceInfo();
    this.clientInfo = this.client.getClientInfo();
    console.log('client information :', this.clientInfo);
  }

  getInvoiceInfo() {
    const uniqueTransId: string = this.activeRoute.snapshot.params.id;
    this.commonSevice.getData(environment.invoiceReport + `?uniqueTransId=${uniqueTransId}`).subscribe(
      (res: any) => {
        console.log(res);
        this.agent = res.agentInfo;
        this.reportList = res.passengerInfo;
        this.ticketInfo = res.ticketInfo;
        this.segmentInfo = res.segments;
        this.fareBreakdown = res.fareBreakdown;
        this.penalty = res.penalty;
        this.extraService = res.extraServices;
        this.AnyValidBaggageExists();
        this.passengerInfos(res.ticketInfo.passengerIds, uniqueTransId);
        if (this.ticketInfo.agentId > 0) {
          this.agentInfos(this.ticketInfo.agentId);
        }
        this.totalPaxCount = 0;
        this.fareBreakdown.forEach((data) => {
          this.totalPaxCount += data.passengerCount;
        });

        this.totalAdditionalPrice = 0;
        this.totalPenalty = 0;
        this.TotalPrice = 0;

        this.individualMarkup = this.ticketInfo?.ticketType === 'Manual' ? (this.ticketInfo.markup / this.totalPaxCount) : 0;
        this.fareBreakdown.forEach((data) => {
          console.log('sdlfkslf', data)
          this.TotalPrice += (data?.passengerCount ?? 0) *
            (((data?.basePrice ?? 0) + (data?.tax ?? 0) + (data?.ait ?? 0) + (data?.discount ?? 0) + this.individualMarkup));
          this.totalAdditionalPrice += ((data?.reissueCharge ?? 0) * (data?.passengerCount ?? 0));
        });

        console.log('penalty', this.penalty);

        this.penalty.sort((a, b) => a.reissueNo.localeCompare(b.reissueNo));

        if (this.penalty && this.penalty.length > 0) {
          this.penalty.forEach(item => {
            this.totalAdditionalPrice += item.reissueCharge;
          });
          this.totalPenalty += this.penalty[0]?.panalty;
        }
      },
      error => {
        this.ngSpinner.hide();
      }
    );
  }

  agentInfos(agentId) {
    this.commonSevice.getData(environment.agentInfo + '/' + agentId).subscribe(
      (res: any) => {
        this.agent = res;
        console.log(this.agent);
      },
      error => {
        // this.notifyService.showError("Data Not Found.", "Please Try again!");
        this.ngSpinner.hide();
      }
    );
  }

  passengerInfos(ids, uniqueTransID) {
    this.commonSevice.getData(environment.passengerListByIds + '/' + ids + '/' + uniqueTransID).subscribe(
      (res: any) => {
        this.passengerLists = res.passengers;
        console.log(this.passengerLists);
      },
      error => {
        // this.notifyService.showError("Data Not Found.", "Please Try again!");
        this.ngSpinner.hide();
      }
    );
  }

  public openPDF(): void {
    const DATA: any = document.getElementById('ui-view');
    html2canvas(DATA).then((canvas) => {
      const fileWidth = 208;
      const fileHeight = (canvas.height * fileWidth) / canvas.width;
      const FILEURI = canvas.toDataURL('image/png');
      const PDF = new jsPDF('p', 'mm', 'a4');
      const position = 0;
      PDF.addImage(FILEURI, 'PNG', 0, position, fileWidth, fileHeight, '', 'FAST');
      PDF.save('Invoice.pdf');
    });
  }
  
  AnyValidBaggageExists() {
    this.extraServiceExists = false;
    this.totalExtraServiceCharge = 0;
    if (this.extraService !== undefined && this.extraService !== null) {
      this.extraService.forEach(item => {
        const target = this.reportList.find(x => x.paxId === item.fK_PaxId);
        if (target !== null && target !== undefined) {
          item.paxName = target.fullName;
          item.valid = true;
          this.totalExtraServiceCharge += item.price
          this.extraServiceExists = true;
        }
      })
    }
  }

  print() {
    document.body.innerHTML = document.getElementById('ui-view').innerHTML;
    window.print();
    location.reload();
  }
}
