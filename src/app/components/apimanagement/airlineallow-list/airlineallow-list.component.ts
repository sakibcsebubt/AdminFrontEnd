import {HttpClient} from '@angular/common/http';
import {Component, HostListener, OnInit} from '@angular/core';
import {FormBuilder, FormGroup} from '@angular/forms';
import {Router} from '@angular/router';
import {CommonService} from 'src/app/shared/service/common.service';
import {ConfirmationService} from 'src/app/shared/service/confirmation.service';
import {NotificationService} from 'src/app/shared/service/notification.service';
import {environment} from 'src/environments/environment';
import {ClientSettings} from 'src/settings/clientSettings';
import { ModalDismissReasons, NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { AirlineAllowListHistoryComponet } from './airlineallow-list-history/airlineallow-list-history.component';

@Component({
  selector: 'app-airlineallow-list',
  templateUrl: './airlineallow-list.component.html',
  styleUrls: ['./airlineallow-list.component.scss']
})
export class AirlineallowListComponent implements OnInit {
  client: ClientSettings = new ClientSettings();
  clientInfo: any;
  public airlineBlockSearchForm: FormGroup;
  public airlineBlockList = [];
  public apiList = [];
  pageNo = 1;
  pageSize = 30;
  totalRecords: number;
  isPageLoading = true;
  public actionPermission_list =[];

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
          : `calc(100vh - ${style.marginTop} - 220px`;
      }
    }, 0.5);
  }

  constructor(private formBuilder: FormBuilder,
              private confirmationService: ConfirmationService,
              private http: HttpClient,
              public commonService: CommonService,
              private router: Router,
              private notifyService: NotificationService,
              private modalService: NgbModal) {
    this.createAccountForm();
  }

  createAccountForm() {
    this.airlineBlockSearchForm = this.formBuilder.group({
      apiName: [''],
      airlineName: [''],
      userName: [''],
      origin: [''],
      destination: [''],
      apiId: [null],
      ChannelType: ['']
    });
  }

  ngOnInit() {
    this.clientInfo = this.client.getClientInfo();
    this.getMenuPermissionList();
    this.airlineblockList();
    this.getApiList();
  }

  airlineblockList() {
    this.commonService.postData(environment.airlineblockGetAll + `?isAllowed=true&isPageLoading=${this.isPageLoading}&pageNumber=${this.pageNo}&pageSize=${this.pageSize}`, this.airlineBlockSearchForm.value).subscribe(
      (res: any) => {
        this.airlineBlockList = res.data;
        this.totalRecords = res.totalRecords;
        console.log(this.airlineBlockList);
      },
      (error) => {
        console.log(error);
      }
    );
  }

  createEvent() {
    localStorage.setItem('rowData', '');
    this.router.navigate(['/apis/airlineallow-entry']);

  }

  customEvent(event, data) {
    switch (event) {
      case 'configEvent':
        localStorage.setItem('rowData', JSON.stringify(data));
        this.router.navigate(['/apis/vendorconfig']);
        break;
        case 'statusEvent':
          this.airlineStatusChange(data)
          break;
      case 'deleteEvent':
        this.deleteConfirm(data);
        break;
    }
  }
  airlineStatusChange(data) {
    if(data.isActive){
      this.confirmationService.confirm('md','Are you sure?', 'Want to Inactive Airline '+data.airlineName)
      .then((confirmed) => {
        if(confirmed){
          this.commonService.putData(environment.airlineallowStatus+"/"+data.id+"/"+false, null).subscribe(
            (res: any) => {
              console.log(res)
              this.notifyService.showSuccess("Api successfully Inactive..","Thanks!");
              this.airlineblockList();
            },
            (error) => {
              console.log(error);
              this.notifyService.showWarning("Api not Inactive..","Fail!");
            }
          );
        }
      })
      .catch(() =>
      {});
    }
    else{
      this.confirmationService.confirm('md','Are you sure?', 'Want to Activate Airline '+data.airlineName)
      .then((confirmed) => {
        if(confirmed){
          this.commonService.putData(environment.airlineallowStatus+"/"+data.id+"/"+true, null).subscribe(
            (res: any) => {
              console.log(res)
              this.notifyService.showSuccess("Api successfully Activated..","Thanks!");
              this.airlineblockList();
            },
            (error) => {
              console.log(error);
              this.notifyService.showWarning("Api not Activated..","Fail!");
            }
          );
        }
      })
      .catch(() =>
      {});
    }
  }
  deleteConfirm(data) {
    this.confirmationService.confirm('md', 'Are you sure?', 'Want to delete ' + data.airlineName)
      .then((confirmed) => {
        if (confirmed) {
          this.commonService.putData(environment.deleteAirlineblock + '/' + data.id, null).subscribe(
            (res: any) => {
              this.notifyService.showSuccess('Airline Allow successfully deleted..', 'Thanks!');
              this.airlineblockList();
            },
            (error) => {
              console.log(error);
              this.notifyService.showWarning('Airline Allow not deleted..', 'Fail!');
            }
          );
        }
      })
      .catch((err) => {
        console.log(err);
      });
  }

  getApiList() {
    this.commonService.getData(environment.apisWithoutAllOptionDeopdownList).subscribe(
      (res: any) => {
        this.apiList = res;
      },
      error => {
        // this.notifyService.showError("Data Not Found.", "Please Try again!");
      }
    );
  }

  onApiSelected() {
    this.airlineblockList();
  }

  SearchAirlineBlock() {
    this.pageNo = 1;
    this.airlineblockList();
  }

  pageChangeEvent(pageNo: number) {
    this.pageNo = pageNo;
    this.airlineblockList();
  }

  onClickClear() {
    this.airlineBlockSearchForm.reset();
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
  openHistory(data) {
    const modalRef = this.modalService.open(AirlineAllowListHistoryComponet, {
      size: 'xl',
      backdrop: 'static',
      scrollable: true
    });
    modalRef.componentInstance.data = data;

    modalRef.result.then(() => {
    });
  }
}
