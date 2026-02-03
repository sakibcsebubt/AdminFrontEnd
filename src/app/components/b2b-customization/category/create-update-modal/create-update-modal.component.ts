import { environment } from './../../../../../environments/environment';
import { Component, Input, OnInit } from "@angular/core";
import { NgbActiveModal } from "@ng-bootstrap/ng-bootstrap";
import { CommonService } from "src/app/shared/service/common.service";
import { NotificationService } from "src/app/shared/service/notification.service";

@Component({
  selector: 'app-create-update-modal',
  templateUrl: 'create-update-modal.component.html',
  styleUrls: ['create-update-modal.component.scss']
})

export class CategoryCreateUpdateModalComponent implements OnInit {
  @Input() title: string;
  @Input() btnOkText: string;
  @Input() btnCancelText: string;
  @Input() isUpdate: boolean;
  @Input() data: any;

  public categoryLanguage: string;
  public categoryCode: string;
  public categoryName: string;

  entryListActive: boolean = false;

  public languages = {
    'En': 'En',
    'Bn': 'Bn',
  };

  constructor(
    private activeModal: NgbActiveModal,
    private notifyService: NotificationService,
    private commonService: CommonService
  ) {
  }

  ngOnInit(): void {
    if (this.isUpdate && this.data) {
      this.categoryName = this.data.categoryName;
      this.categoryLanguage = this.data.language;
      this.categoryCode = this.data.code;
    }
  }

  public decline() {
    this.activeModal.close(false);
  }

  CancelEntry() {
    this.activeModal.close(true);
    this.entryListActive = false;
    this.categoryName = '';
    this.categoryLanguage = '';
    this.categoryCode = '';
  }

  submit() {
    if(this.isUpdate === true && this.data){      
      const inputTopicLanguage = this.commonService.detectLanguage(this.categoryName);
      if (inputTopicLanguage !== this.categoryLanguage)
          return this.notifyService.showError('Category Name & selected Language is different!', 'Fail');
      const obj = {
        id: this.data.id,
        categoryName: this.categoryName,
        code: this.categoryCode,
        language: this.categoryLanguage
      }
      
      this.commonService.postData(environment.updateCategoryB2BCustomization, obj)
      .subscribe((res: any) => {
        console.log('Response', res);
        if (res.isSuccess === true) {
          this.notifyService.showSuccess(res.message, 'Success');
          this.CancelEntry();
        } else {
          this.notifyService.showError(res.message, 'Fail');
        }
      }, () => {
        this.notifyService.showError('Something Went Wrong', 'Error');
      })
    }
    else{
      const inputTopicLanguage = this.commonService.detectLanguage(this.categoryName);
      if (inputTopicLanguage !== this.categoryLanguage)
          return this.notifyService.showError('Category Name & selected Language is different!', 'Fail');
      
      const obj = {
        categoryName: this.categoryName,
        code: this.categoryCode,
        language: this.categoryLanguage
      }
      
      this.commonService.postData(environment.addCategoryB2BCustomization, obj)
      .subscribe((res: any) => {
        if (res.isSuccess === true) {
          this.notifyService.showSuccess(res.message, 'Success');
          this.CancelEntry();
        } else {
          this.notifyService.showError(res.message, 'Fail');
        }
      }, () => {
        this.notifyService.showError('Something Went Wrong', 'Error');
      })
    }
  }
}