
import { Component, Input, OnInit } from "@angular/core";
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
import { CommonService } from "src/app/shared/service/common.service";
import { NotificationService } from 'src/app/shared/service/notification.service';
import { environment } from 'src/environments/environment';

@Component({
    selector: 'app-category-log',
    templateUrl: 'category-log.component.html',
    styleUrls: ['category-log.component.scss'],
})

export class CategoryLogComponent implements OnInit {

  @Input() data;

  logHistory: any[] = [];
  pageSize = 10;
  pageNo = 1;
  totalRecords = 0;
  showingFor = '';
  categoryId: number;
  
  constructor(private activeModal: NgbActiveModal,
    public commonService: CommonService,
    public notifyService: NotificationService) {}

  ngOnInit(): void {

    console.log('Data:', this.data);
    this.showingFor = this.data.categoryName;
    this.getList();
  }

  getList(pageNo = 1) {
    if(this.data){ 
      const obj = {
            categoryId: this.data.id,
            pageSize: this.pageSize,
            currentPageNumber: pageNo,
          }
      
        this.commonService.postData(environment.getCategoryLogHistoryById, obj)
        .subscribe((res: any) => {
            if (res.isSuccess === true) {
            this.logHistory = res.data.data;
            this.totalRecords = res.data.totalRecords;
            this.pageNo = res.data.currentPageNumber;
            this.pageSize = res.data.pageSize;
            this.categoryId = res.data.categoryId
            } else {
            this.notifyService.showError('Something Went Wrong', 'Fail');
            }
        }, () => {
            this.notifyService.showError('Something Went Wrong', 'Error');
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