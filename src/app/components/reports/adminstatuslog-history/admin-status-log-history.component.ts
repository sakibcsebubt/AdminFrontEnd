import {Component, OnInit} from '@angular/core';
import {FormBuilder} from '@angular/forms';
import {ActivatedRoute} from '@angular/router';
import {NgbCalendar, NgbModal} from '@ng-bootstrap/ng-bootstrap';
import {CommonService} from 'src/app/shared/service/common.service';
import {environment} from 'src/environments/environment';

@Component({
  selector: 'app-adminstatuslog-history',
  templateUrl: './admin-status-log-history.component.html',
  styleUrls: ['./admin-status-log-history.component.scss']
})
export class AdminStatusLogHistoryComponent implements OnInit {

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
    this.historyData =JSON.parse(localStorage.getItem('historyData'));
    this.data = this.route.snapshot.params.data;
    this.getAdminStatusLogHistory(this.data)
  }

  getAdminStatusLogHistory(id){
    this.commonService.getData(environment.adminStatusLogHistory+"/"+id).subscribe(
      (res: any) => {
        console.log(res)
        this.logHistory = res;
        console.log(this.logHistory)
      });
  }
}
