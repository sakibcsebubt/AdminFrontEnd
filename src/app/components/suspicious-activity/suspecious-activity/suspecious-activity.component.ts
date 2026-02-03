import { DatePipe } from '@angular/common';
import { Component, HostListener, OnInit } from '@angular/core';
import { FormBuilder, FormGroup } from '@angular/forms';
import { CommonService } from 'src/app/shared/service/common.service';
import { environment } from 'src/environments/environment';

@Component({
  selector: 'app-suspecious-activity',
  templateUrl: './suspecious-activity.component.html',
  styleUrls: ['./suspecious-activity.component.scss']
})
export class SuspeciousActivityComponent implements OnInit {
  userType = '';
  userId = '';
  itemList = [];
  isCollapsed = false;
  public reportForm: FormGroup;
  suspicioutAcitivityList = [];
  pageSizeList = [];
  searchValueChanged = false;
  pageNoChanged = false;
  currentpageNo: number = 1;
  pageSize = 30;
  totalRecords: number;

  constructor(private commonService: CommonService, private datePipe: DatePipe,
    private formBuilder: FormBuilder) {
    this.createform();
  }

  ngOnInit(): void {
    this.pageSizeList = this.commonService.GetItemPerPage();
    this.reportForm.valueChanges.subscribe(() => {
      this.searchValueChanged = true;
    });
    this.getSuspiciousList();
    this.onResize();
  }

  createform() {
    this.reportForm = this.formBuilder.group({
      userId: [null],
      userType: [null],
      fromDate: [null],
      toDate: [null],
      pageSize: [30],
      pageNo: [1]
    });
  }
  getSuspiciousList() {
    const pageNumber = this.searchValueChanged && !this.pageNoChanged ? 1 : this.reportForm.get('pageNo').value ?? 1;
    const pageSize = this.searchValueChanged ? this.reportForm.get('pageSize').value ?? 30 : this.pageSize;
    const userId = this.reportForm.get('userId').value;
    const fromDate=this.reportForm.get('fromDate').value;
    const toDate=this.reportForm.get('toDate').value;

    let url = environment.getSuspiciousActivityList + `?pageNo=${pageNumber}&pageSize=${pageSize}`;
   
    if (userId)
      url += `&userId=${userId}`;

    if (fromDate)
      url += `&fromDate=${fromDate}`;

    if (toDate)
      url += `&toDate=${toDate}`;

    this.commonService.getData(url).subscribe(
      (res: any) => {  
        this.suspicioutAcitivityList = res.data; 

        this.totalRecords = res.totalRecords;
        this.pageSize = res.pageSize;
        this.currentpageNo = res.currentPageNumber;
        
        this.pageNoChanged = false;
        this.searchValueChanged = false;
      });
  }

  pageChangeEvent(pageNo) {
    this.reportForm.patchValue({
      pageNo
    });
    this.pageNoChanged = true;
    this.getSuspiciousList();
  }
  clearForm() {
    this.reportForm.reset();
    this.reportForm.patchValue({
      userId: null,
      fromDate: null,
      toDate: null,
      pageSize: 30,
      pageNo: 1
    });
    this.itemList=[];
  }

  setDateFunction(day) {
    this.reportForm.patchValue({
      fromDate: this.datePipe.transform(new Date().setDate(new Date().getDate() - Number(day)), 'yyyy-MM-dd'),
      toDate: this.datePipe.transform(new Date(), 'yyyy-MM-dd')
    });
    this.currentpageNo = 1;
    this.getSuspiciousList();
  }

  UserTypeSelect(usertype) { 
    if (usertype == "agent") {
      this.commonService.getData(environment.agentinfoDrpodownList).subscribe(
        (res: any) => {
          this.itemList = [];
          this.itemList = res;
          if (this.itemList.length > 0) {
            this.reportForm.patchValue({
              userId: this.itemList[0]?.id
            });
          }
          console.log(this.itemList)
        });
    }
    else if(usertype=="admin") {
      this.commonService.getData(environment.AdminInfoDropdownList).subscribe(
        (res: any) => {
          this.itemList = [];
          this.itemList = res
            .filter(x => x.name != 'B2B'
              && x.name != 'B2C'
              && x.name != 'B2C APP'
              && x.name != 'B2B APP')
          if (this.itemList.length > 0) {
            this.reportForm.patchValue({
              userId: this.itemList[0]?.id
            });
          }
        });
    }
    else {
      this.itemList=[];
      this.reportForm.patchValue({
        userId: null  
      });

    }
  } 
  searchCollapse() {
    this.isCollapsed = !this.isCollapsed;
    this.onResize();
  }

  @HostListener('window:resize', ['$event'])
  onResize() {
    setTimeout(() => {
      const style = window.getComputedStyle(document.getElementById('main-page-body'));
      const searchElement = document.getElementById('search');
      const targetDiv = document.getElementById('auto-height');
      if (targetDiv) {
        targetDiv.style.maxHeight = searchElement ? `calc(100vh - ${style.marginTop} - ${searchElement.clientHeight}px - 80px)` :
          `calc(100vh - ${style.marginTop} - 320px`;
      }
    }, .5);
  } 
}
