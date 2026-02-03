import {HttpClient} from '@angular/common/http';
import {Component, OnInit} from '@angular/core';
import {FormBuilder} from '@angular/forms';
import {ActivatedRoute} from '@angular/router';
import {NgbModal} from '@ng-bootstrap/ng-bootstrap';
import {CommonService} from 'src/app/shared/service/common.service';
import {ConfirmationService} from 'src/app/shared/service/confirmation.service';
import {environment} from 'src/environments/environment';
import {ClientSettings} from 'src/settings/clientSettings';

@Component({
  selector: 'app-agentinfo-details',
  templateUrl: './agentinfo-details.component.html',
  styleUrls: ['./agentinfo-details.component.scss']
})

export class AgentinfoDetailsComponent implements OnInit {
  public closeResult: string;
  pageNo: number = 1;
  pageSize = 30;
  totalRecords: number;
  isPageLoading: boolean = false;
  isCollapsed: boolean = true;
  public baseApiURL = "";
  public agentId = 0;
  public currentItem;
  public staticURL = "wwwroot/Uploads/Ticket/";
  public localURL = "";
  agentInfo: any;
  clientInfo: any;
  client: ClientSettings = new ClientSettings();

  constructor(
    private route: ActivatedRoute,
    private confirmationService: ConfirmationService,
    private formBuilder: FormBuilder,
    private modalService: NgbModal,
    private http: HttpClient,
    private _commonService: CommonService,
  ) {
    this.localURL = environment.baseUrl + this.staticURL;
    this.baseApiURL = environment.baseApiURL;
      this.agentId = this.route.snapshot.params['data'];
  }

  ngOnInit() {
    this.getAgentById()
    this.clientInfo = this.client.getClientInfo();
  }

  getAgentById() {
    this._commonService.getData(environment.agentInfo + "/" + this.agentId).subscribe(
      (res: any) => {
        this.agentInfo = res;
        console.log('agent info', res);
      },
      (error) => {
        console.log(error)
      }
    );
  }
}
