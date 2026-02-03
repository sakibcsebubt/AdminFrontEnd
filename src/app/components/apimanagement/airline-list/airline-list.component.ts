import {HttpClient} from '@angular/common/http';
import {Component, HostListener, OnInit} from '@angular/core';
import {FormBuilder, FormGroup} from '@angular/forms';
import {Router} from '@angular/router';
import {ModalDismissReasons, NgbModal} from '@ng-bootstrap/ng-bootstrap';
import {CommonService} from 'src/app/shared/service/common.service';
import {ConfirmationService} from 'src/app/shared/service/confirmation.service';
import {NotificationService} from 'src/app/shared/service/notification.service';
import {environment} from 'src/environments/environment';
import {ClientSettings} from 'src/settings/clientSettings';

@Component({
  selector: 'app-airline-list',
  templateUrl: './airline-list.component.html',
  styleUrls: ['./airline-list.component.scss']
})
export class AirlineListComponent implements OnInit {
  client: ClientSettings = new ClientSettings();
  clientInfo: any;
  public actionPermission_list =[];
  public airlineSearchForm: FormGroup;
  public airlinesList = [];
  pageNo = 1;
  pageSize = 30;
  totalRecords = 0;
  airlineId: any;
  pageNoLog = 1;
  LogHistory = [];
  pageSizeLog = 30;
  closeResult: string;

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

  constructor(private modalService: NgbModal,
              private formBuilder: FormBuilder,
              private confirmationService: ConfirmationService,
              private http: HttpClient,
              public commonService: CommonService,
              private router: Router,
              private notifyService: NotificationService) {
  }

  ngOnInit() {
    this.clientInfo = this.client.getClientInfo();
    this.getMenuPermissionList();
    this.createAccountForm();
    this.airlineList();
  }

  createAccountForm() {
    this.airlineSearchForm = this.formBuilder.group({
      airlineName: [''],
      code: [''],
      ChannelType: ['']
    });
  }

  airlineList() {
    this.commonService.postData(environment.airlineListAll + `?pageNumber=${this.pageNo}&pageSize=${this.pageSize}`,
      this.airlineSearchForm.value).subscribe(
      (res: any) => {
        this.airlinesList = res.data;
        this.totalRecords = res.totalRecords;
        console.log(this.airlinesList);
      },
      (error) => {
        console.log(error);
      }
    );
  }

  search() {
    this.pageNo = 1;
    this.airlineList();
  }

  createEvent() {
    localStorage.setItem('rowData', '');
    this.router.navigate(['/apis/airline-entry/Add']);

  }

  customEvent(event, data) {
    switch (event) {
      case 'editEvent':
        console.log(data);
        localStorage.setItem('rowData', JSON.stringify(data));
        this.router.navigate(['/apis/airline-entry/Edit']);
        break;
      case 'deleteEvent':
        this.deleteConfirm(data);
        break;
    }
  }

  deleteConfirm(data) {
    this.confirmationService.confirm('md', 'Are you sure?', 'Want to delete ' + data.name)
      .then((confirmed) => {
        if (confirmed) {
          this.commonService.putData(environment.deleteAirline + '/' + data.id, null).subscribe(
            (res: any) => {
              console.log(res);
              this.notifyService.showSuccess('Airline successfully deleted..', 'Success');
              this.airlineList();
            },
            (error) => {
              console.log(error);
              this.notifyService.showWarning('Airline not deleted..', 'Fail!');
            }
          );
        }
      })
      .catch((err) => {
        console.log(err);
      });
  }

  pageChangeEvent(pageNo: number) {
    this.pageNo = pageNo;
    this.airlineList();
  }

  onClickClear() {
    this.airlineSearchForm.reset();
  }

  pageChangeEventLogHistory(pageNo: number) {
    this.pageNoLog = pageNo;
    this.getAirlineStatusLogHistory(this.airlineId);
  }

  openAirlineStatusLogHistory(content, data) {
    this.airlineId = data.id;
    this.getAirlineStatusLogHistory(data.id);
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

  getAirlineStatusLogHistory(airlineId) {
    this.commonService.getData(environment.airlineLogHistory + '/' + airlineId + '/' + this.pageNoLog + '/' + this.pageSizeLog).subscribe(
      (res: any) => {
        this.LogHistory = res.data;
        this.totalRecords = res.totalRecords;
        console.log(this.LogHistory);
      },
      (error) => {
        console.log(error);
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
