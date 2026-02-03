import { Component, Input, OnInit } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
import { CommonService } from 'src/app/shared/service/common.service';
import { environment } from "src/environments/environment";
import { NotificationService } from 'src/app/shared/service/notification.service';

@Component({
  selector: 'app-add-topic-item',
  templateUrl: './add-topic-item.component.html',
  styleUrls: ['./add-topic-item.component.scss']
})
export class AddTopicItemComponent implements OnInit {
  @Input() passedTopicId;


  selectedLanguage: string;
  itemName: string;
  public topicId = null;
  public languages = {
    'En': 'En',
    'Bn': 'Bn',
  };

  newTopicId: number = null;

  constructor(public commonService: CommonService,
    private notifyService: NotificationService,
    private activeModal: NgbActiveModal,
    private route: ActivatedRoute) { }

  ngOnInit(): void {
    this.topicId = Number(this.route.snapshot.paramMap.get('id') ?? 0);
    this.newTopicId = this.passedTopicId;
  }

  addItem() {
    if (this.selectedLanguage == null || this.selectedLanguage == undefined || this.selectedLanguage == '') {
      this.notifyService.showError('Please a your preferred language', 'Waring');
      return;
    }

    if (this.itemName == null || this.itemName == undefined || this.itemName == '') {
      this.notifyService.showError('Item field is required.', 'Error');
      return;
    }

    if (this.newTopicId < 1) {
      this.notifyService.showWarning('Parent Topic Not Found', 'Warning');
      return;
    }

    const inputTopicLanguage = this.commonService.detectLanguage(this.itemName);
    if (inputTopicLanguage !== this.selectedLanguage)
      return this.notifyService.showError('Item Description & selected Language is different!', 'Fail');

    const obj = {
      itemName: this.itemName != undefined ? this.itemName.trim() : null,
      topicId: this.newTopicId,
      language: this.selectedLanguage ?? ''
    };
    this.commonService.postData(environment.addItemB2BCustomization, obj).subscribe((res: any) => {
      if (res.isSuccess === true) {
        this.notifyService.showSuccess(res.message, 'Success');
        this.activeModal.close(true);
        this.CancelEntry();
      } else {
        this.notifyService.showError(res.message, 'Fail');
      }
    }, () => {
      this.notifyService.showError('Something Went Wrong', 'Error');
      this.CancelEntry();
    })
  }

  CancelEntry() {
    this.activeModal.close(true);
    this.itemName = null;
    this.selectedLanguage = null;
  }
}
