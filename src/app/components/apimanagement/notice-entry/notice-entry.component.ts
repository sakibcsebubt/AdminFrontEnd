import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { AngularEditorConfig } from '@kolkov/angular-editor';
import { NgbCalendar } from '@ng-bootstrap/ng-bootstrap';
import { Notice } from 'src/app/shared/models/Notice';
import { CommonService } from 'src/app/shared/service/common.service';
import { NotificationService } from 'src/app/shared/service/notification.service';
import { environment } from 'src/environments/environment';
import { DatePipe } from '@angular/common';

@Component({
  selector: 'app-notice-entry',
  templateUrl: './notice-entry.component.html',
  styleUrls: ['./notice-entry.component.scss']
})
export class NoticeEntryComponent implements OnInit {

  htmlContent = '';

  config: AngularEditorConfig = {
    editable: true,
    spellcheck: true,
    height: '10rem',
    minHeight: '5rem',
    placeholder: 'Enter text in this rich text editor....',
    defaultParagraphSeparator: 'p',
    defaultFontName: 'Arial',
    customClasses: [
      {
        name: 'Quote',
        class: 'quoteClass',
      },
      {
        name: 'Title Heading',
        class: 'titleHead',
        tag: 'h1',
      },
    ],
  };
  public noticeForm: FormGroup;
  public isEdit: boolean = false;
  notice: Notice = new Notice();
  public noticegroupList = [];
  public publishDate;
  public expireDate;
  constructor(
    private calendar: NgbCalendar,
    private formBuilder: FormBuilder,
    private router: Router,
    private route: ActivatedRoute,
    private commonSevice: CommonService,
    private notifyService: NotificationService,
    private datePipe: DatePipe) {
    this.createAccountForm();
  }

  createAccountForm() {
    this.noticeForm = this.formBuilder.group({
      id: [0],
      noticeGroupId: [null, Validators.required],
      title: ['', Validators.required],
      message: ['', Validators.required],
      publishDate: ['', Validators.required],
      expireDate: ['', Validators.required],
      isActive: [true, Validators.required]
    })
  }

  ngOnInit() {
    //this.userId=this.route.snapshot.paramMap.get('id')??"";\
    this.onDateChange();
    if (localStorage.getItem("rowData") != "") {
      this.notice = JSON.parse(localStorage.getItem("rowData"));
      console.log(this.notice)
      this.isEdit = true;
    }
    this.noticegroupList = [{ id: 1, name: "All" }, { id: 2, name: "Admin" }, { id: 3, name: "B2B" }, { id: 4, name: "B2C" }]


    this.publishDate = this.calendar.getToday();
    this.expireDate = this.calendar.getToday();
    this.noticeForm.controls.publishDate.setValue(this.publishDate);
    this.noticeForm.controls.expireDate.setValue(this.expireDate);
    this.noticeForm.patchValue({
      id: this.notice.id ?? 0,
      noticeGroupId: this.notice.noticeGroupId,
      title: this.notice.title ?? "",
      message: this.notice.message ?? "",
      isActive: this.notice.isActive ?? true

    });
    if (this.notice.publishDate != undefined) {
      var datePartsP = this.notice.publishDate.split('-');
      this.publishDate.year = Number(datePartsP[0]);
      this.publishDate.month = Number(datePartsP[1]);
      this.publishDate.day = Number(datePartsP[2].split('T')[0]);
    }


    if (this.notice.expireDate != undefined) {
      var datePartsE = this.notice.expireDate.split('-');
      this.expireDate.year = Number(datePartsE[0]);
      this.expireDate.month = Number(datePartsE[1]);
      this.expireDate.day = Number(datePartsE[2].split('T')[0]);
    }

  }

  onSubmit() {

    var publishDate = this.noticeForm.controls.publishDate.value;
    var expireDate = this.noticeForm.controls.expireDate.value;

    let noticeObj = {
      "id": this.noticeForm.controls.id.value,
      "noticeGroupId": this.noticeForm.controls.noticeGroupId.value,
      "title": this.noticeForm.controls.title.value,
      "message": this.noticeForm.controls.message.value,
      "publishDate": publishDate.year + "/" + publishDate.month + "/" + publishDate.day,
      "expireDate": expireDate.year + "/" + expireDate.month + "/" + expireDate.day,
      "isActive": this.noticeForm.controls.isActive.value
    };
    if (this.noticeForm.controls.id.value === 0) {
      this.commonSevice.postData(environment.noticeList, noticeObj).subscribe(
        (res: any) => {
          if (res > 0) {
            this.notifyService.showSuccess("Notice successfully created..", "Thanks!");
            this.noticeForm.reset();
          }
          else {
            this.notifyService.showWarning("Notice not created..", "Fail!");
          }
        },
        (error) => {
          this.notifyService.showWarning("Notice not created..", "Fail!");
          console.log(error)
        }
      );
    }
    else {
      this.commonSevice.putData(environment.noticeList, noticeObj).subscribe(
        (res: any) => {
          if (res > 0) {
            this.notifyService.showSuccess("Notice successfully updated..", "Thanks!");
            this.router.navigate(['/apis/notice-list']);
            this.noticeForm.reset();
          }
          else {
            this.notifyService.showWarning("Notice not updated..", "Fail!");
          }
        },
        (error) => {
          this.notifyService.showWarning("Notice not updated..", "Fail!");
          console.log(error)
        }
      );
    }
  }

  backToList() {
    this.router.navigate(['/apis/notice-list']);
  }
  onDateChange(): void {
    this.publishDate = this.noticeForm.get('publishDate').value;
    this.expireDate = this.noticeForm.get('expireDate').value;
    var pd = new Date(`${this.publishDate.year}-${this.publishDate.month}-${this.publishDate.day}`);
    var ed = new Date(`${this.expireDate.year}-${this.expireDate.month}-${this.expireDate.day}`);
    if (pd > ed) {
      this.noticeForm.controls.expireDate.setValue(this.publishDate);
    }
  }
}
