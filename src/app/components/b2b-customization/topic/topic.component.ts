import { Component, HostListener, Input, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { ConfirmationService } from 'src/app/shared/service/confirmation.service';
import { NotificationService } from 'src/app/shared/service/notification.service';
import { TopicLogHistoryComponent } from './topicLogHistory/topicLogHistory.component';
import { CommonService } from 'src/app/shared/service/common.service';
import { environment } from 'src/environments/environment';
import { TopicUpdateComponent } from './topicUpdate/topicUpdate.component';
import { TopicCreateComponent } from './topicCreate/topicCreate.component';

@Component({
  selector: 'app-topic',
  templateUrl: 'topic.component.html',
  styleUrls: ['topic.component.scss'],
})
export class B2BCustomizationTopicModule implements OnInit {
  @Input() data;

  public categoryListByLanguage: any = [];
  topicCodeCollection: any[] = [];
  topicList: any[] = [];
  public allowedTopics: any[] = [];
  topicName: string;
  categoryId: number;
  topicCode: string;
  entryListActive: boolean = false;
  nowUpdating = null;
  selectedLanguage: string;
  selectedCategory: number;
  pageSize = 30;
  pageNo = 1;
  totalRecords = 0;
  currentActiveUpdateBtnId;
  updateTopic = null;
  topicStringForSearch: string = '';
  languageStringForSearch: string = '';
  categoryForSearch: number = null;
  
  inputTopicName: string = '';
  inputTopicCategory: string = '';
  public actionPermission_list = [];
  public languages = {
    'En': 'En',
    'Bn': 'Bn',
    'All': 'All'
  };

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

  constructor
    (
      public commonService: CommonService,
      private notifyService: NotificationService,
      private router: Router,
      private confirmationService: ConfirmationService,
      private modalService: NgbModal,
      private confirmationAlertService: ConfirmationService
    ) {
  }

  ngOnInit(): void {
    this.getTopicList();    
    this.languageStringForSearch = this.languages.All;
    this.getCategoryListByLanguage();
  }

  getTopicList(pageNo = 1) {
    const obj = {
      pageSize: this.pageSize,
      currentPageNumber: pageNo,
      topicStringForSearch: this.topicStringForSearch.toString().trim() ?? null,
      languageStringForSearch: this.languageStringForSearch ?? null,
      categoryIdForSearch: this.categoryForSearch ?? null
    }

    this.commonService.postData(environment.getTopicListB2BCustomization, obj)
      .subscribe((res: any) => {
        if (res.isSuccess === true) {
          this.allowedTopics = res.data.data;
          this.totalRecords = res.data.totalRecords;
          this.pageNo = res.data.currentPageNumber;
          this.pageSize = res.data.pageSize;
        } else {
          this.allowedTopics = res.data.data;
        }
      }, () => {
        this.notifyService.showError('Something Went Wrong', 'Error');
      })
  }

  CancelEntry() {
    this.entryListActive = false;
    this.topicName = '';
    this.selectedLanguage = '';
    this.topicCode = '';
    this.categoryId = null;
  }

  addTopic() {
    if (this.topicName != undefined || this.topicName != null || this.topicName != '') {
      this.inputTopicName = this.topicName.toString().trim();
    }
    else
      return this.notifyService.showError('Topic Name field is Required', 'Fail');

    if (this.categoryId === undefined || this.categoryId === null || this.categoryId === 0) {
      return this.notifyService.showError('Must Select a Category', 'Fail');
    }

    if (this.topicCode.length > 20)
      return this.notifyService.showError('Topic Code cannot be greater than 20 characters', 'Fail');      

    if (this.selectedLanguage == null || this.selectedLanguage == '' || this.selectedLanguage == undefined) {
      return this.notifyService.showWarning('Please a your preferred language', 'Waring');
    }

    const obj = {
      topicName: this.inputTopicName,
      language: this.selectedLanguage,
      category: this.inputTopicCategory
    };
    this.commonService.postData(environment.addTopicB2BCustomization, obj)
      .subscribe((res: any) => {
        if (res.isSuccess === true) {
          this.notifyService.showSuccess(res.message, 'Success');
          this.getTopicList();
          this.CancelEntry();
        } else {
          this.notifyService.showError(res.message, 'Fail');
        }
      }, () => {
        this.notifyService.showError('Something Went Wrong', 'Error');
        this.CancelEntry();
      })
  }

  pageChangeEvent(pageNo: number) {
    this.getTopicList(pageNo);
  }

  showUpdate(id) {
    if (this.nowUpdating === null) {
      this.currentActiveUpdateBtnId = id;
    }
  }

  hideUpdate(id) {
    if (this.nowUpdating === null) {
      this.currentActiveUpdateBtnId = null;
    }
  }

  cancelUpdate() {
    this.nowUpdating = null;
    this.updateTopic = null;
  }

  submitUpdate(id, code) {
    if (id == null || id == undefined) {
      this.notifyService.showError('Something Went Wrong', 'Error');
      return;
    }

    const obj = {
      id: id,
      topicName: this.updateTopic.toString().trim(),
    };

    this.commonService.putData(environment.updateTopicB2BCustomization, obj)
      .subscribe((res: any) => {
        if (res.isSuccess === true) {
          this.notifyService.showSuccess(res.message, 'Success');
          this.getTopicList();
        }
        else {
          this.notifyService.showError(res.message, 'Fail');
        }
        this.cancelUpdate();
      }, () => {
        this.notifyService.showError('Something Went Wrong', 'Error');
        this.cancelUpdate();
      })
  }

  openLogHistory(data) {
    const modalRef = this.modalService.open(TopicLogHistoryComponent, {
      size: 'xl',
      backdrop: 'static',
      scrollable: true
    });
    modalRef.componentInstance.data = data;

    modalRef.result.then(() => {
    });
  }

  openItemsList(data) {
    window.open('/b2b-customization/item/' + data.id, '_blank');
    localStorage.setItem('topicName', JSON.stringify(data.topicName));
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

  customEvent(event, data) {
    switch (event) {
      case 'editEvent':
        console.log(data);
        localStorage.setItem('rowData', JSON.stringify(data));
        this.router.navigate(['/b2b-customization/item']);
        break;
      case 'deleteEvent':
        this.deleteConfirm(data);
        break;
    }
  }

  deleteConfirm(data) {
    this.confirmationService.confirm('md', 'Are you sure?', 'Want to delete ' + data.topicName)
      .then((confirmed) => {
        if (confirmed) {
          this.commonService.putData(environment.deleteTopicB2BCustomization + '/' + data.id, null).subscribe(
            (res: any) => {
              console.log(res);
              this.notifyService.showSuccess('Topic Successfully Deleted..', 'Success');
              this.getTopicList();
            },
            (error) => {
              this.notifyService.showWarning('Topic could not be Deleted', 'Fail!');
            }
          );
        }
      })
      .catch((err) => {
        console.log(err);
      });
  }

  openDeleteModal(data) {
    this.confirmationAlertService.confirm('md', 'Confirm Delete',
      `You are about to delete the Topic: "${data.topicName}"`
      , 'Delete', 'Cancel', 'red')
      .then((confirmed) => {
        if (confirmed === true) {
          const obj = {
            id: data.id
          }
          this.commonService.getData(environment.deleteTopicB2BCustomization + `/id=${data.id}`)
            .subscribe((res: any) => {
              if (res.isSuccess === true) {
                this.notifyService.showSuccess(res.message, 'Success');
                this.getTopicList();
              } else {
                this.notifyService.showError(res.message, 'Failed');
              }
            }, () => {
              this.notifyService.showError('Something Went Wrong', 'Error');
            })
        }
      }
      )
  }

  clearFilter() {
    this.topicStringForSearch = '';
    this.languageStringForSearch = '';
    this.categoryForSearch = null;
  }

  changeIsActiveStatus(data) {
    if (data) {
      const updatedTopicStatus = data.isRemoved == 0 ? 1 : 0;
      
      const obj = {
        id: data.id,
        isRemovedStatus: updatedTopicStatus,
        categoryId: data.categoryId
      }

      this.commonService.putData(environment.changeTopicStatus, obj).subscribe(
        (res: any) => {
          if (res.isSuccess === true) {
            this.notifyService.showSuccess(res.message, 'Success');
            this.getTopicList();
          }
          else {
            this.notifyService.showError(res.message, 'Fail');
          }
        }, () => {
          this.notifyService.showError('Something Went Wrong', 'Error');
        })
    }
  }

  openCreateModal() {
    const modalRef = this.modalService.open(TopicCreateComponent, {
      size: 'lg',
      backdrop: 'static',
      scrollable: true
    });
    
    modalRef.componentInstance.title = 'Create';
    modalRef.componentInstance.btnOkText = 'Save';
    modalRef.componentInstance.btnCancelText = 'Abort';

    modalRef.result.then((response) => {
      if (response === true) {
        this.getTopicList();
      }
    });
  }
  
  openUpdateModal(data: any) {
    console.log('Data: ', data);
    const modalRef = this.modalService.open(TopicUpdateComponent, {
      size: 'lg',
      backdrop: 'static',
      scrollable: true
    });
    
    modalRef.componentInstance.title = 'Update';
    modalRef.componentInstance.btnOkText = 'Save';
    modalRef.componentInstance.btnCancelText = 'Abort';
    modalRef.componentInstance.data = data;

    modalRef.result.then((response) => {
      if (response === true) {
        this.getTopicList();
      }
    });
  }

  getCategoryListByLanguage(){
    this.commonService.getData(environment.getCategoryListByLanguage + '/' + this.languageStringForSearch)
    .subscribe((res: any) => {
      if (res.isSuccess === true) {
        this.categoryListByLanguage = res.data;
        console.log('Category List', this.categoryListByLanguage);
        console.log('Language', this.selectedLanguage);
      } else {
        this.notifyService.showError(res.message, 'Fail');
      }
    }, () => {
      this.notifyService.showError('Something Went Wrong', 'Error');
    })
  }
}
