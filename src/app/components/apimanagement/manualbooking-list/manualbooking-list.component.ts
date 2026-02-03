import { DatePipe } from '@angular/common';
import { Component, HostListener, OnInit } from '@angular/core';
import { FormBuilder, FormGroup } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { ModalDismissReasons, NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { CommonService } from 'src/app/shared/service/common.service';
import { NotificationService } from 'src/app/shared/service/notification.service';
import { environment } from 'src/environments/environment';
import { ClientSettings } from 'src/settings/clientSettings';
import { DataValidationService } from 'src/app/shared/service/data-validation.service';

@Component({
  selector: 'app-manualbooking-list',
  templateUrl: './manualbooking-list.component.html',
  styleUrls: ['./manualbooking-list.component.scss']
})
export class ManualbookingListComponent implements OnInit {
  @HostListener('document:keydown.enter')
  onDocumentKeydownEnter() {
    this.search();
  }

  constructor(private modalService: NgbModal, private dateValidation: DataValidationService, private datePipe: DatePipe,
    private formBuilder: FormBuilder, private router: Router, private route: ActivatedRoute,
    public commonService: CommonService, private notifyService: NotificationService) {
    this.localURL = environment.baseUrl + this.staticImg;
    this.createForm();
  }

  public reportForm: FormGroup;
  public mailInvoiceForm: FormGroup;
  public mailVoucharForm: FormGroup;
  public changeStatusForm: FormGroup;
  public userList = [];
  public agentList = [];
  public airportList = [];
  public airlineList = [];
  public reportList = [];
  public exportTypeList = [];
  public actionPermission_list = [];
  public closeResult: string;
  pageNo = 1;
  pageSize = 30;
  totalRecords: number;
  isPageLoading = false;
  isCollapsed = false;
  public adminPin = '';
  public passengerList = [];
  public changeStatusList = [];
  currentItem: any;
  public currentStatus = '';
  public IsIncomplete = true;
  public IsComplete = false;
  // public s3Link = "https://tlluploaddocument.s3.ap-southeast-1.amazonaws.com/";
  public staticImg = 'wwwroot/Uploads/Ticket/';
  public localURL = '';
  clientInfo: any;
  client: ClientSettings = new ClientSettings();

  actionType = [
    { id: 'Choseaction', name: 'Choose Action' },
    { id: 'CREATE', name: 'CREATE' },
    { id: 'IMPORT', name: 'IMPORT' },
  ];
  pageSizeList = [];
  searchValueChanged = false;
  pageNoChanged = false;

  createForm() {

    this.reportForm = this.formBuilder.group({
      agentId: [null],
      status: [''],
      fromDate: [''],
      toDate: [''],
      pnr: [''],
      uniqueTransId: [''],
      isCompleted: [false],
      choseaction: ['Choseaction'],
      pageSize: [30],
      pageNo: [1],
    });
    this.mailInvoiceForm = this.formBuilder.group({
      id: [0],
      mailTo: [''],
      ccTo: [''],
      subject: [''],
      mailBody: [''],
      uniqueTransId: ['']
    });
    this.mailVoucharForm = this.formBuilder.group({
      id: [0],
      mailTo: [''],
      ccTo: [''],
      subject: [''],
      mailBody: [''],
      uniqueTransId: ['']
    });
    this.changeStatusForm = this.formBuilder.group({
      id: [0],
      uniqueTransID: [''],
      status: [null],
      remarks: [''],
      pin: [''],
      payMode: false,
      pnr: ['']
    });
  }

  ngOnInit(): void {
    this.getMenuPermissionList();
    this.setDate(0);
    this.pageSizeList = this.commonService.GetItemPerPage();
    // this.statusList = [
    //   {id: '', name: 'All'},
    //   {id: 'Hold', name: 'Hold'},
    //   {id: 'Pending', name: 'Pending'},
    //   {id: 'Booked', name: 'Booked'},
    //   {id: 'Failed', name: 'Failed'},
    //   {id: 'Cancelled', name: 'Cancelled'},
    //   {id: 'Issued', name: 'Issued'},
    //   {id: 'Ordered', name: 'Ticket Ordered'}
    // ];
    this.changeStatusList = [
      // {id: 'BookingConfirmed', name: 'Booking Confirmed'},
      // {id: 'TicketConfirmed', name: 'Ticket Confirmed'},
      { id: 'BookingCancelled', name: 'Booking Cancelled' },
      // {id: 'TicketCancelled', name: 'Ticket Cancelled'},
    ];
    this.reportForm.controls.status.setValue('');
    this.getAgentList();
    this.isPageLoading = true;
    this.getUserAdminPin();
    this.clientInfo = this.client.getClientInfo();
    this.reportForm.valueChanges.subscribe(() => {
      this.searchValueChanged = true;
    });
    this.onResize(null);
    this.exportTypeList = this.commonService.GetExportType();
  }

  getUserList() {
    this.commonService.getData(environment.userList).subscribe(
      (res: any) => {
        this.userList = res;
      },
    );
  }

  getAgentList() {
    this.commonService.getData(environment.agentinfoDrpodownList).subscribe(
      (res: any) => {
        this.agentList = res;
      },
    );
  }

  getAirportList() {
    this.commonService.getData(environment.airportList).subscribe(
      (res: any) => {
        this.airportList = res;
      },
    );
  }

  getAirlineList() {
    this.commonService.getData(environment.airlineList).subscribe(
      (res: any) => {
        this.airlineList = res;
      },
    );
  }

  clearForm() {
    // this.reportList = [];
    this.reportForm.reset();
    this.reportForm.controls.pageSize.setValue(30);
    // this.reportForm.controls.userId.setValue(0);
    // this.reportForm.controls.apiId.setValue(0);
    // this.reportForm.controls.sourceAirportId.setValue(0);
    // this.reportForm.controls.destinationAirportId.setValue(0);
    // this.reportForm.controls.carrierId.setValue(0);

  }

  search() {
    this.isPageLoading = false;
    this.getReport();
  }

  getReport() {
    console.log(this.reportForm.value)
    const fromDate = this.reportForm.get('fromDate').value;
    const toDate = this.reportForm.get('toDate').value;
    const agentId = this.reportForm.get('agentId').value;
    const pnr = this.reportForm.get('pnr').value;
    const bookingId = this.reportForm.get('uniqueTransId').value;

    const dateDiff = this.dateValidation.DateDifference(fromDate, toDate)

    if(!agentId && !pnr && !bookingId && !dateDiff){
      this.dateValidation.InvalidDateError();
      return false;
    }

    const pageNoToSend = this.searchValueChanged && !this.pageNoChanged ? 1 : this.reportForm.get('pageNo').value ?? 1;
    const pageSizeToSend = this.searchValueChanged ? this.reportForm.get('pageSize').value ?? 30 : this.pageSize;
    this.reportForm.patchValue({
      pageNo: pageNoToSend
    });
    this.reportList = [];
    this.commonService.postData(environment.airManualbookingreportList + `?isPageLoading=${false}&pageNumber=${pageNoToSend}&pageSize=${pageSizeToSend}`,
      this.reportForm.value).subscribe(
        (res: any) => {
          this.reportList = res.data;
          this.totalRecords = res.totalRecords;
          this.pageSize = res.pageSize;
          this.pageNo = res.currentPageNumber;
          console.log('complete or imcomplete res :', res.data);
        },
      );
    this.pageNoChanged = false;
    this.searchValueChanged = false;
  }

  customEvent(e, flag, data) {
    switch (flag) {
      case 1:
        window.open('/reports/agentinfo/' + data.uniqueTransID, '_blank');
        break;
      case 2:
        window.open('/reports/ticketdetails/' + data.uniqueTransID + '/Confirmed', '_blank');
        break;
      case 3:
        window.open('/reports/ticketdetails/' + data.uniqueTransID + '/Confirmed', '_blank');
        break;
      case 4:
        window.open('/reports/invoice/' + data.uniqueTransID, '_blank');
        break;
      case 6:
        window.open('/reports/voucher/' + data.uniqueTransID, '_blank');
        break;
      case 8:
        window.open('/reports/bookingcancel/' + data.uniqueTransID, '_blank');
        break;
      case 11:
        window.open('/apis/manualbooking-entry/' + data.bookingId, '_blank');
        break;
      case 12:
        window.open('/apis/manualbooking-entry/' + data.fileName, '_blank');
        break;
    }
  }

  private getDismissReason(reason: any): string {
    if (reason === ModalDismissReasons.ESC) {
      return 'by pressing ESC';
    } else if (reason === ModalDismissReasons.BACKDROP_CLICK) {
      return 'by clicking on a backdrop';
    } else {
      return `with: ${reason}`;
    }
  }

  pageChangeEvent(pageNo: number) {
    this.reportForm.patchValue({
      pageNo
    });
    this.pageNoChanged = true;
    this.getReport();
  }

  onClickCreateStep1() {
    this.router.navigate(['/apis/manualbooking-step1']);
  }

  searchBooking(isCompleted) {
    if (isCompleted) {
      this.IsIncomplete = false;
      this.IsComplete = true;
    } else {
      this.IsIncomplete = true;
      this.IsComplete = false;
    }

    this.reportForm.controls.isCompleted.setValue(isCompleted);
    this.getReport();
  }

  downloadFile(fileName) {
    this.commonService.getData(environment.downloadFile + '/' + fileName).subscribe(
      (res: any) => {
        console.log(res);
      },
    );
  }

  onClickImportBookingInfo() {
    this.router.navigate(['/apis/manualbooking-import']);
  }

  onActionSelected(action) {
    if (action === 'CREATE') {
      this.onClickCreateStep1();
    } else if (action === 'IMPORT') {
      this.onClickImportBookingInfo();
    }
  }

  openMailInvoice(content, data) {
    this.mailInvoiceForm.controls.uniqueTransId.setValue(data.uniqueTransID);

    this.modalService.open(content, { size: 'md', ariaLabelledBy: 'modal-basic-title' }).result.then((result) => {

      this.closeResult = `Closed with: ${result}`;
    }, (reason) => {
      this.closeResult = `Dismissed ${this.getDismissReason(reason)}`;
    });
    // const viewModal = this.modalService.open(ProductComponent, {size: 'lg'});
  }

  openMailVouchar(content, data) {
    this.mailVoucharForm.controls.uniqueTransId.setValue(data.uniqueTransID);

    this.modalService.open(content, { size: 'md', ariaLabelledBy: 'modal-basic-title' }).result.then((result) => {

      this.closeResult = `Closed with: ${result}`;
    }, (reason) => {
      this.closeResult = `Dismissed ${this.getDismissReason(reason)}`;
    });
    // const viewModal = this.modalService.open(ProductComponent, {size: 'lg'});
  }

  onClickMailSend() {
    const mailInfo = {
      toEmail: this.mailInvoiceForm.controls.mailTo.value,
      ccEmail: this.mailInvoiceForm.controls.ccTo.value,
      Subject: this.mailInvoiceForm.controls.subject.value,
      body: this.mailInvoiceForm.controls.mailBody.value,
      // html: JSON.stringify(contentMailInvoice)
      uniqueTransID: this.mailInvoiceForm.controls.uniqueTransId.value
    };
    this.commonService.postData(environment.mailInvoice + '/mail-invoice', mailInfo).subscribe(
      (res: any) => {
        if (res.isSuccess) {
          this.notifyService.showSuccess(res.message, 'Thanks!');
          this.mailInvoiceForm.reset();
          this.modalService.dismissAll();
        } else {
          this.notifyService.showWarning(res.message, 'Fail!');
        }
      },
      (error) => {
        console.log(error);
      }
    );
  }

  onClickVoucharMailSend() {
    const mailInfo = {
      toEmail: this.mailVoucharForm.controls.mailTo.value,
      ccEmail: this.mailVoucharForm.controls.ccTo.value,
      Subject: this.mailVoucharForm.controls.subject.value,
      body: this.mailVoucharForm.controls.mailBody.value,
      // html: JSON.stringify(contentMailInvoice)
      uniqueTransID: this.mailVoucharForm.controls.uniqueTransId.value
    };
    this.commonService.postData(environment.mailIvouchar, mailInfo).subscribe(
      (res: any) => {
        if (res.isSuccess) {
          this.notifyService.showSuccess(res.message, 'Thanks!');
          this.mailVoucharForm.reset();
          this.modalService.dismissAll();
        } else {
          this.notifyService.showWarning(res.message, 'Fail!');
        }
      },
      (error) => {
        console.log(error);
      }
    );
  }

  getUserAdminPin() {
    this.commonService.getData(environment.adminpinByUser).subscribe(
      (res: any) => {
        this.adminPin = res.pin;
      },
      (error) => {
        console.log(error);
      }
    );
  }

  openChangeStatus(content, data) {
    this.currentItem = data;
    this.changeStatusForm.reset();
    this.changeStatusForm.patchValue({
      payMode: false
    });
    // else if(data.status=="Issued" && data.isCompleted == false){
    //   this.changeStatusList=[
    //     {id: "BookingCancelled", name: "Booking Cancelled"},
    //   ];
    // }

    this.passengerInfos(this.currentItem.passengerIds, this.currentItem.uniqueTransID);
    this.changeStatusForm.controls.pnr.setValue(this.currentItem.pnr);
    this.modalService.open(content, { size: 'md', ariaLabelledBy: 'modal-basic-title' }).result.then((result) => {
      this.closeResult = `Closed with: ${result}`;
    }, (reason) => {
      this.closeResult = `Dismissed ${this.getDismissReason(reason)}`;
    });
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

  onChangeStatusSubmit() {
    if (this.changeStatusForm.controls.pin.value === this.adminPin) {
      if (this.changeStatusForm.controls.status.value == null) {
        this.notifyService.showError('Please select status.', 'Sorry!');
        return;
      }
      this.changeStatusForm.controls.uniqueTransID.setValue(this.currentItem.uniqueTransID);

      const sendObj = {
        id: this.changeStatusForm.controls.id.value,
        uniqueTransID: this.currentItem.uniqueTransID,
        status: this.changeStatusForm.controls.status.value,
        remarks: this.changeStatusForm.controls.remarks.value,
        payMode: this.changeStatusForm.controls.payMode.value,
        pnr: this.changeStatusForm.controls.pnr.value,
        passengerList: this.passengerList
      };
      this.commonService.putData(environment.airTicketingChangeStatus, sendObj).subscribe(
        (res: any) => {

          if (res.isSuccess === true) {
            this.getReport();
            this.modalService.dismissAll();
            this.notifyService.showSuccess('Status has been changed.', 'Thanks');
          } else {
            this.notifyService.showError('Status not changed.', 'Please Try again!');
          }
        },
        error => {
          this.notifyService.showError('Status not changed.', 'Please Try again!');
        }
      );
    } else {
      this.notifyService.showWarning('Invalid Pin!', 'Please Try again');
    }
  }

  passengerInfos(ids, uniqueTransID) {
    this.commonService.getData(environment.passengerListByIds + '/' + ids + '/' + uniqueTransID).subscribe(
      (res: any) => {
        this.passengerList = res.passengers;
      },
      error => {
        // this.notifyService.showError("Data Not Found.", "Please Try again!");
      }
    );
  }

  statusOnChange(event) {
    this.currentStatus = event;
    // if(event=="BookingConfirmed"){
    //   this.passengerInfos(this.currentItem.passengerIds,this.currentItem.uniqueTransID);
    // }
    // else if(event=="TicketConfirmed"){
    //   this.passengerInfos(this.currentItem.passengerIds,this.currentItem.uniqueTransID);
    // }
  }

  onTicketNoChange(index, value) {
    this.passengerList[index].ticketNumbers = value;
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
    const tempFromDate = this.datePipe.transform(new Date().setDate(new Date().getDate() - Number(day)), 'yyyy-MM-dd');
    const tempToDate = this.datePipe.transform(new Date(), 'yyyy-MM-dd');
    if (tempFromDate !== this.reportForm.controls.fromDate.value || tempToDate !== this.reportForm.controls.toDate.value) {
      this.reportForm.patchValue({
        fromDate: this.datePipe.transform(new Date().setDate(new Date().getDate() - Number(day)), 'yyyy-MM-dd'),
        toDate: this.datePipe.transform(new Date(), 'yyyy-MM-dd')
      });
    }
    this.reportForm.controls.pageNo.setValue(1);
    this.getReport();
  }
  fileDownloadExcel = (fileName) => {
    
    const obj={
      agentId :this.reportForm.controls.agentId?.value??'', 
      fromDate: this.reportForm.controls.fromDate?.value,
      toDate: this.reportForm.controls.toDate?.value,
      pnr :this.reportForm.controls.pnr?.value,
      uniqueTransId: this.reportForm.controls.uniqueTransId?.value
    }  
    let url = environment.airBookingB2B_Manual_ExcellExport + `?isPageLoading=${false}&type=${fileName}`;
     
    if (  obj.agentId !== null && obj.agentId !== undefined) {
      url += `&agentId=${obj.agentId}`;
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
    const pageNoToSend = this.searchValueChanged && !this.pageNoChanged ? 1 : this.reportForm.get('pageNo').value ?? 1;
    const pageSizeToSend = this.searchValueChanged ? this.reportForm.get('pageSize').value ?? 30 : this.pageSize;
    this.reportForm.patchValue({
      pageNo: pageNoToSend
    }); 
    this.commonService.nativeDownload(url);
  }
}
