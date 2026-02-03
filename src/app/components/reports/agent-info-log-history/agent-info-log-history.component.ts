import {Component, OnInit} from '@angular/core';
import {ActivatedRoute} from '@angular/router';
import {CommonService} from 'src/app/shared/service/common.service';
import {environment} from 'src/environments/environment';
import {ClientSettings} from '../../../../settings/clientSettings';

@Component({
  selector: 'app-agent-info-log-history',
  templateUrl: './agent-info-log-history.component.html',
  styleUrls: ['./agent-info-log-history.component.scss']
})

export class AgentInfoLogHistoryComponent implements OnInit {
  client: ClientSettings = new ClientSettings();
  clientInfo: any;

  constructor(
    private route: ActivatedRoute,
    private commonService: CommonService,
  ) {
  }

  data = '';
  logHistory = [];
  public historyData;

  ngOnInit(): void {
    this.historyData = JSON.parse(localStorage.getItem('AgentInfoLogData'));
    this.clientInfo = this.client.getClientInfo();
    this.data = this.route.snapshot.params.id;
    this.getMarkupLogHistory(this.data)
  }

  getMarkupLogHistory(id) {
    this.commonService.getData(environment.agentInfoStatusLogHistory + "/" + id).subscribe(
      (res: any) => {
        console.log(res)
        this.logHistory = res;
      });
  }
}
