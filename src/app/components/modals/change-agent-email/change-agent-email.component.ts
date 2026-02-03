import { Component, Input, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
import { CommonService } from 'src/app/shared/service/common.service';
import { NotificationService } from 'src/app/shared/service/notification.service';
import { environment } from 'src/environments/environment';

@Component({
  selector: 'app-change-agent-email',
  templateUrl: './change-agent-email.component.html',
  styleUrls: ['./change-agent-email.component.scss']
})
export class ChangeAgentEmailComponent implements OnInit {

  @Input() title: string;
  @Input() btnOkText: string;
  @Input() btnCancelText: string;
  @Input() data: any;
  isNull :boolean=false;
  isConfirmNull:boolean=false;
  isNotSame=false;
  userCheckMessage:string="";
  userList:any=[];
  
  public modalForm: FormGroup;
  constructor(
    private activeModal: NgbActiveModal,
    private formBuilder: FormBuilder,
    private notifyService: NotificationService,
    private commonService: CommonService,) { }
  ngOnInit(): void {
    this.createForm();
    this.modalForm.valueChanges.subscribe(() => {
      this.isNull = false;  
      this.isConfirmNull= false;
      this.isNotSame=false;
       
    });
  }
 
  createForm() {
    this.modalForm = this.formBuilder.group({
      email: [null, Validators.compose([Validators.required, Validators.pattern('^[a-zA-Z0-9_\\.-]+@([a-zA-Z0-9-]+\\.)+[a-zA-Z]{2,6}$')])],
      confirmEmail: [null, Validators.required],
      adminPin: [null, Validators.required],
      id: [this.data.id, Validators.required]
    });
  }

  
  onSubmit() {
    this.isNull= false;
    this.isConfirmNull= false;
    this.userCheckMessage="";
    console.log(this.modalForm.value);
    if( this.modalForm.controls.email.value===null || this.modalForm.controls.email.value==="")
    {
       this.isNull = true; 
    }
    else if( this.modalForm.controls.confirmEmail.value===null || this.modalForm.controls.confirmEmail.value==="")
    {
       this.isConfirmNull = true;
       console.log("Emptye");
    }
    if (this.modalForm.valid && this.modalForm.controls.email.value === this.modalForm.controls.confirmEmail.value) {
        this.commonService.putData(environment.resetB2BEmail, this.modalForm.value).subscribe(
          (res: any) => {
            if (res.isSuccess) {
              this.notifyService.showSuccess(res.message, 'Success!');
              this.activeModal.close(true);
            } else {
              this.notifyService.showError(res.message, 'Failed');
            }
          },
          error => {
            this.notifyService.showWarning('Something Went Wrong', 'Error');
          }
        );
    }
     else {
      if(this.modalForm.controls.email.value!==this.modalForm.controls.confirmEmail.value)
      {
          this.isNotSame= true;
      }
      this.notifyService.showWarning('Look for Red Messages', 'Invalid Data');
    }
  }

  public decline() {
    this.activeModal.close(false);
  }

  FindUser()
  {
   let userEmail:string = "";
    this.userList=[];
    if( this.modalForm.controls.email.value===null || this.modalForm.controls.email.value==="")
    {
      userEmail = this.modalForm.controls.email.value; 
    }
  
      this.commonService.postData(environment.getUserByEmail, this.modalForm.value).subscribe(
        (res: any) => {
          if (res.isSuccess) {
            this.userCheckMessage = res.message;
            this.userList= res.data;
            console.log(this.userList);
            console.log(res);
          } else {
            this.userCheckMessage = res.message;
          }
        },
        error => {
          this.notifyService.showWarning('Something Went Wrong', 'Error');
        }
      );
  
  }
}
