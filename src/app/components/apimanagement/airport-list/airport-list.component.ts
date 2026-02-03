import { HttpClient } from '@angular/common/http';
import { Component, HostListener, OnInit } from '@angular/core';
import { FormBuilder, FormGroup } from '@angular/forms';
import { Router } from '@angular/router';
import { ModalDismissReasons, NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { ToastrService } from 'ngx-toastr';
import { CommonService } from 'src/app/shared/service/common.service';
import { ConfirmationService } from 'src/app/shared/service/confirmation.service';
import { NotificationService } from 'src/app/shared/service/notification.service';
import { environment } from 'src/environments/environment';
import { ClientSettings } from 'src/settings/clientSettings';

@Component({
  selector: 'app-airport-list',
  templateUrl: './airport-list.component.html',
  styleUrls: ['./airport-list.component.scss']
})
export class AirportListComponent implements OnInit {
  client: ClientSettings = new ClientSettings();
  clientInfo: any;

  public airportSearchForm: FormGroup;
  public actionPermission_list =[];
  public airportListFromDb = [];
  public countryList = [];
  pageNo = 1;
  pageSize = 30;
  totalRecords: number;
  totalRecordLog: number;
  pageNoLog = 1;
  airportId: any;
  LogHistory = [];
  pageSizeLog = 30;
  closeResult: string;
  countryName: string;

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
          : `calc(100vh - ${style.marginTop} - 200px`;
      }
    }, 0.5);
  }

  constructor(private modalService: NgbModal,
    private formBuilder: FormBuilder,
    private confirmationService: ConfirmationService,
    public commonService: CommonService,
    private router: Router,
    private notifyService: NotificationService) {
  }

  ngOnInit() {
    this.clientInfo = this.client.getClientInfo();
    this.getMenuPermissionList();
    this.createAccountForm();
    this.airportList();
    this.getCountryList();
  }

  createAccountForm() {
    this.airportSearchForm = this.formBuilder.group({
      airportName: [''],
      code: [''],
      country: [null],
      city: [null],
    });
  }

  airportList() {

    // this.pageNo = 1;
    
    this.commonService.postData(environment.airportgetall + `?pageNumber=${this.pageNo}&pageSize=${this.pageSize}`,
      this.airportSearchForm.value).subscribe(
        (res: any) => {

          this.airportListFromDb = res.data;
          this.totalRecords = res.totalRecords;
        },
        () => {
        }
      );
  }
  search()
  {
    this.pageNo = 1;
    this.airportList();
  }
  createEvent() {
    localStorage.setItem('rowData', '');
    this.router.navigate(['/apis/airport-entry/Add']);

  }

  customEvent(event, data) {
    switch (event) {
      case 'editEvent':
        localStorage.setItem('rowData', JSON.stringify(data));
        this.router.navigate(['/apis/airport-entry/Edit']);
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
          this.commonService.putData(environment.deleteAirport + '/' + data.id, null).subscribe(
            () => {
              this.notifyService.showSuccess('Airport successfully deleted..', 'Thanks!');
              this.airportList();
            },
            (error) => {
              console.log(error);
              this.notifyService.showWarning('Airport not deleted..', 'Fail!');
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
    this.airportList();
  }

  onClickClear() {
    this.airportSearchForm.reset();
  }

  pageChangeEventLogHistory(pageNo: number) {
    this.pageNoLog = pageNo;
    this.getAirportStatusLogHistory(this.airportId);
  }

  openAirportStatusLogHistory(content, data) {
    this.airportId = data.id;
    this.getAirportStatusLogHistory(data.id);
    this.modalService.open(content, { size: 'xl', ariaLabelledBy: 'modal-basic-title' }).result.then((result) => {
      this.closeResult = `Closed with: ${result}`;
    }, () => {
    });

  }

  getAirportStatusLogHistory(airlineId) {
    this.commonService.getData(environment.airportLogHistory + '/' + airlineId + '/' + this.pageNoLog + '/' + this.pageSizeLog).subscribe(
      (res: any) => {
        this.LogHistory = res.data;
        this.totalRecordLog = res.totalRecords;
      },
      () => {
      }
    );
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

  getCountryList() {
    this.commonService.getData(environment.countryDrpodownList).subscribe(
      (res: any) => {
        this.countryList = res;
        console.log(this.countryList);
      });
  }
}
