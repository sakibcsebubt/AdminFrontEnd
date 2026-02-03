import {Component, OnInit} from '@angular/core';
import {FormBuilder, FormGroup, Validators} from '@angular/forms';
import {ActivatedRoute, Router} from '@angular/router';
import {AngularEditorConfig} from '@kolkov/angular-editor';
import {CommonService} from 'src/app/shared/service/common.service';
import {NotificationService} from 'src/app/shared/service/notification.service';
import {environment} from 'src/environments/environment';
import {SmsTemplate} from '../../../shared/models/SmsTemplate';

@Component({
  selector: 'app-smstemplate-entry',
  templateUrl: './smstemplate-entry.component.html',
  styleUrls: ['./smstemplate-entry.component.scss']
})
export class SmstemplateEntryComponent implements OnInit {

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
  public smstemplateForm: FormGroup;
  public isEdit = false;
  smstemplate: SmsTemplate = new SmsTemplate();
  publishDate;
  public emailkeywordList = [];

  constructor(private formBuilder: FormBuilder,
              private router: Router,
              private route: ActivatedRoute,
              private commonSevice: CommonService,
              private notifyService: NotificationService) {
    this.createAccountForm();
  }

  createAccountForm() {
    this.smstemplateForm = this.formBuilder.group({
      id: [0],
      name: ['', Validators.required],
      code: ['', Validators.required],
      body: ['', Validators.required],
      isActive: [true, Validators.required]
    });
  }

  ngAfterViewInit() {

  }

  ngOnInit() {
    this.getEmailKeywordList();
    // this.userId=this.route.snapshot.paramMap.get('id')??"";
    if (localStorage.getItem('rowData') !== '') {
      this.smstemplate = JSON.parse(localStorage.getItem('rowData'));
      console.log(this.smstemplate);
      this.isEdit = true;
    }

    this.smstemplateForm.patchValue({
      id: this.smstemplate.id ?? 0,
      name: this.smstemplate.name ?? '',
      code: this.smstemplate.code ?? '',
      body: this.smstemplate.body ?? '',
      isActive: this.smstemplate.isActive ?? true

    });
  }

  onSubmit() {
    const smstemplateObj = {
      id: this.smstemplateForm.controls.id.value,
      name: this.smstemplateForm.controls.name.value,
      code: this.smstemplateForm.controls.code.value,
      body: this.smstemplateForm.controls.body.value,
      isActive: this.smstemplateForm.controls.isActive.value
    };
    if (this.smstemplateForm.controls.id.value === 0) {
      this.commonSevice.postData(environment.smsTemplateList, smstemplateObj).subscribe(
        (res: any) => {
          if (res > 0) {
            this.notifyService.showSuccess('SMS Template successfully created..', 'Thanks!');
            this.smstemplateForm.reset();
            this.smstemplateForm.controls.isActive.setValue(true);
          } else {
            this.notifyService.showWarning('SMS Template not created..', 'Fail!');
          }
        },
        (error) => {
          this.notifyService.showWarning('SMS Template not created..', 'Fail!');
          console.log(error);
        }
      );
    } else {
      this.commonSevice.putData(environment.smsTemplateList, this.smstemplateForm.value).subscribe(
        (res: any) => {
          if (res > 0) {
            this.notifyService.showSuccess('SMS Template successfully updated..', 'Thanks!');
            this.router.navigate(['/apis/smstemplate-list']);
            this.smstemplateForm.reset();
          } else {
            this.notifyService.showWarning('SMS Template not updated..', 'Fail!');
          }
        },
        (error) => {
          this.notifyService.showWarning('SMS Template not updated..', 'Fail!');
          console.log(error);
        }
      );
    }
  }

  backToList() {
    this.router.navigate(['/apis/smstemplate-list']);
  }

  getEmailKeywordList() {
    this.commonSevice.getData(environment.emailkeywordList).subscribe(
      (res: any) => {
        this.emailkeywordList = res;
        console.log(this.emailkeywordList);
      },
      error => {
        // this.notifyService.showError("Data Not Found.", "Please Try again!");
      }
    );
  }
}
