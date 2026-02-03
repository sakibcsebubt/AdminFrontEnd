import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { Notice } from 'src/app/shared/models/Notice';
import { DatePipe } from '@angular/common';
@Component({
  selector: 'app-notice-view',
  templateUrl: './notice-view.component.html',
  styleUrls: ['./notice-view.component.scss']
})
export class NoticeViewComponent implements OnInit {
  notice: Notice = new Notice();
  public datePipe: DatePipe;
  constructor(private router: Router) { }

  ngOnInit(): void {
    if (localStorage.getItem("rowData") != "") {
      this.notice = JSON.parse(localStorage.getItem("rowData"));
    }
  }
  backToList() {
    this.router.navigate(['/apis/notice-list']);
  }
}
