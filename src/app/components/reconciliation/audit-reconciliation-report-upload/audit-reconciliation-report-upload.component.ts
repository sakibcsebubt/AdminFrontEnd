import { Component, OnInit } from "@angular/core";
import { Router } from "@angular/router";
import { CommonService } from "src/app/shared/service/common.service";
import { NotificationService } from "src/app/shared/service/notification.service";
import { environment } from "src/environments/environment";
import { SharedTicketDataService } from "src/app/shared/service/shareTicketData.service";


@Component({
  selector: 'app-audit-reconciliation-report-upload',
  templateUrl: './audit-reconciliation-report-upload.component.html',
  styleUrls: ['./audit-reconciliation-report-upload.component.scss']
})
export class AuditReconciliationReportUploadComponent implements OnInit {

  supplierList: any[] = [];
  public fileName = '';
  public fileSource: string = null;
  public maxDate: string;
  public supplierId: number = null;
  public supplierName: string = '';
  public supplierCode: string = '';
  public date: Date = null;
  public dateTo: Date = null;
  isUploadedOnS3: boolean = false;
  isFileUploaded: boolean = false;
  isResultTableOpen: boolean = false;
  isCollapsed: boolean = false;
  selectedType: string = 'supplier';
  constructor
    (
      public commonService: CommonService,
      private notifyService: NotificationService,
      private sharedTicketDataService: SharedTicketDataService) {
  }

  ngOnInit(): void {
    this.getSupplierList();
  }

  getSupplierList() {
    this.commonService.getData(environment.apiDrpodownList).subscribe(
      (response: any) => {
        this.supplierList = response;
      },
      () => {
        this.notifyService.showError('Something Went Wrong', 'Error');
      }
    );
  }

  onFileSelected(event) {
    const file: File = event.target.files[0];
    if (file) {
      this.fileName = file.name;
      const formData = new FormData();
      formData.append(`file`, file);

      const reader = new FileReader();
      reader.onload = (e: any) => {
        this.setFileSourceValue(e.target.result);
      };
      reader.readAsDataURL(event.target.files[0]);

      this.commonService.postDataWithImage(environment.reconciliationFileUpload, formData)
        .subscribe((response) => {
          if (response.isSuccess === true) {
            this.isFileUploaded = true;
            this.notifyService.showSuccess(response.message, 'Success');
            this.fileName = response.data.fileName;
            this.isUploadedOnS3 = response.data.isUploaded
          }
          else {
            this.notifyService.showWarning(response.message, 'Failed');
          }
        },
          () => {
            this.notifyService.showError('Something Went Wrong', 'Fail!');
          });
    }
  }
  setFileSourceValue(value) {
    this.fileSource = value;
  }


  onSupplierChange() {
    this.resetRecordList();
    let supplier = this.supplierList.find(s => s.id === this.supplierId);
    if (supplier) {
      this.supplierName = supplier.name?.trim();
      this.supplierCode = supplier.code?.trim();
    }
  }

  submit() {
    this.isResultTableOpen = false;
    if (this.isFileUploaded == true) {
      // const obj = {
      //   supplierId: this.supplierId,
      //   supplierName: this.supplierName,
      //   isUploadedOnS3: this.isUploadedOnS3,
      //   attachmentName: this.fileName
      // }
      const submitObj = {
        supplierId: this.supplierId,
        isBspReport: this.selectedType == "bsp" ? true : false,
        supplierName: this.supplierName,
        isUploadedOnS3: this.isUploadedOnS3,
        attachmentName: this.fileName
      };
      this.commonService.postData(environment.UploadAuditReconciliationReport, submitObj).subscribe(
        (response: any) => {
          if (response.isSuccess === true) {
            if (response.data > 0)
              this.notifyService.showSuccess(response.message, 'Success!');
            else
              this.notifyService.showWarning("No Data Found For Inserting", "Fail!")
          }
          else {
            //this.resetRecordList();
            this.notifyService.showWarning(response.message, 'Fail!');
          }
        },
        () => {
          //this.resetRecordList();
          this.notifyService.showWarning('Something Went Wrong', 'Fail!');
        }
      );
    }
  }
  resetRecordList() {
    this.fileName = null;
    this.isUploadedOnS3 = false;
    this.isFileUploaded = false;
    this.isResultTableOpen = false;
  }


  clear(fileInput: any) {
    this.fileName = '';
    this.fileSource = null;
    this.supplierId = null;
    this.supplierName = '';
    this.date = null;
    this.isUploadedOnS3 = false;
    this.isFileUploaded = false;
    this.isResultTableOpen = false;
    fileInput.value = '';
    this.isResultTableOpen = false;
    this.selectedType = "supplier";
    this.resetRecordList();
  }

  submitFormCollapse() {
    this.isCollapsed = !this.isCollapsed;
  }

  onTypeChange() {
    console.log(this.selectedType);
  }
}
