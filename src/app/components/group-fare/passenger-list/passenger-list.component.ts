import { Component, HostListener, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { ToastrService } from 'ngx-toastr';
import { CommonService } from 'src/app/shared/service/common.service';
import { ConfirmationService } from 'src/app/shared/service/confirmation.service';
import { NotificationService } from 'src/app/shared/service/notification.service';
import { environment } from 'src/environments/environment';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { GroupFareFlightFormComponent } from '../group-fare-flight-form/group-fare-flight-form.component';
import { GroupFareFlight } from '../group-fare-flight.model';
import { GroupFarePassenger } from '../group-fare-passenger.model';
import { PassengerFormComponent } from '../passenger-form/passenger-form.component';
import { PassengerLogHistoryComponent } from '../passenger-log-history/passenger-log-history.component';
import { ClientSettings } from 'src/settings/clientSettings';
import { PassengerFormMultiComponent } from '../passenger-form-multi/passenger-form-multi.component';

@Component({
  selector: 'app-passenger-list',
  templateUrl: './passenger-list.component.html',
  styleUrls: ['./passenger-list.component.scss'],
})
export class PassengerListComponent implements OnInit {
  public isCollapsed = false;
  public groupFarePassengerSearchForm: FormGroup;
  public paxEntryForm: FormGroup;
  public totalRecords: number;
  public groupFarePassengerList: GroupFarePassenger[] = [];
  public countryList = [];
  public actionPermission_list = [];
  public clientSettings: any;
  public agentList: any[] = [];
  public holdRef: any = null;
  // public pageSizeList = [];
  public file: any;
  public partialPaymentEligibility: any = null;

  constructor(
    private formBuilder: FormBuilder,
    private confirmationService: ConfirmationService,
    public _commonService: CommonService,
    private router: Router,
    private toastr: ToastrService,
    private notifyService: NotificationService,
    public modalService: NgbModal,
    private route: ActivatedRoute
  ) {}

  ngOnInit() {
    this.clientSettings = new ClientSettings().getClientInfo();
    this.getMenuPermissionList();
    this.createPassengerSearchForm();
    this.createPaxEntryForm();
    this.getPassengers();
    this.getAgentList();
    this.getCountryList();
    // this.pageSizeList = this._commonService.GetItemPerPage();
  }

  getAgentList() {
    this._commonService
      .getData(environment.agentinfoDrpodownList)
      .subscribe((res: any) => {
        this.agentList = res;
      });
  }

  createPassengerSearchForm() {
    this.groupFarePassengerSearchForm = this.formBuilder.group({
      groupFareFlightId: [null],
      // country: [null],
      agent: [null],
      // pnr: [null],
      // pageNumber: [1],
      // pageSize: [30],
    });
  }

  createPaxEntryForm() {
    this.paxEntryForm = this.formBuilder.group({
      adultCount: [0, Validators.required],
      childCount: [0, Validators.required],
      passengerExcel: [null],
      agentId: [null],
      isPartialPaymentExcel: [0],
    });

    this.paxEntryForm.controls.agentId.valueChanges.subscribe((id) => {
      this.getPartialPaymentEligibility();
    });
  }

  getPassengers() {
    const flightId = this.route.snapshot.paramMap.get('flightId') ?? '';
    const agentId =
      this.groupFarePassengerSearchForm.controls.agent.value ?? '';

    this._commonService
      .getData(
        `${environment.GetGroupFarePassengers}?groupFareId=${flightId}&agentId=${agentId}`
      )
      .subscribe(
        (res: any) => {
          if (res.data && res.data.data) {
            this.groupFarePassengerList = res.data.data;
            this.totalRecords = this.groupFarePassengerList.length;
          }
        },
        (error) => {
          console.log(error);
        }
      );
  }

  // Only Used For Update
  openPassengerForm(groupFarePassenger?: GroupFarePassenger) {
    const modalRef = this.modalService.open(PassengerFormComponent, {
      size: 'xl',
      ariaLabelledBy: 'modal-basic-title',
      backdrop: 'static',
    });
    modalRef.componentInstance.groupFarePassenger = groupFarePassenger;
    modalRef.componentInstance.groupFareId =
      this.route.snapshot.paramMap.get('flightId');

    modalRef.componentInstance.closeEvent.subscribe(() => {
      this.getPassengers();
    });
  }

  // Only Used For Create
  openMultiPassengerForm() {
    const modalRef = this.modalService.open(PassengerFormMultiComponent, {
      size: 'xl',
      ariaLabelledBy: 'modal-basic-title',
      backdrop: 'static',
    });
    modalRef.componentInstance.groupFareId =
      this.route.snapshot.paramMap.get('flightId');
    modalRef.componentInstance.hr = this.holdRef;
    modalRef.componentInstance.paxCount = this.paxEntryForm.value;

    modalRef.componentInstance.closeEvent.subscribe(() => {
      this.getPassengers();
    });
  }

  getCountryList() {
    this._commonService.getData(environment.countryDrpodownList).subscribe(
      (res: any) => {
        this.countryList = res;
      },
      (error) => {}
    );
  }

  customEvent(event, data) {
    switch (event) {
      case 'editEvent':
        this.openPassengerForm(data);
        break;
      case 'deleteEvent':
        this.deleteConfirm(data);
        break;
      case 'logEvent': {
        window.open('/reports/markup-log/' + data.id, '_blank');
        break;
      }
    }
  }

  openLogHistory(data) {
    const modalRef = this.modalService.open(PassengerLogHistoryComponent, {
      size: 'xl',
      //backdrop: 'static',
      scrollable: true,
    });
    modalRef.componentInstance.data = data;

    // modalRef.result.then(() => {
    // });
  }

  deleteConfirm(data: GroupFareFlight) {
    this.confirmationService
      .confirm(
        'md',
        'Delete Confirmation',
        'Do you really want to delete this passenger?',
        'OK',
        'Cancel',
        'red'
      )
      .then((confirmed) => {
        if (confirmed) {
          this._commonService
            .deleteData(
              environment.DeleteGroupFarePassengers + `?Id=${data.id}`
            )
            .subscribe(
              (res: any) => {
                this.notifyService.showSuccess(
                  'Flight successfully deleted.',
                  'Thanks!'
                );
                this.getPassengers();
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
    this.groupFarePassengerSearchForm.reset();
    // this.groupFarePassengerSearchForm.controls.pageNumber.setValue(1);
    // this.groupFarePassengerSearchForm.controls.pageSize.setValue(30);

    this.getPassengers();
  }

  // pageChangeEvent(pageNo: number) {
  //   this.groupFarePassengerSearchForm.controls.pageNumber.setValue(pageNo);
  //   this.getPassengers();
  // }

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

  openPaxModal(content: any) {
    this.modalService
      .open(content, { size: 'md', backdrop: 'static' })
      .result.then(
        () => {},
        () => {}
      );
  }

  closePaxModal() {
    this.modalService.dismissAll();
    this.paxEntryForm.reset();
    this.paxEntryForm.patchValue({
      adultCount: 0,
      childCount: 0,
    });
  }

  submitPaxInfo() {
    this.modalService.dismissAll();
    this.holdRef = null;

    const flightId = this.route.snapshot.paramMap.get('flightId');

    this._commonService
      .postData(`${environment.groupFareHoldSeats}`, {
        groupFareId: flightId,
        adultCount: this.paxEntryForm.controls.adultCount.value,
        childCount: this.paxEntryForm.controls.childCount.value,
      })
      .subscribe((res: any) => {
        if (res.isSuccess) {
          this.holdRef = res.data.hr;
          this.openMultiPassengerForm();
        } else {
          this.notifyService.showError(res.message, 'Error');
        }
      });
  }

  submitPaxInfoFile() {
    this.modalService.dismissAll();
    this.holdRef = null;

    const flightId = this.route.snapshot.paramMap.get('flightId');

    this._commonService
      .postData(`${environment.groupFareHoldSeats}`, {
        groupFareId: flightId,
        adultCount: this.paxEntryForm.controls.adultCount.value,
        childCount: this.paxEntryForm.controls.childCount.value,
      })
      .subscribe((res: any) => {
        if (res.isSuccess) {
          this.holdRef = res.data.hr;
          this.uploadPassengerExcelFile();
        } else {
          this.notifyService.showError(res.message, 'Error');
        }
      });
  }

  uploadPassengerExcelFile() {
    const flightId = this.route.snapshot.paramMap.get('flightId');
    const agentId = this.paxEntryForm.controls.agentId.value ?? '';
    const isPartialPayment =
      this.paxEntryForm.controls.isPartialPaymentExcel.value > 0;

    if (!flightId || !agentId) {
      this.paxEntryForm.reset();
      this.file = null;
      return;
    }

    const formData = new FormData();
    formData.append('file', this.file);

    this._commonService
      .postFile(
        `${environment.uploadGroupFarePassengerExcel}?id=${flightId}&hr=${this.holdRef}&isPartialPayment=${isPartialPayment}&agentId=${agentId}`,
        formData
      )
      .subscribe((res: any) => {
        this.paxEntryForm.reset();
        this.file = null;

        if (res.isSuccess) {
          this.notifyService.showSuccess(res.message, 'Success');

          this.getPassengers();
        } else {
          this.notifyService.showError(res.message, 'Error');
        }
      });
  }

  onExcelPicked(event: Event) {
    this.file = (event.target as HTMLInputElement).files[0];
  }

  getPartialPaymentEligibility() {
    const flightId = this.route.snapshot.paramMap.get('flightId') ?? '';
    const agentId = this.paxEntryForm.controls.agentId.value ?? '';

    this._commonService
      .getData(
        `${environment.groupfarePartialPaymentEligibilityCheck}?groupFareId=${flightId}&agentId=${agentId}`
      )
      .subscribe((res: any) => {
        this.partialPaymentEligibility = res.data;
      });
  }

  onClickDownloadPassengerExcel() {
    const flightId = this.route.snapshot.paramMap.get('flightId') ?? '';

    if (flightId) {
      let url = `${environment.getGroupFareFlightWisePassengerExcel}?flightId=${flightId}`;

      this._commonService.nativeDownload(url);
    }
  }
}
