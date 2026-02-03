import { Component, Input, OnInit } from '@angular/core';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
import { CommonService } from 'src/app/shared/service/common.service';
import { environment } from 'src/environments/environment';

@Component({
  selector: 'app-city-list-log-history',
  templateUrl: './city-list-log-history.component.html',
  styleUrls: ['./city-list-log-history.component.scss']
})
export class CityListLogHistoryComponent implements OnInit {
  @Input() title: string;
  @Input() btnOkText: string;
  @Input() btnCancelText: string;
  @Input() data: any;
  LogHistory:any=[];
  constructor(private commonService: CommonService,
    private activeModal: NgbActiveModal,) { }

  ngOnInit(): void {
    this.getLogHistory(1,30,this.data.id);
  }
  getLogHistory(pageNo, pageSize, cityId)
  {
      console.log(pageNo, pageSize, cityId);
      this.commonService.getData(environment.getCityLogHistory+`?pageNo=${pageNo}&pageSize=${pageSize}&cityId=${cityId}`).subscribe(
        (res: any) => {
          this.LogHistory= res;
        },
        error => {
        }
      );
  }
  
  public decline() {
    this.activeModal.close(false);
  }
}
