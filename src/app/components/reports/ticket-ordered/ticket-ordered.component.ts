import { DatePipe } from '@angular/common';
import { Component, HostListener, OnInit } from '@angular/core';
import { FormBuilder, FormGroup } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { ModalDismissReasons, NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { CommonService } from 'src/app/shared/service/common.service';
import { ConfirmationService } from 'src/app/shared/service/confirmation.service';
import { NotificationService } from 'src/app/shared/service/notification.service';
import { environment } from 'src/environments/environment';
import { ClientSettings } from 'src/settings/clientSettings';
import { ProcessTicketComponent } from '../../modals/process-ticket/process-ticket.component';
import { StatusReasonComponent } from '../../modals/ststus-reason/status-reason.component';
import { DataValidationService } from 'src/app/shared/service/data-validation.service';

@Component({
  selector: 'app-ticket-ordered',
  templateUrl: './ticket-ordered.component.html',
  styleUrls: ['./ticket-ordered.component.scss']
})
export class TicketOrderedComponent implements OnInit {
  @HostListener('document:keydown.enter')
  onDocumentKeydownEnter() {
    this.search();
  }
  client: ClientSettings = new ClientSettings();
  clientInfo: any;
  public reportForm: FormGroup;
  public userList = [];
  public agentList = [];
  public airportList = [];
  public airlineList = [];
  public reportList = [];
  public closeResult: string;
  public statusList = [];
  public modalForm: FormGroup;
  public passengerList = [];
  public passengerEditedList = [];
  pageNo = 1;
  pageSize = 30;
  totalRecords: number;
  isPageLoading = false;
  isCollapsed = false;
  public agentInfo;
  public agentId = 0;
  pageSizeList = [];
  paystatusList = [];
  public actionPermission_list = [];
  zoneList = [];

  constructor(private modalService: NgbModal,
    private datePipe: DatePipe,
    private formBuilder: FormBuilder,
    private router: Router,
    private dateValidation: DataValidationService,
    private confirmationService: ConfirmationService,
    private route: ActivatedRoute,
    public commonService: CommonService,
    private notifyService: NotificationService) {
    this.createForm();
    this.clientInfo = this.client.getClientInfo();
  }

  createForm() {
    const currentDate = this.datePipe.transform(new Date(), 'yyyy-MM-dd');
    this.reportForm = this.formBuilder.group({
      agentId: [null],
      status: ['Ordered'],
      fromDate: [currentDate],
      toDate: [currentDate],
      pnr: [''],
      uniqueTransId: [''],
      pageSize: [30],
      pageNo: [1],
      isPaid: [null],
      zoneId: [null]
    });
    this.modalForm = this.formBuilder.group({
      bookingId: [null],
      agentId: [null],
      pnr: [''],
      transactionId: [''],
      ticketNumbers: ['']
    });
  }

  ngOnInit(): void {
    this.getMenuPermissionList();
    this.pageSizeList = this.commonService.GetItemPerPage();
    this.statusList = [
      { id: 'Ticket Ordered', name: 'Ticket Ordered' }
    ];
    this.reportForm.controls.status.setValue('Ordered');
    this.getAgentList();
    this.getZoneList();
    this.setDate(0);
    this.paystatusList = [{ id: 1, name: 'Paid' }, { id: 0, name: 'Unpaid' }];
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

  getUserList() {
    this.commonService.getData(environment.userList).subscribe(
      (res: any) => {
        this.userList = res;
        console.log(this.userList);
      },
      error => {
        // this.notifyService.showError("Data Not Found.", "Please Try again!");
      }
    );
  }

  getAgentList() {
    this.commonService.getData(environment.agentinfoDrpodownList).subscribe(
      (res: any) => {
        this.agentList = res;
        console.log(this.agentList);
      });
  }

  getAgentInfo(id, content, data) {
    this.commonService.getData(environment.agentInfoList + '/' + id).subscribe(
      (res: any) => {
        this.agentInfo = res;
        this.modalService.open(content, { size: 'xl', ariaLabelledBy: 'modal-basic-title' }).result.then((result) => {
          this.closeResult = `Closed with: ${result}`;
        }, (reason) => {
          this.closeResult = `Dismissed ${this.getDismissReason(reason)}`;
        });
      });
  }

  clearForm() {
    this.reportForm.reset();
    this.reportForm.controls.status.setValue('Ordered');
    this.reportForm.controls.pageNo.setValue(1);
    this.reportForm.controls.pageSize.setValue(30);

  }

  search() {
    this.isPageLoading = false;
    this.pageNo = 1;
    this.getReports();
  }

  getReports() {
    const fromDate = this.reportForm.get('fromDate').value;
    const toDate = this.reportForm.get('toDate').value;
    const zoneId = this.reportForm.get('zoneId').value;
    const agentId = this.reportForm.get('agentId').value;
    const pnr = this.reportForm.get('pnr').value;
    const bookingId = this.reportForm.get('uniqueTransId').value;

    const dateDiff = this.dateValidation.DateDifference(fromDate, toDate)

    if(!agentId && !pnr && !bookingId && !zoneId && !dateDiff){
      this.dateValidation.InvalidDateError();
      return false;
    }
    
    console.log(this.reportForm.value);
    this.commonService.postData(environment.airticketingreportList + `?isPageLoading=${this.isPageLoading}&pageNumber=${this.pageNo}&pageSize=${this.pageSize}`, this.reportForm.value).subscribe(
      (res: any) => {
        this.reportList = res.data;
        this.totalRecords = res.totalRecords;
      },
      error => {
        // this.notifyService.showError("Data Not Found.", "Please Try again!");
      }
    );
  }

  customEvent(e, flag, data) {
    switch (flag) {
      case 2:
        window.open('/reports/ticketdetails/' + data.uniqueTransID + '/Ordered', '_blank');
        break;
    }
  }

  passengerInfos(ids, agentId, pnr, uniqueTransID) {
    this.passengerEditedList = [];
    this.commonService.getData(environment.passengerListByIds + '/' + ids + '/' + uniqueTransID).subscribe(
      (res: any) => {
        this.passengerList = res.passengers;
        console.log(res.passengers);
        this.passengerList.map((item) => {
          if (item.ticketStatus !== 'Confirmed') {
            this.passengerEditedList.push({
              passengerId: item.id,
              agentId,
              oldTicketNumbers: item.ticketNumbers ?? '',
              ticketNumbers: item.ticketNumbers,
              pnr,
              uniqueTransID,
              ticketStatus: item.ticketStatus ?? '',
              ticketId: item.ticketId ?? 0
            });
          }
        });
      },
      error => {
        // this.notifyService.showError("Data Not Found.", "Please Try again!");
      }
    );
  }


  getAgentInfoByCode(code, content, data) {
    this.commonService.getData(environment.getAgentByCode + '/' + code).subscribe(
      (res: any) => {
        this.agentId = res.id;
        this.modalForm.controls.agentId.setValue(res.id);
        this.getAgentInfo(res.id, content, data);
        this.passengerInfos(data.passengerIds, res.id, data.pnr, data.uniqueTransID);
      },
      error => {
        // this.notifyService.showError("Data Not Found.", "Please Try again!");
      }
    );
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

  onSubmit() {
    if (this.passengerEditedList.find(x => !x.ticketNumbers || x.ticketNumbers === '')) {
      this.notifyService.showWarning('Please Insert Ticket Number(s). One or More Ticket Number Is Empty', 'Invalid Data!');
    } else {
      console.log(this.modalForm.value);
      this.passengerEditedList.forEach(item => {
        item.pnr = this.modalForm.controls.pnr.value;
      });

      this.commonService.postData(environment.ticketOrderProcessList, this.passengerEditedList).subscribe(
        (res: any) => {
          if (res.isSuccess) {
            this.notifyService.showSuccess('Data successfully updated..', 'Thanks!');
            this.getReports();
            this.modalForm.reset();
            this.modalService.dismissAll();
          } else {
            this.notifyService.showWarning(res.message, 'Fail!');
          }
        },
        error => {
          this.notifyService.showWarning('Data not updated..', 'Fail!');
        }
      );
    }
  }

  ticketNumberChange(event, ticketId) {
    console.log(event, ticketId);
    this.passengerEditedList.find(x => x.ticketId === ticketId).ticketNumbers = event.target.value;
    console.log(this.passengerEditedList);
  }

  pageChangeEvent(pageNo: number) {
    this.pageNo = pageNo;
    this.getReports();
  }

  openRF(str) {
    alert(str ?? 'Reason Not Found. Please Contact With IT Team');
  }

  openRP(data) {

    let sendObj = {
      ticketId: data.id,
      bookingId: data.bookingId,
      uniqueTransID: data.uniqueTransID
    }
    this.confirmationService
      .confirm('md', 'Are you sure?', 'Want to return total amount of ' + data.uniqueTransID + ', ' + data.pnr)
      .then((confirmed) => {
        if (confirmed) {
          this.commonService
            .putData(environment.orderUnpay, sendObj)
            .subscribe(
              (res: any) => {
                if (res.isSuccess) {
                  this.notifyService.showSuccess(res.message, 'Success');
                  this.search();
                } else {
                  this.notifyService.showWarning(res.message, 'Fail');
                }
              },
              (error) => {
                this.notifyService.showWarning('not returned..', 'Error');
              }
            );
        }
      })
      .catch((err) => {
        console.log(err);
      });
  }

  openPT(data) {
    this.commonService.getData(environment.passengerListByIds + '/' + data.passengerIds + '/' + data.uniqueTransID).subscribe(
      (res: any) => {
        const modalRef = this.modalService.open(ProcessTicketComponent, {
          size: 'xl',
          backdrop: 'static',
          scrollable: true
        });
        modalRef.componentInstance.title = 'Process Ticket';
        modalRef.componentInstance.btnOkText = 'Submit';
        modalRef.componentInstance.btnCancelText = 'Abort';
        modalRef.componentInstance.passengerList = res.passengers;
        modalRef.componentInstance.pnr = data.pnr;
        modalRef.componentInstance.isPaid = data.isPaid;
        modalRef.result.then(result => {
          console.log('Back Result :', result)
          if (result === true) {
            this.search();
          }
        });
      }
    );
  }

  openStatusReason(data) {
    const modalRef = this.modalService.open(StatusReasonComponent, { size: 'md', backdrop: 'static', scrollable: true });
    modalRef.componentInstance.title = `Reason Of Failure For ${data.uniqueTransID}`;
    modalRef.componentInstance.btnOkText = 'Ok';
    modalRef.componentInstance.reason = data.statusReason;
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
    this.getReports();
  }

  searchCollapse() {
    this.isCollapsed = !this.isCollapsed;
    this.onResize(null);
  }

  getZoneList() {
    this.commonService.getData(environment.zoneDropdownList).subscribe(
      (res: any) => {
        this.zoneList = res;
        this.zoneList.push({ id: -1, name: 'No Zone' });
        console.log(this.zoneList);
      }
    );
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
}
