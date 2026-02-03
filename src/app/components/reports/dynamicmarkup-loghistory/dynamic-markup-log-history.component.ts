import {Component, OnInit} from '@angular/core';
import {ActivatedRoute} from '@angular/router';
import {CommonService} from 'src/app/shared/service/common.service';
import {environment} from 'src/environments/environment';
import {ClientSettings} from '../../../../settings/clientSettings';

@Component({
  selector: 'app-dynamicmarkup-loghistory',
  templateUrl: './dynamic-markup-log-history.component.html',
  styleUrls: ['./dynamic-markup-log-history.component.scss']
})

export class DynamicMarkupLogHistoryComponent implements OnInit {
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
    this.historyData = JSON.parse(localStorage.getItem('dynamicMarkupData'));
    this.clientInfo = this.client.getClientInfo();
    this.data = this.route.snapshot.params.id;
    this.getMarkupLogHistory(this.data)
  }

  getMarkupLogHistory(id) {
    this.commonService.getData(environment.dynamicMarkupStatusLogHistory + "/" + id).subscribe(
      (res: any) => {
        this.logHistory = res;
      });
  }

}
