import {DatePipe} from '@angular/common';
import {Component, OnInit} from '@angular/core';
import {FormBuilder} from '@angular/forms';
import {ActivatedRoute, Router} from '@angular/router';
import {NgbCalendar, NgbModal} from '@ng-bootstrap/ng-bootstrap';
import {CommonService} from 'src/app/shared/service/common.service';
import {environment} from 'src/environments/environment';
import {ClientSettings} from '../../../../settings/clientSettings';

@Component({
  selector: 'app-cashback-history',
  templateUrl: './cashback-history.component.html',
  styleUrls: ['./cashback-history.component.scss']
})

export class CashbackHistoryComponent implements OnInit {

  client: ClientSettings = new ClientSettings();
  clientInfo: any;

  constructor(private calendar: NgbCalendar,
              private modalService: NgbModal,
              private datePipe: DatePipe,
              private formBuilder: FormBuilder,
              private router: Router,
              private route: ActivatedRoute,
              private commonService: CommonService,
  ) {
  }

  data = '';
  logHistory = [];
  public historyData;

  ngOnInit(): void {
    this.historyData = JSON.parse(localStorage.getItem('CBhistoryData'));
    this.clientInfo = this.client.getClientInfo();
    console.log('dynamicMarkupData', this.historyData)
    this.data = this.route.snapshot.params.id;
    this.getHistory(this.data)
  }

  getHistory(id) {
    this.commonService.getData(environment.Cashbackhistory + "/" + id).subscribe(
      (res: any) => {
        console.log(res)
        this.logHistory = res;
      });
  }

}
