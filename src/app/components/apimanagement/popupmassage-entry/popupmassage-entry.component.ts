import { DatePipe } from '@angular/common';
import { Component, ElementRef, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { CommonService } from 'src/app/shared/service/common.service';
import { NotificationService } from 'src/app/shared/service/notification.service';
import { environment } from 'src/environments/environment';
import { ClientSettings } from 'src/settings/clientSettings';
import { ViewChild } from "@angular/core";

@Component({
  selector: 'app-popupmassage-entry',
  templateUrl: './popupmassage-entry.component.html',
  styleUrls: ['./popupmassage-entry.component.scss']
})
export class PopupMassageEntryComponent implements OnInit {
  public popupMassageForm: FormGroup;
  public permissionForm: FormGroup;
  public UserCatergoryList = [];
  public imageSrc: string;
  public isEdit: boolean = false;
  public fileName = '';
  public popupmassage;
  public uploadfile;
  public popupTypeId = 1;
  public ThisImageUrl;
  public welcomePageImageValidationFlag = true;
  clientInfo: any;
  client: ClientSettings = new ClientSettings();
  public width = 0;
  public height = 0;
  public popupHeight = 0;
  public popupWidth = 0;
  constructor(private formBuilder: FormBuilder,
    private router: Router,
    private route: ActivatedRoute,
    private commonService: CommonService,
    private datePipe: DatePipe,
    private notifyService: NotificationService) {
    this.createPopupForm();
    this.createPermissionForm();
  }

  @ViewChild("InputFile", { static: false })
  InputFile: ElementRef;

  createPopupForm() {
    this.popupMassageForm = this.formBuilder.group({
      id: [0],
      popupTypeId: [null, [Validators.required]],
      name: [null, [Validators.required]],
      ImageName: [null],
      imageUrl: [null],
      isActive: [true, Validators.required],
      startDate: [null, Validators.required],
      expireDate: [null, Validators.required],
      priority: [null, Validators.required],

    })
  }
  createPermissionForm() {
    this.permissionForm = this.formBuilder.group({
    })
  }

  ngOnInit() {
    this.clientInfo = this.client.getClientInfo();
    this.getUserCatergoryList();
    if (localStorage.getItem("rowDatapopup") != "") {
      this.popupmassage = JSON.parse(localStorage.getItem("rowDatapopup"));
      console.log(this.popupmassage, 'Se data')
      this.isEdit = true;
    }
    console.log('local item ', this.popupmassage)
    if (this.popupmassage !== null && this.popupmassage !== undefined) {
      this.popupMassageForm.patchValue({
        id: this.popupmassage?.id,
        popupTypeId: this.popupmassage?.popupTypeId,
        name: this.popupmassage?.name,
        ImageName: this.popupmassage?.imageName,
        imageUrl: this.popupmassage?.imageUrl,
        isActive: this.popupmassage?.isActive,
        priority: this.popupmassage?.priority,
        startDate: this.datePipe.transform(this.popupmassage?.startDate, 'yyyy-MM-dd HH:mm') ?? null,
        expireDate: this.datePipe.transform(this.popupmassage?.expireDate, 'yyyy-MM-dd HH:mm') ?? null,
      });
      this.imageSrc = this.popupmassage?.imageUrl;
    }
  }

  onSubmit() {
    if (this.popupMassageForm.controls.popupTypeId.value == 7) {
      if (this.welcomePageImageValidationFlag) {
        this.localFileUpload();
      }
      else {
        this.notifyService.showWarning('Error is image validation', 'Fail');
      }
    }
    else {
      this.localFileUpload();
    }
  }
  validateheight() {
    this.popupHeight = this.popupMassageForm.controls.height.value ?? 650;
  }
  validateWidth() {
    this.popupWidth = this.popupMassageForm.controls.width.value ?? 1200;
  }
  localFileUpload() {
    if (this.uploadfile == null && this.isEdit == false) {
      this.notifyService.showWarning('Please attach a Image', 'Warning!');
      return false;
    }
    if (this.uploadfile) {
      const formData = new FormData();
      formData.append(`file`, this.uploadfile);
      this.commonService.postDataWithImage(environment.popupuploadFile + '/' + 1, formData).subscribe((res) => {
        console.log('Image response ', res);
        this.popupMassageForm.controls.ImageName.setValue(res.fileName);
        this.dataAndS3Upload();
      },
        (error) => {
          console.log(error);
        });
    }
    else {
      this.dataAndS3Upload();
    }
  }

  dataAndS3Upload() {
    if (this.popupMassageForm.valid) {
      const popupMassageObj = {
        id: this.popupMassageForm.controls.id.value ?? 0,
        popupTypeId: this.popupMassageForm.controls.popupTypeId.value ?? 1,
        name: this.popupMassageForm.controls.name.value ?? "",
        ImageName: this.popupMassageForm.controls.ImageName.value ?? "",
        isActive: this.popupMassageForm.controls.isActive.value ?? false,
        startDate: this.popupMassageForm.controls.startDate.value ?? null,
        priority: this.popupMassageForm.controls.priority.value ?? 1,
        expireDate: this.popupMassageForm.controls.expireDate.value ?? null,
        imageUrl: (this.popupMassageForm.controls.ImageName.value ?? "") === "" ? this.popupMassageForm.controls.imageUrl.value : this.client.getClientInfo().s3URL + this.popupMassageForm.controls.ImageName.value,
      };
      console.log('From read value: ', popupMassageObj);
      this.ThisImageUrl = this.client.getClientInfo().s3URL + this.popupMassageForm.controls.ImageName.value;
      console.log('making Url ', this.ThisImageUrl);
      console.log('Image', this.popupMassageForm.controls.ImageName.value ?? "");
      if (this.isEdit === true) {
        this.commonService.putData(environment.addORupdatePopupdata, popupMassageObj).subscribe((res: any) => {
          if (res.isSuccess == true) {
            this.notifyService.showSuccess('Popup successfully Updated..', 'Thanks!');
            this.router.navigate(['/apis/popupmassage-list/0']);
          }
          else {
            this.notifyService.showWarning("Popup not Updated..", "Fail!");
          }
        },
          (error) => {
            console.log(error);
          });
      }
      else {
        this.commonService.postData(environment.addORupdatePopupdata, popupMassageObj).subscribe((res: any) => {
          console.log('test ', res);
          if (res.isSuccess == true) {
            this.notifyService.showSuccess('Popup successfully Inserted..', 'Thanks!');
            this.router.navigate(['/apis/popupmassage-list/0']);
          }
          else {
            this.notifyService.showWarning("Popup not Inserted..", "Fail!");
          }
        },
          (error) => {
            console.log(error);
          });
      }
    }
    else {
      this.notifyService.showWarning('Please Fill Required Feilds', 'Warning!');
    }
  }
  onImageSelected(event: any) {
    const file: File = event.target.files[0];
    if (file) {
      const validImageTypes = ['image/png', 'image/jpg', 'image/jpeg'];
      if (!validImageTypes.includes(file.type)) {
        this.notifyService.showWarning("Please select a valid image file (PNG, JPG, JPEG)!", "Fail!");
        this.welcomePageImageValidationFlag = false;
        return; 
      }
  
      this.welcomePageImageValidationFlag = true;
      this.fileName = file.name;
  
      const formData = new FormData();
      formData.append('file', file);
      this.uploadfile = file;
  
      const reader = new FileReader();
      reader.onload = (e: any) => {
        const img = new Image();
        img.src = e.target.result;
        img.onload = (rs: any) => {
          this.width = rs.currentTarget['width'];
          this.height = rs.currentTarget['height'];
          this.imageSrc = e.target.result;
        };
      };
      reader.readAsDataURL(file);
    }
  }
  getUserCatergoryList() {
    this.commonService.getData(environment.userCatergoryList).subscribe(
      (res: any) => {
        this.UserCatergoryList = res.data;
        console.log('Catergory list :', this.UserCatergoryList);
      },
      (error) => {
        console.log(error);
      }
    );
  }
  backToList() {
    this.router.navigate(['/apis/popupmassage-list/0']);
  }

  OnPopupTypeChange() {
    this.InputFile.nativeElement.value = "";
    this.imageSrc = undefined;
  }
}
