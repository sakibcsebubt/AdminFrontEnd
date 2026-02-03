import { DatePipe } from '@angular/common';
import { Component, HostListener, OnInit } from '@angular/core';
import { FormBuilder, FormGroup } from '@angular/forms';
import { Router } from '@angular/router';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { CommonService } from 'src/app/shared/service/common.service';
import { NotificationService } from 'src/app/shared/service/notification.service';
import { environment } from 'src/environments/environment';
import { TicketRefundComponent } from '../../modals/ticket-refund/ticket-refund.component';
import { DataValidationService } from 'src/app/shared/service/data-validation.service';


@Component({
  selector: 'app-ticket-refundrequested',
  templateUrl: './ticket-refundrequested.component.html',
  styleUrls: ['./ticket-refundrequested.component.scss']
})
export class TicketRefundrequestedComponent implements OnInit {

  public reportForm: FormGroup;
  public userList = [];
  public agentList = [];
  public airportList = [];
  public airlineList = [];
  public reportList = [];
  public statusList = [];
  pageNo = 1;
  pageSize = 30;
  totalRecords: number;
  isPageLoading = false;
  isCollapsed = false;
  public agent: any;
  public toDate = '';
  pageSizeList = [];
  searchValueChanged = false;
  pageNoChanged = false;
  public actionPermission_list = [];

  constructor(private modalService: NgbModal,
    private datePipe: DatePipe,
    private formBuilder: FormBuilder,
    private dateValidation: DataValidationService,
    private router: Router,
    public commonService: CommonService,
    private notifyService: NotificationService) {
    this.createForm();
  }

  createForm() {
    this.reportForm = this.formBuilder.group({
      agentId: [null],
      refundStatus: ['Requested'],
      fromDate: [''],
      toDate: [''],
      pnr: [''],
      uniqueTransId: [''],
      pageSize: [30],
      pageNo: [1]
    });
  }

  customValidationFunction(formGroup) {
    const serviceCharge = formGroup.controls.serviceCharge.value ?? 0;
    const cancellationCharge = formGroup.controls.cancellationCharge.value ?? 0;
    const tktPrice = formGroup.controls.ticketingPrice.value ?? 0;

    console.log(serviceCharge, cancellationCharge, tktPrice);
    return (serviceCharge + cancellationCharge) > tktPrice ? { maxChargeExceed: true } : null;
  }


  ngOnInit(): void {
    this.getMenuPermissionList();
    this.setDate(0);
    this.pageSizeList = this.commonService.GetItemPerPage();
    const currentdate = new Date();
    this.reportForm.valueChanges.subscribe(() => {
      this.searchValueChanged = true;
    });
    this.toDate = this.datePipe.transform(currentdate, 'yyyy-MM-dd');
    this.reportForm.controls.fromDate.setValue(this.toDate);
    this.reportForm.controls.toDate.setValue(this.toDate);
    this.statusList = [
      { id: 'Requested', name: 'Refund Requested' }
    ];
    this.reportForm.controls.refundStatus.setValue('Requested');

    this.getAgentList();
  }

  getUserList() {
    this.commonService.getData(environment.userList).subscribe(
      (res: any) => {
        this.userList = res;
        console.log(this.userList);
      }
    );
  }

  getMenuPermissionList() {
    this.commonService.GetRoleWiseActionsPermission(this.router.url).subscribe(
      (res: any) => {
        this.actionPermission_list = res;
      },
      (error) => {
        console.log(error);
        this.actionPermission_list = [];
      }
    );
  }

  getAgentList() {
    this.commonService.getData(environment.agentinfoDrpodownList).subscribe(
      (res: any) => {
        this.agentList = res;
        console.log(this.agentList);
      }
    );
  }

  clearForm() {
    this.reportForm.reset();
    this.reportForm.controls.refundStatus.setValue('Requested');
    this.reportForm.controls.pageSize.setValue(30);

  }

  search() {
    this.isPageLoading = false;
    this.getReport();
  }

