import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { AngularEditorConfig } from '@kolkov/angular-editor';
import { EmailTemplate } from 'src/app/shared/models/EmailTemplate';
import { CommonService } from 'src/app/shared/service/common.service';
import { NotificationService } from 'src/app/shared/service/notification.service';
import { environment } from 'src/environments/environment';

@Component({
  selector: 'app-emailtemplate-entry',
  templateUrl: './emailtemplate-entry.component.html',
  styleUrls: ['./emailtemplate-entry.component.scss'],
})
export class EmailtemplateEntryComponent implements OnInit {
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
  public emailtemplateForm: FormGroup;
  public isEdit: boolean = false;
  emailtemplate: EmailTemplate = new EmailTemplate();
  public emailtypeList = [];
  publishDate;
  expireDate;
  public emailkeywordList = [];
  constructor(
    private formBuilder: FormBuilder,
    private router: Router,
    private route: ActivatedRoute,
    private commonSevice: CommonService,
    private notifyService: NotificationService
  ) {
    this.createAccountForm();
  }

  createAccountForm() {
    this.emailtemplateForm = this.formBuilder.group({
      id: [0],
      emailTypeId: [null, Validators.required],
      name: ['', Validators.required],
      code: ['', Validators.required],
      subject: ['', Validators.required],
      body: ['', Validators.required],
      ccEmails: [''],
      sender: ['', Validators.required],
      isActive: [true, Validators.required],
      isSecuritySensitive: [false, Validators.required],
    });
  }
  ngAfterViewInit() {}
  ngOnInit() {
    this.getEmailTypeList();
    this.getEmailKeywordList();
    //this.userId=this.route.snapshot.paramMap.get('id')??"";
    if (localStorage.getItem('rowData') != '') {
      this.emailtemplate = JSON.parse(localStorage.getItem('rowData'));
      console.log(this.emailtemplate);
      this.isEdit = true;
    }

    if (this.emailtemplate) {
      this.emailtemplateForm.patchValue({
        id: this.emailtemplate.id ?? 0,
        emailTypeId: this.emailtemplate.emailTypeId,
        name: this.emailtemplate.name ?? '',
        code: this.emailtemplate.code ?? '',
        subject: this.emailtemplate.subject ?? '',
        body: this.emailtemplate.body ?? '',
        ccEmails: this.emailtemplate.ccEmails ?? '',
        sender: this.emailtemplate.sender ?? '',
        isActive: this.emailtemplate.isActive ?? true,
        isSecuritySensitive: this.emailtemplate.isSecuritySensitive ?? false,
      });
    }
  }

  onSubmit() {
    const emailName: string = this.emailtemplateForm.controls.name.value;
    const emailCode: string = this.emailtemplateForm.controls.code.value;
    const emailSubject: string = this.emailtemplateForm.controls.subject.value;
    const emailBody: string = this.emailtemplateForm.controls.body.value;
    let ccEmails: string = this.emailtemplateForm.controls.ccEmails.value;
    const emailSender: string = this.emailtemplateForm.controls.sender.value;

    const isValidEmailTemplate = this.isValidInput(
      emailName,
      emailCode,
      emailSubject,
      emailBody,
      ccEmails,
      emailSender
    );

    if (isValidEmailTemplate == false) {
      this.notifyService.showWarning(
        'Remove script(s) from the Email Template.',
        'Warning'
      );
      return;
    }

    if (this.emailtemplateForm.controls.isSecuritySensitive.value == true) {
      ccEmails = '';
    }

    let emailtemplateObj = {
      id: this.emailtemplateForm.controls.id.value,
      emailTypeId: this.emailtemplateForm.controls.emailTypeId.value,
      name: emailName,
      code: emailCode,
      subject: emailSubject,
      body: emailBody,
      ccEmails: ccEmails,
      sender: emailSender,
      isActive: this.emailtemplateForm.controls.isActive.value,
      isSecuritySensitive:
        this.emailtemplateForm.controls.isSecuritySensitive.value,
    };
    if (this.emailtemplateForm.controls.id.value === 0) {
      this.commonSevice
        .postData(environment.emailtemplateList, emailtemplateObj)
        .subscribe(
          (res: any) => {
            if (res > 0) {
              this.notifyService.showSuccess(
                'Email Template successfully created..',
                'Thanks!'
              );
              this.emailtemplateForm.reset();
              this.emailtemplateForm.controls.isActive.setValue(true);
            } else {
              this.notifyService.showWarning(
                'Email Template not created..',
                'Fail!'
              );
            }
          },
          (error) => {
            this.notifyService.showWarning(error.body, 'Fail!');
            console.log(error);
          }
        );
    } else {
      this.commonSevice
        .putData(environment.emailtemplateList, emailtemplateObj)
        .subscribe(
          (res: any) => {
            if (res > 0) {
              this.notifyService.showSuccess(
                'Email Template successfully updated..',
                'Thanks!'
              );
              this.router.navigate(['/apis/emailtemplate-list']);
              this.emailtemplateForm.reset();
            } else {
              this.notifyService.showWarning(
                'Email Template not updated..',
                'Fail!'
              );
            }
          },
          (error) => {
            this.notifyService.showWarning(error.errors.body, 'Fail!');
            console.log(error);
          }
        );
    }
  }

  isValidInput(...inputs: string[]): boolean {
    const forbiddenKeywords = ['&lt;script', '<script', '&lt;link', '<link'];

    for (const input of inputs) {
      for (const keyword of forbiddenKeywords) {
        if (input.toLowerCase().includes(keyword)) {
          return false;
        }
      }
    }
  }

  backToList() {
    this.router.navigate(['/apis/emailtemplate-list']);
  }
  getEmailTypeList() {
    this.commonSevice.getData(environment.emailtypeDrpodownList).subscribe(
      (res: any) => {
        this.emailtypeList = res;
        console.log(this.emailtypeList);
      },
      (error) => {
        // this.notifyService.showError("Data Not Found.", "Please Try again!");
      }
    );
  }
  getEmailKeywordList() {
    this.commonSevice.getData(environment.emailkeywordList).subscribe(
      (res: any) => {
        this.emailkeywordList = res;
        console.log(this.emailkeywordList);
      },
      (error) => {
        // this.notifyService.showError("Data Not Found.", "Please Try again!");
      }
    );
  }
}
