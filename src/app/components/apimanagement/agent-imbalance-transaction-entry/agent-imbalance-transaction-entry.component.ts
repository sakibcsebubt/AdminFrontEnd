import {HttpClient, HttpResponse} from '@angular/common/http';
import {Component, HostListener, OnInit} from '@angular/core';
import {ActivatedRoute, Router} from '@angular/router';
import {CommonService} from 'src/app/shared/service/common.service';
import {NotificationService} from 'src/app/shared/service/notification.service';
import {environment} from 'src/environments/environment';
import {FormBuilder, FormGroup, Validators} from '@angular/forms';
import {NgbModal} from '@ng-bootstrap/ng-bootstrap';
import {DatePipe} from '@angular/common';
import {ClientSettings} from 'src/settings/clientSettings';
import {ConfirmationService} from 'src/app/shared/service/confirmation.service';
import {NgxSpinnerService} from 'ngx-spinner';

@Component({
  selector: 'app-agent-imbalance-transaction-entry',
  templateUrl: 'agent-imbalance-transaction-entry.component.html',
  styleUrls: ['agent-imbalance-transaction-entry.component.scss']
})
export class AgentImbalanceTransactionEntryComponent implements OnInit {

  public agentImbalanceTransList = [];
  transactionEntryForm: FormGroup;
  agentId = 0;
  id = 0;
  agentName = '';
  remaining = 0;
  clientInfo: any;
  client: ClientSettings = new ClientSettings();
  currentlyWorkingWith: any;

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

  constructor(private datePipe: DatePipe,
              private modalService: NgbModal,
              private route: ActivatedRoute,
              private http: HttpClient,
              private formBuilder: FormBuilder,
              private commonService: CommonService,
              private router: Router,
              private notifyService: NotificationService,
              private confirmationService: ConfirmationService,
              private spinner: NgxSpinnerService) {
    const obj = JSON.parse(localStorage.getItem('imbalanceTransEntry'));
    if (obj !== undefined) {
      console.log(obj);
      this.id = obj.id;
      this.agentName = obj.agentName;
      this.agentId = obj.agentId;
      this.remaining = obj.remaining;
    }
  }

  ngOnInit() {
    this.createForm();
    this.clientInfo = this.client.getClientInfo();
    this.GetAgentImbalance();
    this.onResize(null);
  }

  createForm() {
    this.transactionEntryForm = this.formBuilder.group({
      agentId: [this.agentId, Validators.required],
      imbalanceId: [this.id, Validators.required],
      amount: [1, Validators.required],
    });
  }

  GetAgentImbalance() {
    this.commonService.getData(environment.agentImbalanceTransHistory + `/${this.id}`).subscribe(
      (res: any) => {
        this.agentImbalanceTransList = res.data.history;
        this.remaining = res.data.balance.remainingAmount;
        this.currentlyWorkingWith = res.data.balance;
        console.log('pp', this.agentImbalanceTransList);
      },
      (error) => {
        console.log(error);
      }
    );
  }

  private downloadFile = (data: HttpResponse<Blob>) => {
    const downloadedFile = new Blob([data.body], {type: data.body.type});
    const a = document.createElement('a');
    a.setAttribute('style', 'display:none;');
    document.body.appendChild(a);
    a.href = URL.createObjectURL(downloadedFile);
    a.download = 'Agent balance List ' + this.datePipe.transform(new Date(), 'dd-MM-yyyy hh:mm');
    a.target = '_blank';
    a.click();
    document.body.removeChild(a);
  }

  onSubmit() {
    if (this.transactionEntryForm.valid) {
      this.commonService.postData(environment.addImbalanceTransaction, this.transactionEntryForm.value)
        .subscribe((res: any) => {
          if (res.isSuccess) {
            this.GetAgentImbalance();
            this.notifyService.showSuccess(res.message, 'Success');
          } else {
            this.notifyService.showError(res.message, 'Error');
          }
        }, (error) => {
          this.notifyService.showError('Something Went Wrong', 'Error');
        });
    } else {
      this.notifyService.showError('Please Check Before You Save', 'Invalid Data');
    }
  }
}
