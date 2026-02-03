import {Component, HostListener, OnInit} from '@angular/core';
import {FormBuilder, FormGroup} from '@angular/forms';
import {Router} from '@angular/router';
import {ModalDismissReasons, NgbModal} from '@ng-bootstrap/ng-bootstrap';
import {CommonService} from 'src/app/shared/service/common.service';
import {ConfirmationService} from 'src/app/shared/service/confirmation.service';
import {NotificationService} from 'src/app/shared/service/notification.service';
import {environment} from 'src/environments/environment';
import {ClientSettings} from 'src/settings/clientSettings';
import { AirlineBlockListHistoryComponet } from './airlineblock-list-history/airlineblock-list-history.component';

@Component({
  selector: 'app-airlineblock-list',
  templateUrl: './airlineblock-list.component.html',
  styleUrls: ['./airlineblock-list.component.scss']
})
export class AirlineblockListComponent implements OnInit {
  client: ClientSettings = new ClientSettings();
  clientInfo: any;

  public airlineBlockSearchForm: FormGroup;
  public airlineblock_list = []
  pageNo: number = 1;
  pageSize: number = 30;
  totalRecords: number;
  Log_History = [];
  pageSizeLog = 30;
  pageNoLog = 1;
  closeResult: string;
  airlineId: any;
  public actionPermission_list = [];

  constructor(private modalService: NgbModal, 
    private formBuilder: FormBuilder, 
    private confirmationService: ConfirmationService, 
    public _commonService: CommonService, 
    private router: Router, 
    private notifyService: NotificationService) {
    this.createAccountForm();
  }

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
          : `calc(100vh - ${style.marginTop} - 240px`;
      }
    }, 0.5);
  }

  ngOnInit() {
    this.clientInfo = this.client.getClientInfo();
    this.getMenuPermissionList();
    this.airlineBlockList();
    this.createAccountForm();
  }

  createAccountForm() {
    this.airlineBlockSearchForm = this.formBuilder.group({
      apiName: [''],
      airlineName: [''],
      userName: [''],
      origin: [''],
      destination: [''],
      channelType: ['B2B']
    })
  }

  airlineBlockList() {
    this._commonService.postData(environment.airlineblockGetAll + `?pageNumber=${this.pageNo}&pageSize=${this.pageSize}`, this.airlineBlockSearchForm.value)
      .subscribe((res: any) => {
          this.airlineblock_list = res.data;
          this.totalRecords = res.totalRecords;
          this.airlineblock_list.forEach(item => {
            const jt = /-/gi;
            item.journeyType = item.journeyType?.replace(jt, '\n');
            const od = /,/gi;
            item.originToShow = item.origin?.replace(od, ' | ');
            item.destinationToShow = item.destination?.replace(od, ' | ');
          })
        },
        (error) => {
          console.log(error)
        }
      );
  }

  createEvent() {
    localStorage.setItem("rowData", "");
    this.router.navigate(['/apis/airlineblock-entry/Add']);

  }

  customEvent(event, data) {
    switch (event) {
      case 'editEvent': {
        console.log(data)
        localStorage.setItem("rowData", JSON.stringify(data));
        this.router.navigate(['/apis/airlineblock-entry/Edit']);
      }

        break;
      case 'deleteEvent':
        this.deleteConfirm(data);
        break;
    }
  }

  deleteConfirm(data) {
    this.confirmationService.confirm('md', 'Are you sure?', 'Want to delete ' + data.airlineName)
      .then((confirmed) => {
        if (confirmed) {
          this._commonService.putData(environment.deleteAirlineblock + "/" + data.id, null).subscribe(
            (res: any) => {
              console.log(res)
              this.notifyService.showSuccess("Airline Block successfully deleted..", "Thanks!");
              this.airlineBlockList();
            },
            (error) => {
              console.log(error);
              this.notifyService.showWarning("Airline Block not deleted..", "Fail!");
            }
          );
        }
      })
      .catch((err) => {
        console.log(err)
      });
  }

  SearchAirlineBlock() {
    this.airlineBlockList();
  }

  pageChangeEvent(pageNo: number) {
    this.pageNo = pageNo;
    this.airlineBlockList();
  }

  onClickClear() {
    //this.airlineBlockSearchForm.reset();
    this.airlineBlockSearchForm.controls.apiName.setValue('')
    this.airlineBlockSearchForm.controls.airlineName.setValue('')
    this.airlineBlockSearchForm.controls.userName.setValue('')
    this.airlineBlockSearchForm.controls.origin.setValue('')
    this.airlineBlockSearchForm.controls.destination.setValue('')
    this.airlineBlockSearchForm.controls.channelType.setValue(true);
    //this.airlineblockList();
  }

  loadUser(channel) {
    this.airlineBlockSearchForm.controls.channelType.setValue(channel);
    this.airlineBlockList();
  }

  pageChangeEventLogHistory(pageNo: number) {
    this.pageNoLog = pageNo;
    this.getAdminPinStatusLogHistory(this.airlineId);
  }

  openAirlineBlockStatusLogHistory(content, data) {
    this.airlineId = data.id;
    this.getAdminPinStatusLogHistory(data.id);
    this.modalService.open(content, {size: 'xl', ariaLabelledBy: 'modal-basic-title'}).result.then((result) => {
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

  getAdminPinStatusLogHistory(airlineId) {
    this._commonService.getData(environment.airlineBlockLogHistory + '/' + airlineId + '/' + this.pageNoLog + '/' + this.pageSizeLog).subscribe(
      (res: any) => {
        this.Log_History = res.data;
        this.totalRecords = res.totalRecords;
        console.log(this.Log_History)
      },
      (error) => {
        console.log(error)
      }
    );
  }

  getMenuPermissionList() {
    this._commonService.GetRoleWiseActionsPermission(this.router.url).subscribe(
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
    const modalRef = this.modalService.open(AirlineBlockListHistoryComponet, {
      size: 'xl',
      backdrop: 'static',
      scrollable: true
    });
    modalRef.componentInstance.data = data;

    modalRef.result.then(() => {
    });
  }
}
