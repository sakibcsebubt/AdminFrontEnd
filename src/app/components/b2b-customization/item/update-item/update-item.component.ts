import { Component, Input, OnInit } from '@angular/core';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
import { CommonService } from 'src/app/shared/service/common.service';
import { environment } from 'src/environments/environment';
import { NotificationService } from 'src/app/shared/service/notification.service';

@Component({
  selector: 'app-update-item',
  templateUrl: './update-item.component.html',
  styleUrls: ['./update-item.component.scss']
})
export class UpdateItemComponent implements OnInit {
  @Input() data: any;

  selectedLanguage: string;
  updateItem: string;
  topicId: string;
  languages = {
    'En': 'En',
    'Bn': 'Bn',
  };

  constructor(
    public activeModal: NgbActiveModal,
    private commonService: CommonService,
    private notifyService: NotificationService
  ) { }

  ngOnInit(): void {
    if (this.data) {
      this.updateItem = this.data.itemName;
      this.selectedLanguage = this.data.language;
      this.topicId = this.data.headerId;      
    }
  }

  submitUpdate(data){
    if (data.id == null || data.id == undefined || this.topicId == null || this.topicId == undefined) {
      this.notifyService.showError('Something11 Went Wrong', 'Error');
      return;
    }

    const inputTopicLanguage = this.commonService.detectLanguage(this.updateItem);
    if (inputTopicLanguage !== this.selectedLanguage)
      return this.notifyService.showError('Item Description & selected Language is different!', 'Fail');

    const obj = {
      id: this.data.id,
      itemName: this.updateItem ? this.updateItem.trim() : null,
      topicId: this.topicId,
      language: this.selectedLanguage
    };

    this.commonService.putData(environment.updateItemB2BCustomization, obj)
      .subscribe((res: any) => {
        if (res.isSuccess === true) {
          this.notifyService.showSuccess(res.message, 'Success');
          this.activeModal.close(true);
          this.CancelEntry();
        } 
        else {
          this.notifyService.showError(res.message, 'Fail');
        }
      }, () => {
        this.notifyService.showError('Something Went Wrong', 'Error');
        this.activeModal.close(false);
      });
  }

  CancelEntry(): void {
    this.activeModal.close(true);
    this.selectedLanguage = null;
    this.updateItem = null;
  }
}