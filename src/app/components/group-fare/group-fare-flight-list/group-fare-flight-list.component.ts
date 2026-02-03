import { Component, HostListener, OnInit } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { FormBuilder, FormGroup } from '@angular/forms';
import { Router } from '@angular/router';
import { ToastrService } from 'ngx-toastr';
import { CommonService } from 'src/app/shared/service/common.service';
import { ConfirmationService } from 'src/app/shared/service/confirmation.service';
import { NotificationService } from 'src/app/shared/service/notification.service';
import { environment } from 'src/environments/environment';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { GroupFareFlightFormComponent } from '../group-fare-flight-form/group-fare-flight-form.component';
import { GroupFare } from '../group-fare.model';
import { FlightLogHistoryComponent } from '../flight-log-history/flight-log-history.component';


@Component({
  selector: 'app-group-fare-flight-list',
  templateUrl: './group-fare-flight-list.component.html',
  styleUrls: ['./group-fare-flight-list.component.scss'],
})
export class GroupFareFlightListComponent implements OnInit {
  public isCollapsed = false;
  public groupFareFlightSearchForm: FormGroup;
  public totalRecords: number;
  public currentPageNumber: number;
  public pageSize: number;
  public groupFareFlightList: GroupFare[] = [];
  public airportList = [];
  public airlineList = [];
  public actionPermission_list = [];
  public pageSizeList = [];

  constructor(
    private formBuilder: FormBuilder,
    private confirmationService: ConfirmationService,
    public _commonService: CommonService,
    private router: Router,
    private toastr: ToastrService,
    private notifyService: NotificationService,
    public modalService: NgbModal
  ) {}

  ngOnInit() {
    this.getMenuPermissionList();
    this.createFlightForm();
    this.getFlights();
    this.getAirportList();
    this.getAirlineList();
    this.pageSizeList = this._commonService.GetItemPerPage();
  }

  createFlightForm() {
    this.groupFareFlightSearchForm = this.formBuilder.group({
      from: [null],
      to: [null],
      airlineCode: [null],
      flightFromDate: [null],
      flightToDate: [null],
      isEnabled: [true],
      prettyId: [null],
      pageNumber: [1],
      pageSize: [30],
    });

    this.groupFareFlightSearchForm.controls.pageSize.valueChanges.subscribe(() => {
      this.groupFareFlightSearchForm.controls.pageNumber.setValue(1);
    })
  }

  getFlights() {
    this._commonService
      .getDataUsingModel(
        environment.GroupFareList,
        this.groupFareFlightSearchForm.value
      )
      .subscribe(
        (res: any) => {
          this.groupFareFlightList = res.data;
          this.totalRecords = res.totalRecords;
          this.currentPageNumber = res.currentPageNumber;
          this.pageSize = res.pageSize;
        },
        (error) => {
          console.log(error);
        }
      );
  }

  openFlightForm(groupFare?: GroupFare) {
    const modalRef = this.modalService.open(GroupFareFlightFormComponent,{ size: 'xl', ariaLabelledBy: 'modal-basic-title', backdrop: 'static' });
    modalRef.componentInstance.groupFare = groupFare;
    modalRef.componentInstance.airportList = this.airportList;
    modalRef.componentInstance.airlineList = this.airlineList;

    modalRef.componentInstance.closeEvent.subscribe(() => {
      this.getFlights();
    });
  }

  onClickViewPassenger(data: GroupFare) {
    this.router.navigate(['/group-fare/passenger-list', data.groupFareFlight.id]);
  }

  getAirportList() {
    this._commonService.getData(environment.AirportsDropdown).subscribe(
      (res: any) => {
        this.airportList = res.filter(a => a.id != 0);
      },
      (error) => {}
    );
  }

  getAirlineList() {
    this._commonService.getData(environment.airlineListDropdown).subscribe(
      (res: any) => {
        this.airlineList = res;
      },
      (error) => {}
    );
  }

  customEvent(event, data) {
    switch (event) {
      case 'editEvent':
        this.openFlightForm(data);
        break;
      case 'deleteEvent':
        this.deleteConfirm(data);
        break;
      case 'logEvent':
        this.openFlightLog(data);
        break;
      case 'viewPassengerEvent':
        window.open('/group-fare/passenger-list/' + data.groupFareFlight.id, '_blank');
         //this.onClickViewPassenger(data);
        break;
      case 'bookPassengerEvent':
        window.open('/group-fare/book-flight/' + data.groupFareFlight.id, '_blank');
        break;
    }
  }

  openFlightLog(data: GroupFare) {
    const modalRef = this.modalService.open(FlightLogHistoryComponent, {
      size: 'xl',
      //backdrop: 'static',
      scrollable: true
    });
    modalRef.componentInstance.data = data;

    // modalRef.result.then(() => {
    // });
  }

  deleteConfirm(data: GroupFare) {
    this.confirmationService
      .confirm('md', 'Delete Confirmation', 'Do you really want to delete this flight ?', 'OK', 'Cancel', 'red')
      .then((confirmed) => {
        if (confirmed) {
          this._commonService
            .deleteData(environment.DeleteGroupFare + `?flightId=${data.groupFareFlight.id}`)
            .subscribe(
              (res: any) => {
                this.notifyService.showSuccess(
                  'Flight successfully deleted.',
                  'Thanks!'
                );
                this.getFlights();
              },
              (error) => {
                this.notifyService.showWarning(
                  "Couldn't delete flight.",
                  'Failed!'
                );
              }
            );
        }
      })
      .catch((err) => {
        console.log(err);
      });
  }

  clearForm() {
    this.groupFareFlightSearchForm.reset();
    this.groupFareFlightSearchForm.controls.pageNumber.setValue(1);
    this.groupFareFlightSearchForm.controls.pageSize.setValue(30);
    this.groupFareFlightSearchForm.controls.isEnabled.setValue(true);

    this.getFlights();
  }

  pageChangeEvent(pageNo: number) {
    this.groupFareFlightSearchForm.controls.pageNumber.setValue(pageNo);
    this.getFlights();
  }

  searchCollapse() {
    this.isCollapsed = !this.isCollapsed;
    this.onResize(null);
  }

  @HostListener('window:resize', ['$event'])
  onResize(event: any) {
    setTimeout(() => {
      const style = window.getComputedStyle(
        document.getElementById('main-page-body')
      );
      const searchElement = document.getElementById('search');
      const targetDiv = document.getElementById('auto-height');
      if (targetDiv) {
        targetDiv.style.maxHeight = searchElement
          ? `calc(100vh - ${style.marginTop} - ${searchElement.clientHeight}px - 180px)`
          : `calc(100vh - ${style.marginTop} - 80px`;
      }
    }, 0.5);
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
}
