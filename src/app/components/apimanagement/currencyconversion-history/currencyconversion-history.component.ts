import { DatePipe } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { ToastrService } from 'ngx-toastr';
import { CurrencyConversion } from 'src/app/shared/models/CurrencyConversion';
import { CommonService } from 'src/app/shared/service/common.service';
import { NotificationService } from 'src/app/shared/service/notification.service';
import { environment } from 'src/environments/environment';
import { ClientSettings } from 'src/settings/clientSettings';

@Component({
  selector: 'app-currencyconversion-history',
  templateUrl: './currencyconversion-history.component.html',
  styleUrls: ['./currencyconversion-history.component.scss']
})
export class CurrencyconversionHistoryComponent implements OnInit {
  client: ClientSettings  = new ClientSettings();
  clientInfo :any;
  pageNo: number = 1;
  pageSize = 30;
  totalRecords : number;
  public currencyconversion_list = [];
  currencyconversion: CurrencyConversion = new CurrencyConversion();
  constructor(private datePipe: DatePipe,private http:HttpClient,private _commonService: CommonService,private router:Router,private toastr: ToastrService,private notifyService : NotificationService) {
  }

  public settings = {
    pager: {
      display: true,
      perPage: 5,
    },
    actions: false,
    columns: {
      currencyName: {
        title: 'Currency Name',
      },
      rate: {
        title: 'Rate'

      }
      ,
      createdByName: {
        title: 'Created By'

      }
      ,
      createdDate: {
        title: 'Created date',
        valuePrepareFunction: (date) => {
          var raw = new Date(date);
          var formatted = this.datePipe.transform(raw, 'dd-MMM-yyyy');
          return formatted;
        }
      }
    },
  };

  ngOnInit() {
    this.clientInfo = this.client.getClientInfo();
    if (localStorage.getItem("rowData") != "") {
      this.currencyconversion = JSON.parse(localStorage.getItem("rowData"));
      console.log(this.currencyconversion)
    }
    //this.settings.pager.perPage = 100;
    this.currencyconversionList();
  }
  currencyconversionList() {
    this._commonService.getData(environment.currencyconversionHistoryList+"/"+this.currencyconversion.currencyId+`?pageNumber=${this.pageNo}&pageSize=${this.pageSize}`).subscribe(
      (res: any) => {

        this.currencyconversion_list=res.data;
        this.totalRecords = res.totalRecords;
        console.log(this.currencyconversion_list)
      },
      (error) => {
        console.log(error)
      }
    );
  }

  backToList() {
    this.router.navigate(['/apis/currencyconversion-list']);
  }
  pageChangeEvent(pageNo: number) {
    this.pageNo = pageNo;
    this.pageSize = this.pageSize;
    this.currencyconversionList();
  }
}
