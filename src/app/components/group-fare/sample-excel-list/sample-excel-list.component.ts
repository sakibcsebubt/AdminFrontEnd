import { Component, OnInit } from '@angular/core';
import { CommonService } from 'src/app/shared/service/common.service';
import { environment } from 'src/environments/environment';
import { ClientSettings } from 'src/settings/clientSettings';
import { GroupFareSampleExcel } from '../group-fare-excel.model';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { SampleExcelFormComponent } from '../sample-excel-form/sample-excel-form.component';

@Component({
  selector: 'app-sample-excel-list',
  templateUrl: './sample-excel-list.component.html',
  styleUrls: ['./sample-excel-list.component.scss']
})
export class SampleExcelListComponent implements OnInit {

  public S3URL = "#";
  public localURL = environment.baseUrl + "wwwroot/Uploads/GroupFare/SampleExcelFiles/";
  public activeExcelName: string = "";
  public activeExcelLink: string = "#";
  public activeExcelUploadedByName: string = "N/A";
  public activeExcelUploadedByEmail: string = "N/A";
  public activeExcelUploadDate: string = "N/A";
  public activeExcelRemarks: string = "N/A";
  public activeExcelS3: boolean = false;
  public previousExcelFiles: GroupFareSampleExcel[] = [];

  public readonly emailsWithExcelUploadAccess: string[] = [ "techadmin@email.com" ];
  public userEmail = null;

  constructor(private commonService: CommonService, public modalService: NgbModal) { }

  ngOnInit(): void {
    const clientSettings = new ClientSettings().getClientInfo();
    this.S3URL = clientSettings.s3URL;

    this.getActiveExcelFileInfo();
    this.getPreviousExcelFileInfo();

    this.userEmail = JSON.parse(localStorage.getItem('authModel'))?.email;
  }

  getActiveExcelFileInfo() {
    this.commonService.getData(environment.GetGroupFareSampleExcelInfo + '?isActive=true').subscribe((res: any) => {
      if(res.isSuccess == true && res.data) {
        this.activeExcelName = res.data.excelFileName;
        this.activeExcelLink = this.S3URL + res.data.excelFileName;
        this.activeExcelUploadedByName = res.data.uploadedByName;
        this.activeExcelUploadedByEmail = res.data.uploadedByEmail;
        this.activeExcelRemarks = res.data.remarks;
        this.activeExcelS3 = res.data.isExcelS3;
        this.activeExcelUploadDate = this.formatDate(res.data.uploadDate);
      }
    });
  }

  getPreviousExcelFileInfo() {
    this.commonService.getData(environment.GetGroupFareSampleExcelInfo + '?isActive=false').subscribe((res: any) => {
      if(res.isSuccess == true && res.data) {
        this.previousExcelFiles = res.data;
      }
    });
  }

  downloadExcelFile = (fileName: string) => {
    const fileURL = this.localURL + fileName;
    // this.commonService.nativeDownload(fileURL);
    window.open(fileURL, "_blank");
  };

  formatDate(date) {
    date = new Date(date);

    const options = { 
        day: '2-digit', 
        month: 'long', 
        year: 'numeric', 
        hour: '2-digit', 
        minute: '2-digit', 
        hour12: true 
    };
    
    return date.toLocaleString('en-US', options).replace(',', '');
  }

  openExcelForm() {
    const modalRef = this.modalService.open(SampleExcelFormComponent,{ size: 'md', ariaLabelledBy: 'modal-basic-title', backdrop: 'static' });

    modalRef.componentInstance.closeEvent.subscribe(() => {
      this.getActiveExcelFileInfo();
      this.getPreviousExcelFileInfo();
    });
  }

}