  getReport() {
    const fromDate = this.reportForm.get('fromDate').value;
    const toDate = this.reportForm.get('toDate').value;
    const agentId = this.reportForm.get('agentId').value;
    const bookingId = this.reportForm.get('uniqueTransId').value;
    const pnr = this.reportForm.get("pnr").value;

    const dateDiff = this.dateValidation.DateDifference(fromDate, toDate)

    if(!agentId && !bookingId && !pnr && !agentId && !dateDiff){
      this.dateValidation.InvalidDateError();
      return false;
    }
    
    const pageNoToSend = this.searchValueChanged && !this.pageNoChanged ? 1 : this.reportForm.get('pageNo').value ?? 1;
    const pageSizeToSend = this.searchValueChanged ? this.reportForm.get('pageSize').value ?? 30 : this.pageSize;
    this.reportForm.patchValue({
      pageNo: pageNoToSend
    });

    console.log(this.reportForm.value);
    this.commonService.postData(environment.refundRequestedTicketList + `?isPageLoading=${false}&pageNumber=${pageNoToSend}&pageSize=${pageSizeToSend}`,
      this.reportForm.value).subscribe(
        (res: any) => {
          this.reportList = res.data;
          this.totalRecords = res.totalRecords;
          this.pageSize = res.pageSize;
          this.pageNo = res.currentPageNumber;
          console.log(this.reportList);
        }
      );
    this.pageNoChanged = false;
    this.searchValueChanged = false;
  }


  customEvent(e, flag, data) {
    switch (flag) {
      case 2:
        window.open('/reports/ticketdetails-cancel/' + data.uniqueTransID + '/Cancelled', '_blank');
        break;
    }
  }

  openRefund(data) {
    this.commonService.getData(environment.getAgentByCode + '/' + data.agentCode).subscribe(
      (res: any) => {
        this.agent = res;
        const matchingValues = this.reportList.filter(x => x.uniqueTransID.trim() === data.uniqueTransID.trim());
        const modalRef = this.modalService.open(TicketRefundComponent, { size: 'xl', backdrop: 'static', scrollable: true });
        modalRef.componentInstance.title = 'Refund Adjustment';
        modalRef.componentInstance.btnOkText = 'Refund';
        modalRef.componentInstance.btnCancelText = 'Abort';
        modalRef.componentInstance.fromList = data;
        modalRef.componentInstance.agentInfo = this.agent;
        modalRef.componentInstance.matchingValues = matchingValues
        modalRef.result.then(result => {
          if (result) {
            this.search();
          }
        });
      }, () => {
        this.notifyService.showError("Something Went Wrong While Retriving Agent Info.", "Error");
      }
    );
  }

  pageChangeEvent(pageNo: number) {
    this.reportForm.patchValue({
      pageNo
    });
    this.pageNoChanged = true;
    this.getReport();
  }

  searchCollapse() {
    this.isCollapsed = !this.isCollapsed;
    this.onResize(null);
  }

  @HostListener('window:resize', ['$event'])
  onResize(event: any) {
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

  setDate(day) {
    var tempFromDate = this.datePipe.transform(new Date().setDate(new Date().getDate() - Number(day)), 'yyyy-MM-dd');
    var tempToDate = this.datePipe.transform(new Date(), 'yyyy-MM-dd');
    if (tempFromDate != this.reportForm.controls.fromDate.value || tempToDate != this.reportForm.controls.toDate.value) {
      this.reportForm.patchValue({
        fromDate: this.datePipe.transform(new Date().setDate(new Date().getDate() - Number(day)), 'yyyy-MM-dd'),
        toDate: this.datePipe.transform(new Date(), 'yyyy-MM-dd')
      });
    }
    this.reportForm.controls.pageNo.setValue(1);
    this.search();
  }
  fileDownloadExcel = (filetype) => { 
 
    const obj={
      agentId :this.reportForm.controls.agentId?.value ?? null, 
      fromDate: this.reportForm.controls.fromDate?.value,
      pnr :this.reportForm.controls.pnr?.value,
      refundStatus:this.reportForm.controls.refundStatus?.value,
      toDate: this.reportForm.controls.toDate?.value, 
      uniqueTransId: this.reportForm.controls.uniqueTransId?.value
    } 

    let url = environment.TicketrefundRequested_ExcelExport + `?refundStatus=Requested&isPageLoading=${false}&type=${filetype}`;
    
    if (obj.agentId?.trim() !== '' && obj.agentId !== null && obj.agentId !== undefined) {
      url += `&agentId=${obj?.agentId}`;
    }
    if (obj.pnr?.trim() !== '' && obj.pnr !== null && obj.pnr !== undefined) {
      url += `&pnr=${obj?.pnr}`;
    }
    if (obj.uniqueTransId?.trim() !== '' && obj.uniqueTransId !== null && obj.uniqueTransId !== undefined) {
      url += `&uniqueTransId=${obj.uniqueTransId}`;
    }

    if (obj.fromDate?.trim() !== '' && obj.fromDate !== null && obj.fromDate !== undefined) {
      url += `&fromDate=${obj.fromDate}`;
    }
    if (obj.toDate?.trim() !== '' && obj.toDate !== null && obj.toDate !== undefined) {
      url += `&toDate=${obj.toDate}`;
    }
    console.log(url);
    this.commonService.nativeDownload(url);
  } 
}
