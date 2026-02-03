import { HttpClient } from '@angular/common/http';
import { Component, HostListener, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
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
  selector: 'app-payment-gateway-v2',
  templateUrl: './payment-gateway-v2.component.html',
  styleUrls: ['./payment-gateway-v2.component.scss']
})
export class PaymentGatewayV2Component implements OnInit {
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
  public paymentGatewayForm: FormGroup;
  // public formTitle: string = "Add Payment Gateway";
  public isEdit: boolean = false;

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

  constructor(
    private formBuilder: FormBuilder,
    private modalService: NgbModal,
    private http:HttpClient, 
    private confirmationService:ConfirmationService, 
    public commonService: CommonService,
    private router:Router,
    private toastr: ToastrService,
    private notifyService : NotificationService
  ) { 
    this.createForm();
  }

  ngOnInit(): void {
    this.clientInfo = this.client.getClientInfo();
    this.getMenuPermissionList();
    this.paymentgatewayList(this.pageNo, this.pageSize);
  }

  createForm() {
    this.paymentGatewayForm = this.formBuilder.group({
      id: [0],
      serviceType: [null],
      channelName: [null],
      gatewayName: [null],
      cardName: [null],
      isActive: [false],
      chargePercentage: [0, Validators.required]
    });
  }

  paymentgatewayList(pageNo, pageSize) {
    this.commonService.getData(environment.getActivePaymentGateway + `?gateWayTypeId=0&isAllActive=1&pageNumber=${pageNo}&pageSize=${pageSize}`).subscribe(
      (res: any) => {

        this.paymentgateway_list = res.data.data;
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
      // case 'editEvent':
      //   {
      //     localStorage.setItem("rowData", JSON.stringify(data));
      //     this.router.navigate(['/apis/paymentgateway-entry/Edit']);
      //   }
      //   break;

      case 'deleteEvent':
        this.deleteConfirm(data);
        break;

      case 'statusEvent':
        this.PaymentGatewayStatusChange(data)
        break;
    }
  }

  PaymentGatewayStatusChange(data) {
    const paymentGatewayObject = {
      id: data.id,
      chargePercentage: data.chargePercentage,
      isActive: data.isActive
    };

    if (data.isActive) {
      this.confirmationService.confirm('md', 'Are you sure?', 'Want to Inactive payment gateway ' + data.name)
        .then((confirmed) => {
          if (confirmed) {
            this.commonService.putData(environment.paymentGatewayUpdateV2, {...paymentGatewayObject, isActive: !paymentGatewayObject.isActive}).subscribe(
              (res: any) => {
                // console.log(res)
                if(res.isSuccess) {
                  this.notifyService.showSuccess("Payment gateway updated successfully.", "Thanks!");
                  this.paymentgatewayList(this.pageNo, this.pageSize);
                } else {
                  this.notifyService.showError(res.data, "Failed!");
                }
              },
              (error) => {
                // console.log(error);
                this.notifyService.showWarning("Couldn't deactivate payment gateway.", "Fail!");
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
            this.commonService.putData(environment.paymentGatewayUpdateV2, {...paymentGatewayObject, isActive: !paymentGatewayObject.isActive}).subscribe(
              (res: any) => {
                // console.log(res)
                if(res.isSuccess) {
                  this.notifyService.showSuccess("Payment gateway activated successfully.", "Thanks!");
                  this.paymentgatewayList(this.pageNo, this.pageSize);
                } else {
                  this.notifyService.showError(res.data, "Failed!");
                }
              },
              (error) => {
                // console.log(error);
                this.notifyService.showWarning("Payment gateway not Activated.", "Fail!");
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
    this.commonService.getData(environment.getPaymentGatewayV2Log + `?paymentGateWayId=${pgwId}&pageNumber=${this.pageNoLog}&pageSize=${this.pageSizeLog}`).subscribe(
      (res: any) => {
        this.Log_History= res.data.data;
        this.totalRecorLog = res.data.totalRecords;
        // console.log(this.Log_History)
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

  openPaymentGatewayForm(content, data) {
    if (data != null) {
      this.isEdit = true;
      // console.log(data)

      this.paymentGatewayForm.reset();

      this.paymentGatewayForm.controls.id.setValue(data.id);
      this.paymentGatewayForm.controls.serviceType.setValue(data.serviceType);
      this.paymentGatewayForm.controls.channelName.setValue(data.channelName);
      this.paymentGatewayForm.controls.gatewayName.setValue(data.name);
      this.paymentGatewayForm.controls.cardName.setValue(data.cardName);
      this.paymentGatewayForm.controls.isActive.setValue(data.isActive);
      this.paymentGatewayForm.controls.chargePercentage.setValue(data.chargePercentage);

      this.modalService.open(content, { size: 'md', ariaLabelledBy: 'modal-basic-title' }).result.then((result) => {
        this.closeResult = `Closed with: ${result}`;
      }, (reason) => {
        this.closeResult = `Dismissed ${this.getDismissReason(reason)}`;
      });
    }
    else {
      this.isEdit = false;

      console.log('menu data :', data)

      this.paymentGatewayForm.reset();

      this.modalService.open(content, { size: 'md', ariaLabelledBy: 'modal-basic-title' }).result.then((result) => {
        this.closeResult = `Closed with: ${result}`;
      }, (reason) => {
        this.closeResult = `Dismissed ${this.getDismissReason(reason)}`;
      });
    }
  }

  onPaymentGatewayFormSubmit() {
    const paymentGatewayObject = {
      id: this.paymentGatewayForm.controls.id.value,
      chargePercentage: this.paymentGatewayForm.controls.chargePercentage.value,
      isActive: this.paymentGatewayForm.controls.isActive.value
    }

    if (paymentGatewayObject.id === 0) {
      // Create
    } else {
      console.log(paymentGatewayObject);
      
      this.commonService.putData(environment.paymentGatewayUpdateV2, paymentGatewayObject).subscribe(
        (res: any) => {
          if (res.isSuccess) {
            console.log(res);
            this.notifyService.showSuccess("Payment Gateaway successfully updated..", "Thanks!");
            this.paymentGatewayForm.reset();
            window.location.reload();
            this.modalService.dismissAll();
          }
          else {
            this.notifyService.showWarning("Payment Gateway not updated..", "Fail!");
          }
        },
        (error) => {
          this.notifyService.showWarning("Payment Gateway not updated..", "Fail!");
          console.log(error)
        }
      );
    }
  }
}
