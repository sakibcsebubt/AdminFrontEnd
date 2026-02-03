import { Component, Input, OnInit } from "@angular/core";
import { ActivatedRoute, Router } from "@angular/router";
import { CommonService } from "src/app/shared/service/common.service";
import { NotificationService } from "src/app/shared/service/notification.service";
import { environment } from "src/environments/environment";
import { ItemRearrangeComponent } from "./itemRearrange/itemRearrange.component";
import { NgbModal } from "@ng-bootstrap/ng-bootstrap";
import { ItemLogHistoryComponent } from "./itemLogHistory/itemLogHistory.component";
import { ConfirmationService } from "src/app/shared/service/confirmation.service";
import { AddTopicItemComponent } from './add-topic-item/add-topic-item.component';
import { UpdateItemComponent } from './update-item/update-item.component';
import { columnGroupWidths } from '@swimlane/ngx-datatable';

@Component({
  selector: 'app-item',
  templateUrl: 'item.component.html',
  styleUrls: ['item.component.scss']
})

export class B2BCustomizationItemModule implements OnInit {
  @Input() itemToDelete;

  nowUpdating = null;
  entryListActive: boolean = false;
  selectedLanguage: string;
  itemName: string;
  public allowedItems: any[] = [];
  public activeItems: any[] = [];
  pageSize = 30;
  pageNo = 1;
  totalRecords = 0;
  currentActiveUpdateBtnId;
  updateItem = null;
  uniqueCode: string = '';
  public topicId = null;
  itemSearchString: string;
  languageSearchString: string;
  public data = [];
  public languages = {
    'En': 'En',
    'Bn': 'Bn',
  };
  showingFor = '';

  constructor(
    public commonService: CommonService,
    private notifyService: NotificationService,
    private route: ActivatedRoute,
    private router: Router,
    private modalService: NgbModal,
    private confirmationAlertService: ConfirmationService
  ) {  }
  
  ngOnInit(): void {
    this.topicId = Number(this.route.snapshot.paramMap.get('id') ?? 0);

    const topicName = localStorage.getItem('topicName');
    this.showingFor = topicName.slice(1, topicName.length - 1);
    this.getItemList();
  }

  getItemList(pageNo: number = 1) {
    const obj = {
      pageSize: this.pageSize,
      pageNo: pageNo,
      topicId: this.topicId,
      itemSearchString: this.itemSearchString != undefined ? this.itemSearchString.trim() : null,
      languageSearchString: this.languageSearchString
    };

    this.commonService.postData(environment.getItemListB2BCustomization, obj)
      .subscribe((res: any) => {
        if (res.isSuccess === true) {
          this.allowedItems = res.data.data;
          this.activeItems = res.data.data.filter(item => item.isRemoved === false);
          this.totalRecords = res.data.totalRecords;
          this.pageNo = res.data.currentPageNumber;
          this.pageSize = res.data.pageSize;
        } else {
          this.notifyService.showError('Failed Load Data.', 'Fail');
        }
      }, () => {
        this.notifyService.showError('Something Went Wrong', 'Error');
      })
  }

  CancelEntry() {
    this.entryListActive = false;
    this.itemSearchString = '';
    this.itemName = '';
    this.selectedLanguage = '';
  }

  openLogHistory(itemId, itemName) {
    const modalRef = this.modalService.open(ItemLogHistoryComponent, {
      size: 'xl',
      backdrop: 'static',
      scrollable: true
    });
    modalRef.componentInstance.itemId = itemId;
    modalRef.componentInstance.itemName = itemName;

    modalRef.result.then(() => {
    });
  }

  pageChangeEvent(pageNo: number) {
    this.getItemList(pageNo);
  }

  openItemRearrangeModal(data) {
    const modalRef = this.modalService.open(ItemRearrangeComponent, {
      size: 'xl',
      backdrop: 'static',
      scrollable: true
    });
    modalRef.componentInstance.data = data;
    modalRef.componentInstance.topicId = this.topicId;
    modalRef.result.then((response) => {
      if (response.response === true && response.isSuccess === true) {
        this.getItemList();
      }
    });
  }

  clearFilter() {
    this.itemSearchString = '';
    this.languageSearchString = '';
    this.getItemList();
  }

  goBack() {
    this.router.navigate(['/b2b-customization/topic']);
  }

  openTopicItemModal(topicId: number){
    const modalRef = this.modalService.open(AddTopicItemComponent, {
      size: 'lg',
      backdrop: 'static',
      scrollable: true
    });

    modalRef.componentInstance.passedTopicId = topicId;
    modalRef.result.then((response) => {
      if(response === true)
        this.getItemList();
    });
  }

  openDeleteModal(itemToDelete) {
    console.log(itemToDelete);

    this.confirmationAlertService.confirm('md', 'Confirm Delete',
      `You are about to delete the Item: "${itemToDelete.itemName}"`
      , 'Delete', 'Cancel', 'red')
      .then((confirmed) => {
        if (confirmed === true) {
          const obj = {
            id: itemToDelete.id
          }
          this.commonService.getData(environment.deleteItemB2BCustomization + `/id=${itemToDelete.id}`)
            .subscribe((res: any) => {
              if (res.isSuccess === true) {
                this.notifyService.showSuccess(res.message, 'Success');
                this.getItemList();
              } else {
                this.notifyService.showError(res.message, 'Fail');
              }
            }, () => {
              this.notifyService.showError('Something Went Wrong', 'Error');
            })
        }
      }
      )
  }

  openUpdateModal(data: any) {
    const modalRef = this.modalService.open(UpdateItemComponent, {
      size: 'lg',
      backdrop: 'static',
      scrollable: true
    });
    
    modalRef.componentInstance.title = 'Update';
    modalRef.componentInstance.btnOkText = 'Save';
    modalRef.componentInstance.btnCancelText = 'Abort';
    modalRef.componentInstance.data = data;

    modalRef.result.then((response: boolean) => {
      if (response === true) {
         this.getItemList();
      }
    });
  }

  changeIsRemoveStatus(data) {
    console.log('IsActiveStatus: ', data);
    
    if (data) {
      const updatedItemStatus = data.isActive === true ? false : true;
      console.log('New IsActiveStatus: ', updatedItemStatus);

      const obj = {
        id: data.id,
        isActiveStatus: updatedItemStatus
      }

      this.commonService.putData(environment.changeItemStatus, obj).subscribe(
        (res: any) => {
          if (res.isSuccess === true) {
            this.notifyService.showSuccess(res.message, 'Success');
            this.getItemList();
          }
          else {
            this.notifyService.showError(res.message, 'Fail');
          }
        }, () => {
          this.notifyService.showError('Something Went Wrong', 'Error');
        })
    }
  }
}