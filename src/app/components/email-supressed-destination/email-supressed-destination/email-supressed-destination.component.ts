import { Component,HostListener, OnInit } from '@angular/core';
import {environment} from 'src/environments/environment';
import {FormBuilder, FormGroup} from '@angular/forms';
import {NgbModal} from '@ng-bootstrap/ng-bootstrap';
import {CommonService} from 'src/app/shared/service/common.service';
import { NotificationService } from 'src/app/shared/service/notification.service';

@Component({
  selector: 'app-email-supressed-destination',
  templateUrl: './email-supressed-destination.component.html',
  styleUrls: ['./email-supressed-destination.component.scss']
})
export class EmailSupressedDestinationComponent implements OnInit {
  public searchForm: FormGroup;
  clientInfo: any;
  pageSizeList = [];
  isCollapsed = false;
  emailList = [];
  pageSize = 30;
  pageNo = 1;
  totalRecords = 0;
  changePassId = null;

  @HostListener('window:resize', ['$event'])
  onResize(event: any) {
    setTimeout(() => {
      const style = window.getComputedStyle(document.getElementById('main-page-body'));
      const searchElement = document.getElementById('search');
      const targetDiv = document.getElementById('auto-height');
      if (targetDiv) {
        targetDiv.style.height = searchElement ? `calc(100vh - ${style.marginTop} - ${searchElement.clientHeight}px - 80px)` :
          `calc(100vh - ${style.marginTop} - 80px`;
      }
    }, .5);
  }

  constructor(
    private modalService: NgbModal,
              private formBuilder: FormBuilder,
              private commonService: CommonService,
              private notifyService : NotificationService
  ) {
    this.createForm();
   }

  ngOnInit(): void {
    this.GetEmailList();
  }

  createForm() {
    this.searchForm = this.formBuilder.group({
      value: [null],
      pageSize: [30],
      pageNo: [1],
    });
  }
  clearForm() {
    this.searchForm.reset();
    this.searchForm.controls.pageSize.setValue(30);
    this.searchForm.controls.pageNo.setValue(1);
  }
  search() {
    this.searchForm.controls.pageNo.setValue(1);
    this.GetEmailList();
  }
  pageChangeEvent(pageNo: number) {
    this.searchForm.patchValue({
      pageNo
    });
    this.GetEmailList();
  }
  searchCollapse() {
    this.isCollapsed = !this.isCollapsed;
    this.onResize(null);
  }
  GetEmailList() {
    this.commonService.getData(environment.getListSuppressedDestinations + `?email=${this.searchForm.controls.value.value}`).subscribe(
      (res: any) => {
        console.log("list",res)
       
          if(res.isSuccess){
        this.emailList = res.data.suppressedDestinationSummaries;
        console.log("list email", this.emailList)
        // debugger
        this.pageNo = res.data.currentPageNumber;
        this.pageSize = res.data.pageSize;
        this.totalRecords = res.data.totalRecords;}
      });
  }
  DeleteEmail (Email) {
    this.commonService.getData(environment.deleteFromSuppressedDestinations + `?email=${Email}`).subscribe(
      (res: any) => {      
       
        if(res.isSuccess){
        this.emailList = res.data.suppressedDestinationSummaries;      
        this.pageNo = res.data.currentPageNumber;
        this.pageSize = res.data.pageSize;
        this.totalRecords = res.data.totalRecords;}
        else{
          this.notifyService.showWarning("Email not deleted..","Fail!");
        }
      });
  }
  DeleteUserEmail (data) {
  
    this.commonService.getData(environment.deleteUserMailFromSuppressedDestinations+ `?email=${data}`).subscribe(
      (res: any) => {      
       
        if(res.isSuccess){
          this.GetEmailList();
          this.notifyService.showSuccess("Email is deleted..","Fail!");}
        else{
          this.notifyService.showWarning(res.message,"Fail!");
          this.GetEmailList();
        }
      });
  }


}
