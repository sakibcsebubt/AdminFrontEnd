
import { Component, OnInit } from '@angular/core';
import { FormGroup, FormBuilder, Validators } from '@angular/forms';
import { CommonService } from 'src/app/shared/service/common.service';
import { environment } from 'src/environments/environment';
import { Router } from '@angular/router';
import { NotificationService } from 'src/app/shared/service/notification.service';
import { ConfirmationService } from 'src/app/shared/service/confirmation.service';


@Component({
  selector: 'app-manualbooking-step1',
  templateUrl: './manualbooking-step1.component.html',
  styleUrls: ['./manualbooking-step1.component.scss']
})
export class ManualbookingStep1Component implements OnInit {

  constructor(private commonSevice: CommonService,
    private notifyService: NotificationService,
    private router: Router,
    private confirmationService: ConfirmationService,
    private formBuilder: FormBuilder) {
    this.createpassengerInfoForm();
  }

  public ManualBookingForm: FormGroup;
  public CheckboxForm: FormGroup;


  public fileName: string;
  public imageSrc: string;
  public ticketNo: string;
  public apiinfo_list;
  public fileExtension;
  public agentList: [];
  isPriceDeducted = false;
  public agent;
  public titles = [
    { id: 'Mr', name: 'Mr' },
    { id: 'Ms', name: 'Ms' },
    { id: 'Mrs', name: 'Mrs' },
    { id: 'Miss', name: 'Miss' },
    { id: 'Mstr', name: 'Mstr' },
  ];

  ngOnInit(): void {
    this.apiinfoList();
    this.getAgentList();
  }

  createpassengerInfoForm() {
    this.ManualBookingForm = this.formBuilder.group({
      title: ['Mr', [Validators.required]],
      firstName: ['', [Validators.required]],
      lastName: ['', [Validators.required]],
      ticketNo: [''],
      fileName: [null],
      pnr: ['', Validators.compose([Validators.required, Validators.minLength(6)])],
      amount: ['', [Validators.required]],
      apiId: [null, [Validators.required]],
      agentId: [null, [Validators.required]],
      // isPriceDeducted: true
      // isBooking:[null]
    });
    this.CheckboxForm = this.formBuilder.group({
      isBooking: [false]
    });
  }

  changeIsDeduct() {
    this.ManualBookingForm.controls.isPriceDeducted.setValue(!this.ManualBookingForm.controls.isPriceDeducted.value);
  }

  isAgentHaultStatus() {
    this.commonSevice.getData(environment.agentInfo + '/' + this.ManualBookingForm.controls.agentId.value).subscribe(
      (response: any) => {
        this.agent = response;
        if (this.isPriceDeducted) {
          this.commonSevice.getData(environment.checkHaultStatusAgentinfo + '/' + this.agent.apiUserId).subscribe(
            (res: any) => {
              console.log(res);
              if (res.isHaultStatus) {
                this.confirmationService.confirm('md', 'Warning', 'This Agent Account is on Hault.', 'Proceed', 'Cancel', '#ffe6e6')
                  .then((confirmed) => {
                    if (confirmed) {
                      this.onManualBookingSave();
                    }
                  })
              }
              else {
                this.onManualBookingSave();
              }
            },
            (error) => {
              console.log(error);
              this.notifyService.showWarning('Agent not Checked..', 'Fail!');
            }
          );
        }
        else {
          this.onManualBookingSave();
        }
      },
      error => {
        this.notifyService.showError('No Agent found', 'Please Try again!');
      }
    );
  }

  amountCheck() {
    const valForComp = this.ManualBookingForm.controls.amount.value;
    const value = Number(valForComp);
    if (((/^\d+$/.test(valForComp)) === false && value <= 0)) {
      this.ManualBookingForm.controls.amount.setValue(0);
    }
  }


