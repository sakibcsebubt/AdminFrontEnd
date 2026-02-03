import { HttpClient } from '@angular/common/http';
import { Component, HostListener, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { ModalDismissReasons, NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { ToastrService } from 'ngx-toastr';
import { ResponseData } from 'src/app/shared/models/ResponseData';
import { CommonService } from 'src/app/shared/service/common.service';
import { ConfirmationService } from 'src/app/shared/service/confirmation.service';
import { NotificationService } from 'src/app/shared/service/notification.service';
import { environment } from 'src/environments/environment';
import { ClientSettings } from 'src/settings/clientSettings';

@Component({
  selector: 'app-paymentgateway-list',
  templateUrl: './paymentgateway-list.component.html',
  styleUrls: ['./paymentgateway-list.component.scss']
})
export class PaymentgatewayListComponent implements OnInit {
  client: ClientSettings  = new ClientSettings();
  clientInfo :any;
  public actionPermission_list =[];
  public paymentgateway_list = []
  pageNo: number = 1;
  pageSize = 30;
  totalRecords: number;
  Log_History =[];
  totalRecorLog: number;
  pageSizeLog: number = 30;
  pageNoLog: number = 1;
  closeResult: string;
  pgwId: any;

  @HostListener('window:resize', ['$event'])
  onResize() {
    setTimeout(() => {
      const style = window.getComputedStyle(
        document.getElementById('main-page-body')
      );
      const searchElement = document.getElementById('search');
      const targetDiv = document.getElementById('auto-height');
      if (targetDiv) {
        targetDiv.style.maxHeight = searchElement
          ? `calc(100vh - ${style.marginTop} - ${searchElement.clientHeight}px - 110px)`
          : `calc(100vh - ${style.marginTop} - 180px`;
      }
    }, 0.5);
  }

  constructor(  private modalService: NgbModal,
                private http:HttpClient, 
                private confirmationService:ConfirmationService, 
                public commonService: CommonService,
                private router:Router,
                private toastr: ToastrService,
                private notifyService : NotificationService) { }

  ngOnInit() {
    this.clientInfo = this.client.getClientInfo();
    this.getMenuPermissionList();
    this.paymentgatewayList(this.pageNo, this.pageSize);
  }
  paymentgatewayList(pageNo, pageSize) {
    this.commonService.getData(environment.paymentgatewayList + `?pageNumber=${pageNo}&pageSize=${pageSize}`).subscribe(
      (res: any) => {

        this.paymentgateway_list = res.data;
        this.totalRecords = res.totalRecords;
        console.log(this.paymentgateway_list)
      },
      (error) => {
        console.log(error)
      }
    );
  }
  createEvent() {
    localStorage.setItem("rowData", "");
    this.router.navigate(['/apis/paymentgateway-entry/Add']);

  }
  customEvent(event, data) {
    switch (event) {
      case 'editEvent':
        {
          localStorage.setItem("rowData", JSON.stringify(data));
          this.router.navigate(['/apis/paymentgateway-entry/Edit']);
        }
        break;

      case 'deleteEvent':
        this.deleteConfirm(data);
        break;

      case 'statusEvent':
        this.PaymentGatewayStatusChange(data)
        break;
    }
  }
  PaymentGatewayStatusChange(data) {
    console.log("gateway data :", data)
    console.log(data.isActive)
    if (data.isActive) {
      this.confirmationService.confirm('md', 'Are you sure?', 'Want to Inactive payment gateway ' + data.name)
        .then((confirmed) => {
          if (confirmed) {
            this.commonService.putData(environment.paymentgatewayStatus + "/" + data.id, null).subscribe(
              (res: ResponseData) => {
                console.log(res)
                this.notifyService.showSuccess("payment gateway successfully Inactive..", "Thanks!");
                this.paymentgatewayList(this.pageNo, this.pageSize);
              },
              (error) => {
                console.log(error);
                this.notifyService.showWarning("payment gateway not Inactive..", "Fail!");
              }
            );
          }
        })
        .catch(() => { });
    }
    else {
      this.confirmationService.confirm('md', 'Are you sure?', 'Want to Activated payment gateway ' + data.name)
        .then((confirmed) => {
          if (confirmed) {
            this.commonService.putData(environment.paymentgatewayStatus + "/" + data.id, null).subscribe(
              (res: ResponseData) => {
                console.log(res)
                this.notifyService.showSuccess("payment gateway Activated..", "Thanks!");
                this.paymentgatewayList(this.pageNo, this.pageSize);
              },
              (error) => {
                console.log(error);
                this.notifyService.showWarning("payment gateway not Activated..", "Fail!");
              }
            );
          }
        })
        .catch(() => { });
    }
  }

  deleteConfirm(data) {
    console.log('event delete ', data.id);
    let text = "Are you confirm! Payment Gateway will be deleted?";
    if (confirm(text) == true) {
      this.commonService.putData(environment.deletePaymentgateway + "/" + data.id, null).subscribe(
        (res: any) => {
          console.log(res)
          this.notifyService.showSuccess("Payment Gateway successfully deleted..", "Thanks!");
          this.paymentgatewayList(this.pageNo, this.pageSize);
        },
        (error) => {
          console.log(error);
          this.notifyService.showWarning("Payment Gateway not deleted..", "Fail!");
        }
      );
    }
  }
  pageChangeEvent(pageNo: number) {
    this.pageNo = pageNo;
    this.paymentgatewayList(this.pageNo, this.pageSize);
  }


  pageChangeEventLogHistory(pageNo: number){
    this.pageNoLog = pageNo;
    this.getPgwStatusLogHistory(this.pgwId);
  }
  openPgwStatusLogHistory(content, data) {
    this.pgwId = data.id;
    this.getPgwStatusLogHistory(data.id);
    this.modalService.open(content, { size: 'xl', ariaLabelledBy: 'modal-basic-title' }).result.then((result) => {
      this.closeResult = `Closed with: ${result}`;
    }, (reason) => {
      this.closeResult = `Dismissed ${this.getDismissReason(reason)}`;
    });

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
  getPgwStatusLogHistory(pgwId){
    this.commonService.getData(environment.pgwLogHistory +'/'+pgwId+'/'+this.pageNoLog+'/'+this.pageSizeLog).subscribe(
      (res: any) => {
        this.Log_History= res.data;
        this.totalRecorLog = res.totalRecords;
        console.log(this.Log_History)
      },
      (error) => {
        console.log(error)
      }
    );
  }

  getMenuPermissionList()
  {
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
}
