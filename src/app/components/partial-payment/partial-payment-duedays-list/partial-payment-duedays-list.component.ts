import { DatePipe } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { Component, HostListener, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { ModalDismissReasons, NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { NgxSpinnerService } from 'ngx-spinner';
import { ToastrService } from 'ngx-toastr';
import { ResponseData } from 'src/app/shared/models/ResponseData';
import { CommonService } from 'src/app/shared/service/common.service';
import { ConfirmationService } from 'src/app/shared/service/confirmation.service';
import { NotificationService } from 'src/app/shared/service/notification.service';
import { environment } from 'src/environments/environment';
import { ClientSettings } from 'src/settings/clientSettings';
import { PartialPaymentDueDaysHistoryComponent } from './partial-payment-duedays-history/partial-payment-duedays-history.component';

@Component({
  selector: 'app-partial-payment-duedays-list',
  templateUrl: './partial-payment-duedays-list.component.html',
  styleUrls: ['./partial-payment-duedays-list.component.scss'],
})
export class PartialPaymentDuedaysListComponent implements OnInit {
  public partialPaymentDueDaysList = [];
  pageNo = 1;
  pageSize = 30;
  totalRecords: number;
  clientInfo: any;
  public status = false;
  public closeResult: string;
  public AddorEditFlag: boolean = true;
  client: ClientSettings = new ClientSettings();

  public searchForm: FormGroup;
  public paymentDaysconfigForm: FormGroup;

  public actionPermission_list = [];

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
    public commonService: CommonService,
    private formBuilder: FormBuilder,
    private router: Router,
    private datePipe: DatePipe,
    private confirmationService: ConfirmationService,
    private modalService: NgbModal,
    private http: HttpClient,
    private toastr: ToastrService,
    private spinner: NgxSpinnerService,
    private notifyService: NotificationService
  ) {
    this.createForm();
  }

  ngOnInit(): void {
    this.clientInfo = this.client.getClientInfo();
    this.getMenuPermissionList();
    this.search();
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

  createForm() {
    this.searchForm = this.formBuilder.group({
      isGroupFare: [0],
    });

    this.searchForm.valueChanges.subscribe((value) => {
      this.search();
    });

    this.paymentDaysconfigForm = this.formBuilder.group({
      id: [0],
      startDay: [null, [Validators.required]],
      endDay: [null],
      dueDays: [null, [Validators.required]],
      isGroupFare: [0],
    });
  }

  openHistory(data) {
    const modalRef = this.modalService.open(
      PartialPaymentDueDaysHistoryComponent,
      {
        size: 'xl',
        backdrop: 'static',
        scrollable: true,
      }
    );
    modalRef.componentInstance.data = data;

    modalRef.result.then(() => {});
  }

  openConfigmodalForm(content, data) {
    this.paymentDaysconfigForm.reset();
    this.paymentDaysconfigForm.controls.isGroupFare.setValue(0);

    if (data != null) {
      this.AddorEditFlag = false;
      console.log(data);
      this.paymentDaysconfigForm.controls.id.setValue(data.id);
      this.paymentDaysconfigForm.controls.startDay.setValue(data.startDay);
      this.paymentDaysconfigForm.controls.endDay.setValue(data.endDay);
      this.paymentDaysconfigForm.controls.dueDays.setValue(data.dueDays);
      this.paymentDaysconfigForm.controls.isGroupFare.setValue(data.isGroupFare ? 1 : 0);

      this.modalService
        .open(content, { size: 'md', ariaLabelledBy: 'modal-basic-title' })
        .result.then(
          (result) => {
            this.closeResult = `Closed with: ${result}`;
          },
          (reason) => {
            this.closeResult = `Dismissed ${this.getDismissReason(reason)}`;
          }
        );
    } else {
      console.log('menu data :', data);
      this.AddorEditFlag = true;
      this.modalService
        .open(content, { size: 'md', ariaLabelledBy: 'modal-basic-title' })
        .result.then(
          (result) => {
            this.closeResult = `Closed with: ${result}`;
          },
          (reason) => {
            this.closeResult = `Dismissed ${this.getDismissReason(reason)}`;
          }
        );
    }
  }

  private getDismissReason(reason) {
    if (reason === ModalDismissReasons.ESC) {
      return 'by pressing ESC';
    } else if (reason === ModalDismissReasons.BACKDROP_CLICK) {
      return 'by clicking on a backdrop';
    } else {
      return `with: ${reason}`;
    }
  }

  LengthValidation(data, type) {
    if (data != null) {
      var stringData = data.toString();
      if (stringData.length >= 9) {
        if (type == 1) {
          this.paymentDaysconfigForm.controls.startDay.setValue(
            parseInt(stringData.substring(0, stringData.length - 1))
          );
        } else if (type == 2) {
          this.paymentDaysconfigForm.controls.endDay.setValue(
            parseInt(stringData.substring(0, stringData.length - 1))
          );
        } else if (type == 3) {
          this.paymentDaysconfigForm.controls.dueDays.setValue(
            parseInt(stringData.substring(0, stringData.length - 1))
          );
        }
      }
    }
  }

  OnModalSubmit() {
    let menuObj = {
      id:
        this.paymentDaysconfigForm.controls.id.value == null
          ? 0
          : this.paymentDaysconfigForm.controls.id.value,
      startDay: this.paymentDaysconfigForm.controls.startDay.value ?? 0,
      endDay: this.paymentDaysconfigForm.controls.endDay.value,
      dueDays: this.paymentDaysconfigForm.controls.dueDays.value ?? 0,
      isGroupFare: this.paymentDaysconfigForm.controls.isGroupFare.value ?? 0
    };
    console.log('PaymentDueDateItem response :', menuObj);

    if (menuObj.id === 0) {
      this.commonService
        .postData(environment.createDueDaysConfig, menuObj)
        .subscribe(
          (res: any) => {
            console.log('PaymentDueDateItem response :', res);
            if (res.isSuccess === true) {
              this.notifyService.showSuccess(res.message, 'Thanks!');
              this.paymentDaysconfigForm.reset();
              this.getPartialPaymentDueDaysList();
              this.modalService.dismissAll();
            } else {
              this.notifyService.showWarning(
                res?.message ?? 'PaymentDueDateItem not created..',
                'Fail!'
              );
            }
          },
          (error) => {
            this.notifyService.showWarning(
              'Error. PaymentDueDateItem not created..',
              'Fail!'
            );
            console.log(error);
          }
        );
    } else {
      this.commonService
        .postData(environment.createDueDaysConfig, menuObj)
        .subscribe(
          (res: any) => {
            console.log(res, 'Final Resonse.', res);

            if (res.isSuccess == true) {
              this.notifyService.showSuccess(
                res?.message ?? 'PaymentDueDateItem successfully updated..',
                'Thanks!'
              );
              this.paymentDaysconfigForm.reset();
              this.getPartialPaymentDueDaysList();
              this.modalService.dismissAll();
            } else {
              this.notifyService.showWarning(
                res?.message ?? 'PaymentDueDateItem not updated..',
                'Fail!'
              );
            }
          },
          (error) => {
            this.notifyService.showWarning(
              'Error. PaymentDueDateItem not updated..',
              'Fail!'
            );
            console.log(error);
          }
        );
    }
  }

  openConfigLogHistory(data, datae) {}

  getPartialPaymentDueDaysList() {
    const isGroupFare = this.searchForm.controls.isGroupFare.value ?? 0;

    this.commonService
      .getData(
        `${environment.getPartialPaymentDueDaysList}?isGroupFare=${
          isGroupFare > 0 ? 'true' : 'false'
        }`
      )
      .subscribe(
        (res: any) => {
          this.partialPaymentDueDaysList = res.data;
          //this.totalRecords = res.totalRecords;
          console.log(
            'partialPaymentDueDays List : ',
            this.partialPaymentDueDaysList
          );
        },
        (error) => {
          console.log(error);
        }
      );
  }

  // createEvent() {
  //   localStorage.setItem("rowDataCashback", "");
  //   this.router.navigate(['/settings/cashback-entry/Add']);
  // }

  // customEvent(e, flag, data) {
  //   e.preventDefault();
  //   switch (flag) {
  //     case 1:
  //       localStorage.setItem('rowDataCashback', JSON.stringify(data));
  //       this.router.navigate(['/settings/cashback-entry/Edit']);
  //       break;
  //     case 0:
  //       this.deleteConfirm(data);
  //       break;
  //     case 2:
  //       this.changeStatus(0, data);
  //       break;
  //     case 3:
  //       this.changeStatus(1, data);
  //       break;
  //     case 4: {
  //       localStorage.setItem("CBhistoryData", JSON.stringify(data));
  //       window.open('/settings/cashback-history/' + data.id, '_blank');
  //     }
  //   }
  // }

  // deleteConfirm(data) {
  //   this.confirmationService.confirm('md', 'Are you sure?', 'Want to Delete  Cashback Item " ' + data.purpose + ' "')
  //     .then((confirmed) => {
  //       if (confirmed) {
  //         this.commonService.putData(environment.removecashback + '/' + data.id, null).subscribe(
  //           (res: ResponseData) => {
  //             console.log(res);
  //             this.notifyService.showSuccess('Cashback Item successfully Deleted..', 'Thanks!');
  //             this.search();
  //           },
  //           (error) => {
  //             console.log(error);
  //             this.notifyService.showWarning('Item not Deleted..', 'Fail!');
  //           }
  //         );
  //       }
  //     })
  //     .catch(() => {
  //     });
  // }

  // changeStatus(status, data) {
  //   if (status === 0) {
  //     this.confirmationService.confirm('md', 'Are you sure?', 'Want to Inactive this Cashback Item " ' + data.purpose + ' "')
  //       .then((confirmed) => {
  //         if (confirmed) {
  //           this.commonService.putData(environment.changeStatuscashback + '/' + data.id, null).subscribe(
  //             (res: ResponseData) => {
  //               console.log(res);
  //               this.search();
  //               this.notifyService.showSuccess('Cashback Item successfully Inactive..', 'Thanks!');
  //             },
  //             (error) => {
  //               console.log(error);
  //               this.notifyService.showWarning('Cashback Item not Inactive..', 'Fail!');
  //             }
  //           );
  //         }
  //       })
  //       .catch(() => {
  //       });
  //   } else {
  //     this.confirmationService.confirm('md', 'Are you sure?', 'Want to Activated this Cashback Item " ' + data.purpose + ' "')
  //       .then((confirmed) => {
  //         if (confirmed) {
  //           this.commonService.putData(environment.changeStatuscashback + '/' + data.id, null).subscribe(
  //             (res: ResponseData) => {
  //               console.log(res);
  //               this.search();
  //               this.notifyService.showSuccess('Cashback Item Activated..', 'Thanks!');
  //             },
  //             (error) => {
  //               console.log(error);
  //               this.notifyService.showWarning('Cashback Item not Activated..', 'Fail!');
  //             }
  //           );
  //         }
  //       })
  //       .catch(() => {
  //       });
  //   }
  // }

  search() {
    this.getPartialPaymentDueDaysList();
  }

  pageChangeEvent(pageNo: number) {
    this.pageNo = pageNo;
    this.getPartialPaymentDueDaysList();
  }
}
