
import { Component, Input, OnInit } from "@angular/core";
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
import { CommonService } from "src/app/shared/service/common.service";
import { NotificationService } from 'src/app/shared/service/notification.service';
import { environment } from 'src/environments/environment';

@Component({
  selector: 'app-apicommisionmatrix-log',
  templateUrl: './apicommisionmatrix-log.component.html',
  styleUrls: ['./apicommisionmatrix-log.component.scss']
})

export class ApicommisionmatrixLogComponent implements OnInit  {

  @Input() data;

  logHistory: any[] = [];
  pageSize = 10;
  pageNo = 1;
  totalRecords = 0;
  showingFor = '';
  apiId: number;
  
  constructor(private activeModal: NgbActiveModal,
    public commonService: CommonService,
    public notifyService: NotificationService) {}

  ngOnInit(): void {

    console.log('Data:', this.data);
    this.showingFor = this.data.apiName;
    this.apiId = this.data.id;
    console.log('apiID:', this.apiId);
    this.getList();
  }

  getList(pageNo = 1) {
    if(this.data){ 
      const obj = {
            apiId: this.apiId,
            pageSize: this.pageSize,
            currentPageNumber: pageNo,
          }
      
        this.commonService.postData(environment.getCommisionMatrixLogHistory, obj)
        .subscribe((res: any) => {
            if (res.isSuccess == true) {
            this.logHistory = res.data.data;
            this.totalRecords = res.data.totalRecords;
            this.pageNo = res.data.currentPageNumber;
            this.pageSize = res.data.pageSize;
            this.apiId = res.data.apiId
            } else {
            this.notifyService.showError('1Something Went Wrong', 'Fail');
            }
        }, () => {
            this.notifyService.showError('2Something Went Wrong', 'Error');
        });
      }
  }

  public close() {
    this.activeModal.close(false);
  }

  pageChangeEvent(pageNo: number) {
    this.getList(pageNo);
  }
}
