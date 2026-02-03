import { DatePipe } from '@angular/common';
import { Component, HostListener, OnInit } from '@angular/core';
import { FormBuilder, FormGroup } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { NgbActiveModal,NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { CommonService } from 'src/app/shared/service/common.service';
import { NotificationService } from 'src/app/shared/service/notification.service';
import { environment } from 'src/environments/environment';
import { DataValidationService } from 'src/app/shared/service/data-validation.service';
import{AgentBalanceMismatchLogComponent} from "./agent-balance-mismatch-log/agent-balance-mismatch-log.component"

@Component({
  selector: 'app-agent-wise-balance-mismatch',
  templateUrl: './agent-wise-balance-mismatch.component.html',
  styleUrls: ['./agent-wise-balance-mismatch.component.scss']
})
export class AgentWiseBalanceMismatchComponent implements OnInit {

  @HostListener('document:keydown.enter')
  public reportForm: FormGroup;
  public reportList = [];
  public debitAmount = 0;
  public creditAmount = 0;
  agentList=[];

  pageSizeList = [];
  isCollapsed = false;
  pageNo = 1;
  pageSize = 30;
  totalRecords: number;
  searchValueChanged = false;
  pageNoChanged = false;
  currentDate = this.datePipe.transform(new Date(), 'yyyy-MM-dd');
  closingAmount = 0;
  oldFromDate = '';
  oldToDate = '';
  public adminLedgerSummaryTotal;

  @HostListener('window:resize', ['$event'])

  onResize() {
    setTimeout(() => {
      const style = window.getComputedStyle(document.getElementById('main-page-body'));
      const searchElement = document.getElementById('search');
      const targetDiv = document.getElementById('auto-height');
      if (targetDiv) {
        targetDiv.style.maxHeight = searchElement ? `calc(100vh - ${style.marginTop} - ${searchElement.clientHeight}px - 80px)` :
          `calc(100vh - ${style.marginTop} - 80px`;
      }
    }, .5);
  }

  constructor(
              private datePipe: DatePipe,
              private formBuilder: FormBuilder,
              private commonService: CommonService,
             // private activeModal: NgbActiveModal,
              private modalService: NgbModal) {
    this.createForm();
  }

  ngOnInit(): void {
    this.pageSizeList = this.commonService.GetItemPerPage();
    this.reportForm.valueChanges.subscribe(() => {
      this.searchValueChanged = true;
    });
    this.getAgentList();
    this.onResize();
    this.getReports();
    this.SetDate(0);
  }

  createForm() {
    this.reportForm = this.formBuilder.group({
      agentId:null,
      fromDate: [this.currentDate],
      toDate: [this.currentDate],
      pageSize: [30],
      pageNo: null,
    });
  }
  getAgentList() {
    this.commonService.getData(environment.agentinfoDrpodownList).subscribe(
      (res: any) => {
        this.agentList = res;
        console.log(this.agentList);
      },
    );
  }
  clearForm() {
    this.reportForm.reset();
    this.reportForm.controls.pageSize.setValue(30);
  }
  searchCollapse() {
    this.isCollapsed = !this.isCollapsed;
    this.onResize();
  }

  SetDate(day) {
    this.reportForm.patchValue({
      fromDate: this.datePipe.transform(new Date().setDate(new Date().getDate() - Number(day)), 'yyyy-MM-dd'),
      toDate: this.datePipe.transform(new Date(), 'yyyy-MM-dd')
    });
    this.getReports();
  }
  getReports() {
    const pageNoToSend = this.searchValueChanged && !this.pageNoChanged ? 1 : this.reportForm.get('pageNo').value ?? 1;
    const pageSizeToSend = this.searchValueChanged ? this.reportForm.get('pageSize').value ?? 30 : this.pageSize;
    this.reportForm.patchValue({
      pageNo: pageNoToSend
    });
    this.commonService.postData(environment.agentWiseLadgerBalance + `?pageNumber=${pageNoToSend}&pageSize=${pageSizeToSend}`,
      this.reportForm.value).subscribe(
      (res: any) => {
           console.log('tomai ami chini na',res)
        this.reportList = res.item3.data;
        this.adminLedgerSummaryTotal = res.item3.grandTotal;
        this.totalRecords = res.item3.totalRecords;
        this.pageSize = res.item3.pageSize;
        this.pageNo = res.item3.currentPageNumber;

        this.debitAmount = 0;
        this.creditAmount = 0;
        if (this.reportList) {
          this.reportList.forEach((item, index) => {
            this.debitAmount += Number(item.debitAmount);
            this.creditAmount += Number(item.creditAmount);
          });
        }
      },
    );
    this.pageNoChanged = false;
    this.searchValueChanged = false;
  }

  pageChangeEvent(pageNo: number) {
    this.reportForm.patchValue({
      pageNo
    });
    console.log("page no",pageNo)
   this.pageNo=pageNo;
    this.pageNoChanged = true;
    this.getReports();
  }
  viewMismatch(data) {
    const modalRef = this.modalService.open(AgentBalanceMismatchLogComponent, {
        size: 'xl',
        backdrop: 'static',
        scrollable: true
    });
    modalRef.componentInstance.agentId = data.agentId;
   
    // modalRef.result.then((result) => {
    //     if (result === true) {
    //         this.activeModal.close(true);
    //     }
    // });
}

}
