import { Component, OnInit, HostListener } from '@angular/core';
import { FormBuilder, FormGroup } from '@angular/forms';
import { Router } from '@angular/router';
import { ResponseData } from 'src/app/shared/models/ResponseData';
import { CommonService } from 'src/app/shared/service/common.service';
import { ConfirmationService } from 'src/app/shared/service/confirmation.service';
import { NotificationService } from 'src/app/shared/service/notification.service';
import { environment } from 'src/environments/environment';
import { ClientSettings } from 'src/settings/clientSettings';

@Component({
  selector: 'app-cashback-list',
  templateUrl: './cashback-list.component.html',
  styleUrls: ['./cashback-list.component.scss']
})

export class CashbackListComponent implements OnInit {
  public cashbackList = [];
  pageNo = 1;
  pageSize = 30;
  public searchForm: FormGroup;
  totalRecords: number;
  clientInfo: any;
  public status = false;
  client: ClientSettings = new ClientSettings();
  public actionPermission_list = [];
  public depositTypes = [
    { id: '0', name: 'All' },
    { id: '1', name: 'Cheque' },
    { id: '2', name: 'Bank Deposit' },
    { id: '3', name: 'Bank Transfer' },
    { id: '4', name: 'Cash' },
    { id: '5', name: 'BKash' },
    { id: '6', name: 'Nagad' },
    { id: '7', name: 'POS Machine' },
    { id: '8', name: 'Online Deposit' },
  ];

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
          ? `calc(100vh - ${style.marginTop} - ${searchElement.clientHeight}px - 120px)`
          : `calc(100vh - ${style.marginTop} - 180px`;
      }
    }, 0.5);
  }

  constructor(public commonService: CommonService,
    private formBuilder: FormBuilder,
    private router: Router,
    private confirmationService: ConfirmationService,
    private notifyService: NotificationService,
  ) {
    this.createForm();
  }

  ngOnInit(): void {
    this.clientInfo = this.client.getClientInfo();
    this.getMenuPermissionList();
    this.search();
    this.onResize();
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
      categoryId: [null]
    })
  }

  getcashbackList() {
    this.commonService.getData(environment.cashBackConfigList + `?pageNumber=${this.pageNo}&pageSize=${this.pageSize}`).subscribe(
      (res: any) => {
        this.cashbackList = res.data.data;
        this.totalRecords = res.data.totalRecords;
        this.cashbackList.forEach((item: any) => {
          const depositTypeIdsArray = item.depositTypeId.split(',') ?? [];

          var depositeTypeIdStr = "";

          for (let i = 0; i < depositTypeIdsArray.length; i++) {
            const depositTypeName = this.getDepositTypeName(depositTypeIdsArray[i]);
            depositeTypeIdStr += depositTypeName;

            if (i < depositTypeIdsArray.length - 1) {
              depositeTypeIdStr += ', ';
            }
          }
          item.depositTypeName = depositeTypeIdStr;
        });
        console.log('cashback List : ', this.cashbackList);
      },
      (error) => {
        console.log(error);
      }
    );
  }

  getDepositTypeName(depositId: string): string {
    const depositType = this.depositTypes.find(x => x.id === depositId.toString());
    return depositType ? depositType.name : 'All';
  }

  createEvent() {
    localStorage.setItem("rowDataCashback", "");
    this.router.navigate(['/settings/cashback-entry/Add']);
  }

  customEvent(e, flag, data) {
    e.preventDefault();
    switch (flag) {
      case 1:
        localStorage.setItem('rowDataCashback', JSON.stringify(data));
        this.router.navigate(['/settings/cashback-entry/Edit']);
        break;
      case 0:
        this.deleteConfirm(data);
        break;
      case 2:
        this.changeStatus(0, data);
        break;
      case 3:
        this.changeStatus(1, data);
        break;
      case 4: {
        localStorage.setItem("CBhistoryData", JSON.stringify(data));
        window.open('/settings/cashback-history/' + data.id, '_blank');
      }
    }
  }

  deleteConfirm(data) {
    this.confirmationService.confirm('md', 'Are you sure?', 'Want to Delete  Cashback Item " ' + data.purpose + ' "')
      .then((confirmed) => {
        if (confirmed) {
          this.commonService.putData(environment.removecashback + '/' + data.id, null).subscribe(
            (res: ResponseData) => {
              console.log(res);
              this.notifyService.showSuccess('Cashback Item successfully Deleted..', 'Thanks!');
              this.search();
            },
            (error) => {
              console.log(error);
              this.notifyService.showWarning('Item not Deleted..', 'Fail!');
            }
          );
        }
      })
      .catch(() => {
      });
  }


  changeStatus(status, data) {
    if (status === 0) {
      this.confirmationService.confirm('md', 'Are you sure?', 'Want to Inactive this Cashback Item " ' + data.purpose + ' "')
        .then((confirmed) => {
          if (confirmed) {
            this.commonService.putData(environment.changeStatuscashback + '/' + data.id, null).subscribe(
              (res: ResponseData) => {
                console.log(res);
                this.search();
                this.notifyService.showSuccess('Cashback Item successfully Inactive..', 'Thanks!');
              },
              (error) => {
                console.log(error);
                this.notifyService.showWarning('Cashback Item not Inactive..', 'Fail!');
              }
            );
          }
        })
        .catch(() => {
        });
    } else {
      this.confirmationService.confirm('md', 'Are you sure?', 'Want to Activated this Cashback Item " ' + data.purpose + ' "')
        .then((confirmed) => {
          if (confirmed) {
            this.commonService.putData(environment.changeStatuscashback + '/' + data.id, null).subscribe(
              (res: ResponseData) => {
                console.log(res);
                this.search();
                this.notifyService.showSuccess('Cashback Item Activated..', 'Thanks!');
              },
              (error) => {
                console.log(error);
                this.notifyService.showWarning('Cashback Item not Activated..', 'Fail!');
              }
            );
          }
        })
        .catch(() => {
        });
    }
  }

  search() {
    this.getcashbackList();
  }

  pageChangeEvent(pageNo: number) {
    this.pageNo = pageNo;
    this.cashbackList = [];
    this.getcashbackList();
  }

  getStatus(From, To): (1 | 2 | 3) {
    const currentDate = new Date();
    currentDate.setMinutes(currentDate.getMinutes() - 1);

    From = From === null ? new Date() : From;
    To = To === null ? new Date() : To;
    const from = new Date(From);
    const to = new Date(To);

    if (to < currentDate) {
      return 3;
    } else if (from > new Date()) {
      return 2;
    } else {
      return 1;
    }
  }
}
