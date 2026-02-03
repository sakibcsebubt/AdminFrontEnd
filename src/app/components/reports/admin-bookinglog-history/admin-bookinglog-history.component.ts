import {DatePipe} from '@angular/common';
import {Component, OnInit} from '@angular/core';
import {FormBuilder} from '@angular/forms';
import {ActivatedRoute, Router} from '@angular/router';
import {NgbCalendar, NgbModal} from '@ng-bootstrap/ng-bootstrap';
import {CommonService} from 'src/app/shared/service/common.service';
import {environment} from 'src/environments/environment';

@Component({
  selector: 'app-admin-bookinglog-history',
  templateUrl: './admin-bookinglog-history.component.html',
  styleUrls: ['./admin-bookinglog-history.component.scss']
})
export class AdminBookinglogHistoryComponent implements OnInit {

  constructor(private calendar: NgbCalendar,
              private modalService: NgbModal,
              private datePipe: DatePipe,
              private formBuilder: FormBuilder,
              private router: Router,
              private route: ActivatedRoute,
              private commonSevice: CommonService,
  ) {
  }

  data = '';
  logHistory = [];
  public historyData;

  ngOnInit(): void {
    this.historyData = JSON.parse(localStorage.getItem('historyData'));
    this.data = this.route.snapshot.params.data;
    this.getAdminStatusLogHistory(this.data)
  }

  getAdminStatusLogHistory(id) {
    this.commonSevice.getData(environment.adminBookingStatusLogHistory + "/" + id).subscribe(
      (res: any) => {
        console.log(res)
        this.logHistory = res;
        console.log(this.logHistory)

      },
      (error) => {
        console.log(error)
      }
    );
  }

}
