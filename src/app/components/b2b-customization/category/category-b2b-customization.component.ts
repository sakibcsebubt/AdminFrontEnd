import { Component, OnInit } from "@angular/core";
import { NgbModal } from "@ng-bootstrap/ng-bootstrap";
import { CommonService } from "src/app/shared/service/common.service";
import { ConfirmationService } from "src/app/shared/service/confirmation.service";
import { NotificationService } from "src/app/shared/service/notification.service";
import { CategoryLogComponent } from "./category-log/category-log.component";
import { CategoryCreateUpdateModalComponent } from "./create-update-modal/create-update-modal.component";
import { environment } from "src/environments/environment";

@Component({
  selector: 'app-category-b2b-customization',
  templateUrl: 'category-b2b-customization.component.html',
  styleUrls: ['category-b2b-customization.component.scss'],
})

export class B2BCustomizationCategoryComponent implements OnInit {
  public categoryList: any[] = [];
  public categoryModel: any;

  categorySearchString: string = '';
  languageSearchString: string = '';

  pageNo: number = 1;
  pageSize: number = 30;
  totalRecords: number;
  public allowedCategoryList: any[] = [];

  public languages = {
    'En': 'En',
    'Bn': 'Bn',
    'All': 'All',
  };

  constructor(
    public commonService: CommonService,
    private notifyService: NotificationService,
    private modalService: NgbModal,
    private confirmationAlertService: ConfirmationService
  ) {}

  ngOnInit(): void {
    this.pageNo = 1;
    this.languageSearchString = this.languages.All;
    this.getCategoryList();
  }

  clear() {
    this.languageSearchString = null;
    this.categorySearchString = null;
  }

  getCategoryList() {    
    const obj = {
      languageSearchString: this.languageSearchString,
      categorySearchString: this.categorySearchString,
      pageSize: this.pageSize,
      currentPageNumber: this.pageNo
    }

    this.commonService.putData(environment.getPaginatedCategoryList, obj)
      .subscribe((res: any) => {
        if (res.isSuccess === true) {
          this.allowedCategoryList = res.data.data;
          this.totalRecords = res.data.totalRecords;
          this.pageNo = res.data.currentPageNumber;
          this.pageSize = res.data.pageSize;
        } else {
          this.notifyService.showError(res.message, 'Fail');
        }
      }, () => {
        this.notifyService.showError('Something Went Wrong', 'Error');
      })
  }

  changeIsActiveStatus(data) {
    if (data) {
        const action = data.isActive ? 'Inactivate' : 'Activate';
        const confirmationMessage = `Are you sure you want to ${action.toLowerCase()} this item?`;
        this.confirmationAlertService.confirm('md', `Confirm ${action}`, confirmationMessage, action, 'Cancel', 'green')
            .then((confirmed) => {
                if (confirmed === true) {
                    const updatedStatus = data.isActive ? 0 : 1; 
                    const obj = {
                        id: data.id,
                        isActive: updatedStatus
                    };

                    this.commonService.putData(environment.changeCategoryStatus, obj).subscribe(
                        (res: any) => {
                            if (res.isSuccess === true) {
                                this.notifyService.showSuccess(res.message, 'Success');
                                this.getCategoryList();
                            } else {
                                this.notifyService.showError(res.message, 'Fail');
                            }
                        }, () => {
                            this.notifyService.showError('Something went wrong', 'Error');
                        });
                }
            });
    }
}

  openLogHistory(data) {
    const modalRef = this.modalService.open(CategoryLogComponent, {
      size: 'xl',
      backdrop: 'static',
      scrollable: true
    });
    modalRef.componentInstance.data = data;

    modalRef.result.then(() => {});
  }

  openCreateUpdateModal(isUpdate: boolean, data: any) {
    const modalRef = this.modalService.open(CategoryCreateUpdateModalComponent, {
      size: 'lg',
      backdrop: 'static',
      scrollable: true
    });

    if (isUpdate === false) {
      modalRef.componentInstance.title = 'Create';
    }

    if (isUpdate === true) {
      modalRef.componentInstance.title = 'Update';
      modalRef.componentInstance.isUpdate = true;
      modalRef.componentInstance.data = data;
    }

    modalRef.componentInstance.btnOkText = 'Save';
    modalRef.componentInstance.btnCancelText = 'Abort';

    modalRef.result.then((response) => {
      if (response === true) {
        this.getCategoryList();
      }
    });
  }

  openDeleteModal(data: any) {
    const message = this.generateDeleteConfirmationMessage(data.categoryName, data.totalTopics);
    this.confirmationAlertService.confirm('md', 'Confirm Delete', `${message}`, 'Delete', 'Cancel', 'red')
      .then((confirmed) => {
        if (confirmed === true) {
          this.commonService.getData(environment.deleteCategoryB2BCustomization + `/id=${data.id}`)
            .subscribe((res: any) => {
              if (res.isSuccess === true) {
                this.notifyService.showSuccess(res.message, 'Success');
                this.getCategoryList();
              } else {
                this.notifyService.showError(res.message, 'Failed');
              }
            }, () => {
              this.notifyService.showError('Something Went Wrong', 'Error');
            })
        }
      });
  }

  generateDeleteConfirmationMessage(categoryName: string, totalTopics: number): string {
    let confirmationMessage = "Are you sure want to Delete the Category: " + categoryName + "?";
    if (totalTopics > 0)
      confirmationMessage += " All (" + totalTopics + ") corresponding Topics will also be Deleted!";

    return confirmationMessage;
  }

  generatePublishConfirmationMessage(categoryName: string): string {
    return "Are you sure you want to Publish the Category: " + categoryName + "?";
  }

  pageChangeEvent(pageNo: number) {
    this.pageNo = pageNo;
    this.getCategoryList();
  }

  search() {
    this.pageNo = 1;
    this.pageSize = 30;
    this.getCategoryList();
  }
}