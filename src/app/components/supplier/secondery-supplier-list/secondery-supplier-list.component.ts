import { Component, HostListener, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { CommonService } from 'src/app/shared/service/common.service';
import { ConfirmationService } from 'src/app/shared/service/confirmation.service';
import { NotificationService } from 'src/app/shared/service/notification.service';
import { environment } from 'src/environments/environment';
import { SeconderySupplierEntryComponent } from '../secondery-supplier-entry/secondery-supplier-entry.component';
import { SeconderySupplierEntryHistoryComponent } from '../secondery-supplier-entry/History/secondery-supplier-entry-history.component';

@Component({
    selector: 'app-secondery-supplier-list',
    templateUrl: 'secondery-supplier-list.component.html',
    styleUrls: ['secondery-supplier-list.component.scss']
})
export class SeconderySupplierListComponent implements OnInit {

    apiList = []
    pageNo: number = 1;
    pageSize = 30;
    totalRecords: number;
    apiTypeList = [];
    public actionPermissionList = [];
    apiTypeId = null;
    primaryApiId = null;
    apiDropdownList = [];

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
        private confirmationService: ConfirmationService,
        public commonService: CommonService,
        private router: Router,
        private notifyService: NotificationService) {
    }

    getApitypeList() {
        this.commonService.getData(environment.apitypeDropdownList).subscribe(
            (res: any) => {
                this.apiTypeList = res;
            }, () => {
                this.notifyService.showError("Error", "Something Went Wrong Loading Supplier Types");
            });
    }

    ngOnInit() {
        this.getRoleWiseActionsPermission();
        this.getApitypeList();
        this.apiDropDownList();
    }

    apiInfoList(pageNo = this.pageNo) {
        this.apiList = [];
        let apiTypeId = this.apiTypeId ?? 0;
        let primaryApiId = this.primaryApiId ?? 0;
        this.commonService.getData(environment.seconderyApiInfoList
            + `?apiTypeId=${apiTypeId}&pageNumber=${pageNo}&pageSize=${this.pageSize}&primaryApiId=${primaryApiId}`)
            .subscribe((res: any) => {
                if (res.isSuccess === true) {
                    this.apiList = res.data.data;
                    this.totalRecords = res.data.totalRecords;
                    this.pageNo = res.data.currentPageNumber;
                    this.pageSize = res.data.pageSize;
                    this.apiList.forEach(element => {
                        const target = this.apiDropdownList.find(x => x.id == element.apiId);
                        if (target !== undefined && target !== null) {
                            element.primaryApiName = target?.name;
                            element.mayBeDeleted = false;
                        }
                        else {
                            element.primaryApiName = "May Be Deleted";
                            element.mayBeDeleted = true;
                        }
                    });
                }
            }, () => {
                this.notifyService.showError("Error", "Something Went Wrong Loading Supplier List");
            });
    }

    apiDropDownList() {
        this.commonService.getData(environment.apiDrpodownList)
            .subscribe((res: any) => {
                this.apiDropdownList = res;
                console.log(this.apiDropdownList)
                this.apiInfoList();
            }, () => {
                this.notifyService.showError("Error", "Something Went Wrong Loading Supplier List");
            });
    }

    create(ApiInfo = null) {
        const modalRef = this.modalService.open(SeconderySupplierEntryComponent, {
            size: 'xl',
            backdrop: 'static',
            scrollable: true
        });
        modalRef.componentInstance.title = `Secondery Supplier ${ApiInfo === null ? 'Entry' : 'Edit'}`;
        modalRef.componentInstance.btnOkText = 'Submit';
        modalRef.componentInstance.btnCancelText = 'Abort';
        modalRef.componentInstance.apiTypeList = this.apiTypeList;
        modalRef.componentInstance.ApiInfo = ApiInfo;
        modalRef.componentInstance.apiDropdown = this.apiDropdownList;
        modalRef.result.then((result) => {
            if (result) {
                this.apiInfoList();
            }
        });
    }

    openHistory(apiInfo) {
        const modalRef = this.modalService.open(SeconderySupplierEntryHistoryComponent, {
            size: 'xl',
            backdrop: 'static',
            scrollable: true
        });
        modalRef.componentInstance.apiInfo = apiInfo;
        modalRef.result.then((result) => {
            if (result) {
                this.apiInfoList();
            }
        });
    }

    toggle(data) {
        console.log(data);
        this.confirmationService.confirm('lg', 'Confiorm Change',
            `You are about to change the status of "${data.name} (${data.apiCode})" to ${data.isActive === true ? '"IN-ACTIVE"' : '"ACTIVE"'}.`
            , 'Change', 'Cancel', data.isActive === true ? 'red' : 'green')
            .then((confirmed) => {
                if (confirmed === true) {
                    if (data !== null && data !== undefined) {
                        this.commonService.getData(environment.toggleSeconderySupplierActiveState + `?id=${data.id}&state=${data.isActive ?? false}`)
                            .subscribe((res: any) => {
                                if (res.isSuccess === true) {
                                    this.notifyService.showSuccess(res.message, 'Success');
                                    this.apiInfoList();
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
            })
    }

    delete(data) {
        console.log(data);
        this.confirmationService.confirm('lg', 'Confiorm Delete', `You are about to delete "${data.name} (${data.apiCode})".`, 'Delete', 'Cancel', 'red')
            .then((confirmed) => {
                if (confirmed === true) {
                    if (data !== null && data !== undefined) {
                        this.commonService.getData(environment.deleteSeconderySupplier + `?id=${data.id}`)
                            .subscribe((res: any) => {
                                if (res.isSuccess === true) {
                                    this.notifyService.showSuccess(res.message, 'Success');
                                    this.apiInfoList();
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
            })
    }

    pageChangeEvent(pageNo: number) {
        this.pageNo = pageNo;
        this.apiInfoList();
    }

    getRoleWiseActionsPermission() {
        this.commonService.GetRoleWiseActionsPermission(this.router.url).subscribe(
            (res: any) => {
                this.actionPermissionList = res;
            },
            () => {
                this.actionPermissionList = [];
            }
        );
    }
}