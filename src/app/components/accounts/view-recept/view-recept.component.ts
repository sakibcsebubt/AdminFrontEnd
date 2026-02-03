import { DatePipe } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { FormBuilder } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { CommonService } from 'src/app/shared/service/common.service';
import { NotificationService } from 'src/app/shared/service/notification.service';
import { environment } from 'src/environments/environment';
import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';
import { NgxSpinnerService } from 'ngx-spinner';
import { ClientSettings } from 'src/settings/clientSettings';

@Component({
  selector: 'app-view-recept',
  templateUrl: './view-recept.component.html',
  styleUrls: ['./view-recept.component.scss']
})
export class ViewReceptComponent implements OnInit {
  client: ClientSettings  = new ClientSettings();
  clientInfo :any;
  public themeColor: string = '255, 0, 0';
  public logoDataURL: any ='';
  public lineImageDataURL : any ='';
  constructor(private ngxSpinner:NgxSpinnerService, private modalService: NgbModal,private activeRoute: ActivatedRoute, private datePipe: DatePipe, private formBuilder: FormBuilder, private router: Router, private route: ActivatedRoute, private commonSevice: CommonService, private notifyService: NotificationService) { }
  public receiptInfo = {name:'', mobileNo:'', email:'', address:'', statusDate:'', amount:0.00,bankChargeAdmin:0.00,topupAmountAdmin:0.00, purpose:'', agentName:'',agentCode:'', agentMobileNo:'', agentEmail:'', agentAddress:'',tnxNumber:'', fromOfPaymentType:''};

  ngOnInit(): void {
    this.getReceiptInfo();
    this.clientInfo = this.client.getClientInfo();
    this.themeColor=this.clientInfo.colorTheme;
  
    this.getLogoDataUrl();
    this.getLineImageDataUrl();
  }

  getReceiptInfo() {
    const agBalanceLogId: string = this.activeRoute.snapshot.params['id'];
    this.commonSevice.getData(environment.agentReceipt + `?agBalanceLogId=${agBalanceLogId}`).subscribe(
      (res: any) => {
        this.receiptInfo = res.receiptInfo;
        console.log(res)
      },
      error => {
        this.ngxSpinner.hide();
        // this.notifyService.showError("Data Not Found.", "Please Try again!");
      }
    );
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
      PDF.save('Receipt.pdf');
    });
  }
  getLogoDataUrl() {
    this.getBase64ImageFromUrl(this.clientInfo?.logoName)
    .then(result => this.logoDataURL = result)
    .catch(err => console.error(err));
  }

  getLineImageDataUrl() {
    this.getBase64ImageFromUrl("assets/images/first_trip/LINE011.png")
    .then(result => this.lineImageDataURL = result)
    .catch(err => console.error(err));
  }
  async getBase64ImageFromUrl(imgUrl) {
    var res = await fetch(imgUrl);
    var blob = await res.blob();

    return new Promise((resolve, reject) => {
      var reader  = new FileReader();
      reader.addEventListener("load", function () {
          resolve(reader.result);
      }, false);

      reader.onerror = () => {
        return reject(this);
      };
      reader.readAsDataURL(blob);
    })
  }

  print() {
    document.body.innerHTML = document.getElementById('ui-view').innerHTML;
    window.print();
    location.reload();
  }
}
