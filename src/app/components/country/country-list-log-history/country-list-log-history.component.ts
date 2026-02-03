import { Component, Input, OnInit } from '@angular/core';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
import { CommonService } from 'src/app/shared/service/common.service';
import { environment } from 'src/environments/environment';

@Component({
  selector: 'app-country-list-log-history',
  templateUrl: './country-list-log-history.component.html',
  styleUrls: ['./country-list-log-history.component.scss']
})
export class CountryListLogHistoryComponent implements OnInit {

  @Input() title: string;
  @Input() btnOkText: string;
  @Input() btnCancelText: string;
  @Input() data: any;
  LogHistory:any=[];
  constructor(private commonService: CommonService,
    private activeModal: NgbActiveModal,) { }

  ngOnInit(): void {
    this.getActionList(1,30,this.data.id);
  }
  getActionList(pageNo, pageSize, countryId)
  {
      console.log(pageNo, pageSize, countryId);
      this.commonService.getData(environment.getCountryLogHistory+`?pageNo=${pageNo}&pageSize=${pageSize}&countryId=${countryId}`).subscribe(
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
