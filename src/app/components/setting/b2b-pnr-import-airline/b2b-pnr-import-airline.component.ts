import {Component, HostListener, OnInit} from '@angular/core';
import {CommonService} from 'src/app/shared/service/common.service';
import {NotificationService} from 'src/app/shared/service/notification.service';
import {environment} from 'src/environments/environment';
import {NgbModal} from "@ng-bootstrap/ng-bootstrap";
import {
  B2bPnrImportAirlineComponentHistory
} from "./b2b-pnr-import-airline-history/b2b-pnr-import-airline-history.component";

@Component({
  selector: 'app-b2b-pnr-import-airline',
  templateUrl: 'b2b-pnr-import-airline.component.html'
})
export class B2bPnrImportAirlineComponent implements OnInit {

  airlines: any[] = [];
  allowedAirlines: any[] = [];
  selectedAirlineId: number;
  entryListActive: boolean = false;
  pageSize = 30;
  pageNo = 1;
  totalRecords = 0;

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
    private notifyService: NotificationService,
    private modalService: NgbModal
  ) {
  }

  ngOnInit(): void {
    this.GetAirlineDropdown();
    this.getList();
  }

  GetAirlineDropdown() {
    this.commonService.getData(environment.airlineListDropdown)
      .subscribe((res: any) => {
        this.airlines = res;
      }, () => {
        this.notifyService.showError('Something Went Wrong', 'Error');
      })
  }

  addToList() {
    if (this.selectedAirlineId !== null && this.selectedAirlineId !== undefined) {
      this.commonService.getData(environment.b2bImportAirlineAdd + '?airlineId=' + this.selectedAirlineId)
        .subscribe((res: any) => {
          if (res.isSuccess === true) {
            this.notifyService.showSuccess(res.message, 'Success');
            this.getList();
          } else {
            this.notifyService.showError(res.message, 'Fail');
          }
          this.CancelEntry();
        }, () => {
          this.notifyService.showError('Something Went Wrong', 'Error');
          this.CancelEntry();

        })
    }
  }

  getList(pageNo = 1) {
    this.commonService.getData(environment.b2bImportAirlineList + `?pageSize=${this.pageSize}&pageNo=${pageNo}`)
      .subscribe((res: any) => {
        if (res.isSuccess === true) {
          this.allowedAirlines = res.data.data;
          this.totalRecords = res.data.totalRecords;
          this.pageNo = res.data.currentPageNumber;
          this.pageSize = res.data.pageSize
        } else {
          this.notifyService.showError('Something Went Wrong', 'Fail');
        }
      }, () => {
        this.notifyService.showError('Something Went Wrong', 'Error');
      })
  }

  CancelEntry() {
    this.selectedAirlineId = null;
    this.entryListActive = false;
  }

  pageChangeEvent(pageNo: number) {
    this.getList(pageNo);
  }

  toggle(target) {
    if (target !== null && target !== undefined) {
      this.commonService.getData(environment.toggleAirlineForB2BPnrImport + `?id=${target.id}&state=${target.activeForB2bImport}`)
        .subscribe((res: any) => {
          if (res.isSuccess === true) {
            this.notifyService.showSuccess(res.message, 'Success');
            this.getList();
          } else {
            this.notifyService.showError(res.message, 'Fail');
          }
        }, () => {
          this.notifyService.showError('Something Went Wrong', 'Error');
        })
    } else {
      this.notifyService.showError('Could Not Identify Data', 'Error')
    }
  }

  openHistory(id) {
    const modalRef = this.modalService.open(B2bPnrImportAirlineComponentHistory, {size: 'xl', backdrop: 'static', scrollable: true});
    modalRef.componentInstance.airlines = this.airlines;
    modalRef.componentInstance.airlineId = id;

    modalRef.result.then(result => {
    });
  }

}
