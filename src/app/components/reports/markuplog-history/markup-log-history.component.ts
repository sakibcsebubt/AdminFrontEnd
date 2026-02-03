import {Component, OnInit} from '@angular/core';
import {FormBuilder} from '@angular/forms';
import {ActivatedRoute} from '@angular/router';
import {NgbCalendar, NgbModal} from '@ng-bootstrap/ng-bootstrap';
import {CommonService} from 'src/app/shared/service/common.service';
import {environment} from 'src/environments/environment';
import {ClientSettings} from '../../../../settings/clientSettings';

@Component({
  selector: 'app-markuplog-history',
  templateUrl: './markup-log-history.component.html',
  styleUrls: ['./markup-log-history.component.scss']
})
export class MarkupLogHistoryComponent implements OnInit {
  client: ClientSettings  = new ClientSettings();
  clientInfo :any;

  constructor(private calendar: NgbCalendar,
    private modalService: NgbModal,
    private formBuilder: FormBuilder,
    private route: ActivatedRoute,
    private commonService: CommonService,
  ) { }
    data = '';
    logHistory = [];
    public historyData;
  ngOnInit(): void {
    this.clientInfo = this.client.getClientInfo();
    this.historyData =JSON.parse(localStorage.getItem('defaultMarkupData'));
    console.log('defaultMarkupData', this.historyData)
    this.data = this.route.snapshot.params.id;
    this.getMarkupLogHistory(this.data)
  }

  getMarkupLogHistory(id){
    this.commonService.getData(environment.defaultMarkupStatusLogHistory+"/"+id).subscribe(
      (res: any) => {
        console.log(res)
        this.logHistory = res;
      });
  }
}
