import {DatePipe} from '@angular/common';
import {Component, OnInit} from '@angular/core';
import {FormBuilder, FormGroup} from '@angular/forms';
import {ActivatedRoute, Router} from '@angular/router';
import {ModalDismissReasons, NgbModal} from '@ng-bootstrap/ng-bootstrap';
import {CommonService} from 'src/app/shared/service/common.service';
import {NotificationService} from 'src/app/shared/service/notification.service';
import {environment} from 'src/environments/environment';
import { ClientSettings } from 'src/settings/clientSettings';

@Component({
  selector: 'app-ticket-ordered-api',
  templateUrl: 'ticketOrderedApi.component.html',
  styleUrls: ['ticketOrderedApi.component.scss']
})
export class TicketOrderedApiComponent implements OnInit {
  client: ClientSettings  = new ClientSettings();
  clientInfo :any;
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
  isCollapsed = true;
  public agentInfo;
  public agentId = 0;

  constructor(private modalService: NgbModal,
              private datePipe: DatePipe,
              private formBuilder: FormBuilder,
              private router: Router,
              private route: ActivatedRoute,
              private commonSevice: CommonService,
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
      uniqueTransId: ['']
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
    this.statusList = [
      {id: 'Ticket Ordered', name: 'Ticket Ordered'}
    ];
    this.reportForm.controls.status.setValue('Ordered');
    this.getAgentList();
    this.getReports(1, this.pageSize, true);
  }

  getUserList() {
    this.commonSevice.getData(environment.userList).subscribe(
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
    this.commonSevice.getData(environment.agentinfoDrpodownList).subscribe(
      (res: any) => {
        this.agentList = res;
        console.log(this.agentList);
      },
      error => {
        // this.notifyService.showError("Data Not Found.", "Please Try again!");
      }
    );
  }

  getAgentInfo(id, content, data) {
    this.commonSevice.getData(environment.agentInfoList + '/' + id).subscribe(
      (res: any) => {
        this.agentInfo = res;
        console.log(this.agentInfo);
        // if(res.currentBalance>=data.ticketingPrice){
        this.modalService.open(content, {size: 'xl', ariaLabelledBy: 'modal-basic-title'}).result.then((result) => {
          this.closeResult = `Closed with: ${result}`;
        }, (reason) => {
          this.closeResult = `Dismissed ${this.getDismissReason(reason)}`;
        });
        // }
        // else{
        //   this.notifyService.showWarning("Current balance is insufficient..", "Sorry!");
        // }
      },
      error => {
        // this.notifyService.showError("Data Not Found.", "Please Try again!");
      }
    );
  }

  clearForm() {
    // this.reportList = [];
    this.reportForm.reset();
    this.reportForm.controls.status.setValue('Ordered');

  }

  search() {
    this.isPageLoading = false;
    this.getReports(1, this.pageSize, this.isPageLoading);
  }

  getReports(pageNo, pageSize, isPageLoading) {
    console.log(this.reportForm.value);
    this.commonSevice.postData(environment.airticketingreportListApi + `?isPageLoading=${isPageLoading}&pageNumber=${pageNo}&pageSize=${pageSize}`, this.reportForm.value).subscribe(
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
      case 1:
        window.open('/reports/agentinfo/' + data.bookingId, '_blank');
        break;

      case 2:
        window.open('/reports/ticketdetails/' + data.uniqueTransID+'/Confirmed', '_blank');
        break;

      case 3:
        window.open('/reports/ticketdetails/' + data.bookingId, '_blank');
        break;

      case 4:
        window.open('/reports/invoice/' + data.bookingId, '_blank');
        break;

      case 5:
        window.open('/reports/mailinvoice/' + data.bookingId, '_blank');
        break;

      case 6:
        window.open('/reports/voucher/' + data.bookingId, '_blank');
        break;

      case 7:
        window.open('/reports/mailvoucher/' + data.bookingId, '_blank');
        break;

      case 8:
        window.open('/reports/bookingcancel/' + data.bookingId, '_blank');
        break;
    }
  }

  passengerInfos(ids, agentId, pnr, uniqueTransID) {
    this.passengerEditedList = [];
    this.commonSevice.getData(environment.passengerListByIds + '/' + ids + '/' + uniqueTransID).subscribe(
      (res: any) => {
        this.passengerList = res.passengers;
        console.log(res.passengers);
        this.passengerList.map((item) => {
          if (item.ticketStatus !== 'Confirmed') {
            this.passengerEditedList.push({
              passengerId: item.id,
              agentId,
              oldTicketNumbers: item.ticketNumbers,
              ticketNumbers: item.ticketNumbers,
              pnr,
              uniqueTransID,
              ticketStatus: item.ticketStatus,
              ticketId: item.ticketId
            });
          }
        });
      },
      error => {
        // this.notifyService.showError("Data Not Found.", "Please Try again!");
      }
    );
  }

  openPT(content, data) {
    // this.passengerEditedList = [];
    // this.passengerList.map((item) => {
    //   this.passengerEditedList.push({
    //     passengerId: item.id,
    //     agentId: data.agentId,
    //     oldTicketNumbers: item.ticketNumbers,
    //     ticketNumbers: item.ticketNumbers,
    //     pnr: data.pnr,
    //     uniqueTransID: data.uniqueTransID,
    //     payMode:true
    //   });
    // });
    this.modalForm.controls.transactionId.setValue(data.uniqueTransID);
    this.modalForm.controls.pnr.setValue(data.pnr);
    this.modalForm.controls.ticketNumbers.setValue(data.ticketNumbers);
    this.modalForm.controls.agentId.setValue(data.agentId);
    // const agent = this.agentList.find(f => f.name === '(' + data.agentCode + ') ' + data.agentName);
    this.getAgentInfoByCode(data.agentCode, content, data);


  }

  getAgentInfoByCode(code, content, data) {
    this.commonSevice.getData(environment.getAgentByCode + '/' + code).subscribe(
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
      this.passengerList.map((item, index) => {
        this.passengerEditedList[index].pnr = this.modalForm.controls.pnr.value;
      });
      this.commonSevice.postData(environment.ticketOrderProcessList, this.passengerEditedList).subscribe(
        (res: any) => {
          if (res.isSuccess) {
            this.notifyService.showSuccess('Data successfully updated..', 'Thanks!');
            this.getReports(1, this.pageSize, this.isPageLoading);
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

  ticketNumberChange(event, i) {
    this.passengerEditedList[i].ticketNumbers = event.target.value;

    console.log(this.passengerEditedList);
  }

  pageChangeEvent(pageNo: number) {
    this.pageNo = pageNo;
    this.getReports(this.pageNo, this.pageSize, this.isPageLoading);
  }
}