  onManualBookingSave() {
    if (this.ManualBookingForm.valid) {
      const postData = {
        title: this.ManualBookingForm.controls.title.value,
        firstName: this.ManualBookingForm.controls.firstName.value,
        lastName: this.ManualBookingForm.controls.lastName.value,
        ticketNumbers: this.ManualBookingForm.controls.ticketNo.value,
        pnr: this.ManualBookingForm.controls.pnr.value,
        totalPriceSelling: this.ManualBookingForm.controls.amount.value,
        apiId: this.ManualBookingForm.controls.apiId.value,
        agentId: this.ManualBookingForm.controls.agentId.value,
        fileName: this.fileName,
        isBooking: this.CheckboxForm.controls.isBooking.value,
        isPriceDeducted: this.isPriceDeducted
      };
      if (this.ManualBookingForm.controls.fileName.value == null && this.CheckboxForm.controls.isBooking.value === false) {
        this.notifyService.showWarning('File not selected', 'Fail');
        return;
      }
      this.commonSevice.postDataWithImage(environment.manualBookingFirstStep, postData).subscribe((res) => {
        console.log(res);
        if (res.isSuccess) {
          this.notifyService.showSuccess(res.message, 'Thanks!');
          this.ManualBookingForm.reset();
          this.router.navigate(['/apis/manualbooking-list']);
        } else {
          this.notifyService.showWarning(res.message, 'Fail!');
        }
      },
        (error) => {
          console.log(error);
        });
    } else {
      if (!this.ManualBookingForm.get('title').valid) {
        this.notifyService.showWarning('Please Fill The Title Field', 'Invalid Data');
      }
      else if (!this.ManualBookingForm.get('firstName').valid) {
        this.notifyService.showWarning('Please Fill The First Name Field', 'Invalid Data');
      }
      else if (!this.ManualBookingForm.get('lastName').valid) {
        this.notifyService.showWarning('Please Fill The Last Name Field', 'Invalid Data');
      }
      else if (!this.ManualBookingForm.get('pnr').valid) {
        this.notifyService.showWarning('Please Fill The PNR Field', 'Invalid Data');
      }
      else if (!this.ManualBookingForm.get('amount').valid) {
        this.notifyService.showWarning('Please Fill The Amount Field', 'Invalid Data');
      }
      else if (!this.ManualBookingForm.get('apiId').valid) {
        this.notifyService.showWarning('Please Fill The Api ID Field', 'Invalid Data');
      }
      else if (!this.ManualBookingForm.get('agentId').valid) {
        this.notifyService.showWarning('Please Fill The Agent ID Field', 'Invalid Data');
      } else {
        this.notifyService.showWarning('Please Fill All The Field\'s Properly', 'Invalid Data');
      }

    }

  }

  onFileSelected(event) {
    const file: File = event.target.files[0];

    if (file) {

      this.fileName = file.name;
      this.fileExtension = this.fileName.split('.').pop();
      console.log(file);

      const formData = new FormData();
      formData.append(`file`, file);

      this.commonSevice.postDataWithImage(environment.manualBookingfileUpload + '/' + this.ticketNo, formData).subscribe((res) => {
        console.log(res);
        this.fileName = res.fileName;
      },
        (error) => {
          console.log(error)
        });
    }
  }

  onChangeTicketNo(event) {
    this.ticketNo = event.target.value;
  }
  onChangeIsPriceDeducted(event) {
    this.isPriceDeducted = event.target.checked;
  }

  apiinfoList() {
    this.commonSevice.getData(environment.apiDrpodownList).subscribe(
      (res: any) => {
        this.apiinfo_list = res;
      },
      (error) => {
        console.log(error);
      }
    );
  }

  backToList() {
    this.router.navigate(['/apis/manualbooking-list']);
  }

  getAgentList() {
    this.commonSevice.getData(environment.agentinfoDrpodownList).subscribe(
      (res: any) => {
        this.agentList = res;
      },
      error => {
      }
    );
  }

  IfPnrAlreadyExists() {
    this.ManualBookingForm.controls.pnr.setValue(this.ManualBookingForm.get('pnr')?.value.toUpperCase());
    if ((this.ManualBookingForm.get('pnr')?.value).trim().length >= 6) {
      this.commonSevice.getData(environment.ifPnrAlreadyExists + '/' +
        this.ManualBookingForm.get('pnr')?.value.trim()).subscribe((res: any) => {
          if (res.isSuccess) {
            if (res.data === true) {
              this.ManualBookingForm.get('pnr').setErrors({ exists: true });
            }
          }
        });
    }
  }
}
