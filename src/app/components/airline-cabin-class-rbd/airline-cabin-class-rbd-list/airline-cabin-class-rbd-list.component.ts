import { Component, HostListener, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { CommonService } from 'src/app/shared/service/common.service';
import { ConfirmationService } from 'src/app/shared/service/confirmation.service';
import { NotificationService } from 'src/app/shared/service/notification.service';
import { environment } from 'src/environments/environment';
import { AirlineCabinClassRbdEntryComponent } from '../airline-cabin-class-rbd-entry/airline-cabin-class-rbd-entry.component';
import { AirlineCabinClassRbdHistoryComponent } from '../airline-cabin-class-rbd-history/airline-cabin-class-rbd-history.component';
import { DatePipe } from '@angular/common';
import { Data } from '../../tickets/ticketDetailsEditable/ticketDetailsEditable.component';

@Component({
    selector: 'app-airline-cabin-class-rbd-list',
    templateUrl: 'airline-cabin-class-rbd-list.component.html',
    styleUrls: ['airline-cabin-class-rbd-list.component.scss']
})
export class AirlineCabinClassRbdListComponent implements OnInit {
    isCollapsed = false;
    selectedAirlineCode: any = null;
    dropdownAirlineList = [];
    actionPermission_list = [];
    dataList = [];
    filteredDataList = [];

    cabinClassList = [
        { name: 'First Class', code: 'First', id: 1 },
        { name: 'Business Class', code: 'Business', id: 2 },
        { name: 'Premium Economy Class', code: 'Premium Economy', id: 3 },
        { name: 'Economy Class', code: 'Economy', id: 4 }
    ];

    @HostListener('window:resize', ['$event'])
    onResize() {
        setTimeout(() => {
            const style = window.getComputedStyle(document.getElementById('main-page-body'));
            const searchElement = document.getElementById('search');
            const targetDiv = document.getElementById('auto-height');
            if (targetDiv) {
                targetDiv.style.maxHeight = searchElement ? `calc(100vh - ${style.marginTop} - ${searchElement.clientHeight}px - 80px)` :
                    `calc(100vh - ${style.marginTop} - 80px`;
            }
        }, .5);
    }

    constructor(private modalService: NgbModal,
        public commonService: CommonService,
        private notifyService: NotificationService,
        private confirmationService: ConfirmationService,
        private router: Router,
        private datePipe: DatePipe
    ) {
        this.getDropDownAirlineList();
    }

    ngOnInit(): void {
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

    getDropDownAirlineList() {
        this.commonService.getData(environment.airlineListDropdown).subscribe
            ((res: any) => {
                this.dropdownAirlineList = res;
                this.getDataList();
            });
    }

    search() {

    }

    openCreateModal(data = null) {
        const modalRef = this.modalService.open(AirlineCabinClassRbdEntryComponent, { size: 'xl', backdrop: 'static', scrollable: true });
        modalRef.componentInstance.title = 'Airline & Cabin Class Wise RBD' + (data === null ? ' Create' : ' Update');
        modalRef.componentInstance.btnOkText = 'Save';
        modalRef.componentInstance.btnCancelText = 'Abort';
        modalRef.componentInstance.data = data;
        modalRef.componentInstance.cabinClassList = this.cabinClassList;
        modalRef.componentInstance.dropdownAirlineList = this.dropdownAirlineList;
        modalRef.componentInstance.existingData = this.dataList;
        modalRef.result.then((result) => {
            if (result === true) {
                this.getDataList();
            }
        }, () => { });
    }

    getDataList() {
        this.commonService.getData(environment.airline_cabin_class_rbd_getAll).subscribe((result: any) => {
            console.log(result);
            if (result.isSuccess === true) {
                this.dataList = result.data;
                this.dataList.forEach((element: any) => {
                    element.airlineName = this.dropdownAirlineList.find((x: any) => x.code === element.airlineCode)?.name;
                    element.cabinClassName = this.cabinClassList.find((x: any) => x.id === element.cabinClass)?.code;
                });
                this.filterData();
            } else {
                this.notifyService.showWarning(result.message, 'Fail');
            }
        }, () => {
            this.notifyService.showWarning('Something Went Wrong', 'Error');
        });
    }

    searchCollapse() {
        this.isCollapsed = !this.isCollapsed;
        this.onResize();
    }
    openHistory(data) {
        console.log(data);
        const modalRef = this.modalService.open(AirlineCabinClassRbdHistoryComponent, { size: 'xl', backdrop: 'static', scrollable: true });
        modalRef.componentInstance.rbdId = data.id;
    }

    fileDownloadJson() {
        this.commonService.nativeDownload(environment.airline_cabin_class_rbd_getAllAsFile, false)
    }

    deleteData(data) {
        this.confirmationService.confirm('lg', 'Confirm To Delete', `You Are About To Delete Airline (${data.airlineName}) Cabin Class (${data.cabinClassName}) RBD`, 'Confirm', 'Cancel', 'red')
            .then((confirmed) => {
                if (confirmed) {
                    this.commonService.deleteData(environment.airline_cabin_class_rbd_delete + '?id=' + data.id).subscribe(
                        (res: any) => {
                            if (res.isSuccess) {
                                this.notifyService.showSuccess(res.message, 'Success!');
                                this.getDataList();
                            } else {
                                this.notifyService.showError(res.message, 'Failed');
                            }
                        }, () => {
                            this.notifyService.showWarning('Something Went Wrong', 'Error');
                        });
                }
            });
    }

    filterData() {
        if (this.selectedAirlineCode === null || this.selectedAirlineCode === '' || this.selectedAirlineCode === undefined) {
            this.filteredDataList = this.dataList;
        } else {
            this.filteredDataList = this.dataList.filter(x => x.airlineCode === this.selectedAirlineCode);
        }
    }

    localDownload() {
        if (this.selectedAirlineCode === null || this.selectedAirlineCode === '' || this.selectedAirlineCode === undefined) {
            this.notifyService.showWarning('Please Select Airline', 'Warning');
        } else {
            let DataForDownload: any = [];
            const SortedData = this.filteredDataList.sort(this.customComparator);
            SortedData.forEach((element: any) => {
                const exists = DataForDownload.find((x: any) => x.Code === element.airlineCode);
                if (exists !== null && exists !== undefined && exists !== '') {
                    const cabin = {
                        CabinName: element.cabinClassName,
                        Rbds: element.rbd
                    }
                    exists.CabinClasses.push(cabin);
                } else {
                    const dataToPush = {
                        Code: element.airlineCode,
                        CabinClasses: []
                    };
                    const cabin = {
                        CabinName: element.cabinClassName,
                        Rbds: element.rbd
                    }
                    dataToPush.CabinClasses.push(cabin);
                    DataForDownload.push(dataToPush);
                }
            });

            const json = JSON.stringify(DataForDownload);
            const blob = new Blob([json], { type: 'application/json' });
            const url = window.URL.createObjectURL(blob);

            const link = document.createElement('a');
            link.href = url;
            const currentDate = new Date();
            const formattedDate = this.datePipe.transform(currentDate, 'dd_MMMM_yyyy_hh_mm_ss_a');
            link.download = `AirlineCabinClassRbd_${this.selectedAirlineCode}_${formattedDate}.json`;

            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
            window.URL.revokeObjectURL(url);
        }
    }

    customComparator(a: any, b: any): number {
        return a.cabinClass < b.cabinClass ? -1 : a.cabinClass > b.cabinClass ? 1 : 0;
    }
}
