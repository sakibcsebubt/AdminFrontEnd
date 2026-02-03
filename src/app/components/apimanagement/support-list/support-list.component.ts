import { DatePipe } from '@angular/common';
import { HttpEventType, HttpResponse } from '@angular/common/http';
import { Component, HostListener, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { ResponseData } from 'src/app/shared/models/ResponseData';
import { CommonService } from 'src/app/shared/service/common.service';
import { ConfirmationService } from 'src/app/shared/service/confirmation.service';
import { NotificationService } from 'src/app/shared/service/notification.service';
import { environment } from 'src/environments/environment';
import { ClientSettings } from 'src/settings/clientSettings';
import { ChatNewComponent } from "../../modals/chat-new/chat-new.component";

@Component({
  selector: 'app-support-list',
  templateUrl: './support-list.component.html',
  styleUrls: ['./support-list.component.scss']
})
export class SupportListComponent implements OnInit {
  public closeResult: string;
  public supportOpenedList = [];
  public supportOngoingList = [];
  public supportClosedList = [];
  public agentList = [];
  public historyList = [];
  public supportSubjectList = [];
  exportTypeList = [];
  pageNo = 1;
  pageSize = 30;
  totalRecords: number;
  public actionPermission_list = [];
  pageNoH = 1;
  pageSizeH = 1;
  totalRecordsH: number;
  setDays: number

  status = 1;
  subjectId = 0;
  supportId = 0;
  public supportForm: FormGroup;
  public userEmail = '';
  public activeList = 1;
  public staticURL = 'wwwroot/Uploads/Support/';
  public localURL = '';
  currentPageStatus = 1;
  clientInfo: any;
  client: ClientSettings = new ClientSettings();

  @HostListener('window:resize', ['$event'])
  onResize() {
    setTimeout(() => {
      const style = window.getComputedStyle(
        document.getElementById('main-page-body')
      );
      const searchElement = document.getElementById('search');
      const targetDiv = document.getElementById('auto-height');
      if (targetDiv) {
        targetDiv.style.maxHeight = searchElement
          ? `calc(100vh - ${style.marginTop} - ${searchElement.clientHeight}px - 110px)`
          : `calc(100vh - ${style.marginTop} - 280px`;
      }
    }, 0.5);
  }

  constructor(private commonSevice: CommonService,
    private confirmationService: ConfirmationService,
    private formBuilder: FormBuilder,
    public datePipe: DatePipe,
    private modalService: NgbModal,
    public _commonService: CommonService,
    private router: Router,
    private notifyService: NotificationService) {
    this.localURL = environment.baseUrl + this.staticURL;
    this.createSupportForm();
  }

  createSupportForm() {
    this.supportForm = this.formBuilder.group({
      id: [0],
      agentId: [null, Validators.required],
      fileName: [''],
      message: ['', Validators.required],
      subjectId: [null, Validators.required],
      pnr: [null],
      fromDate: [null],
      toDate: [null],
    });
  }

  ngOnInit(): void {
    this.getMenuPermissionList();
    this.userEmail = sessionStorage.getItem('UserEmail');
    this.getAgentList();
    this.getSupportTypeDropdown();
    this.SetDate(0, this.currentPageStatus);
    this.clientInfo = this.client.getClientInfo();
    this.exportTypeList = this.commonSevice.GetExportType();
  }

  openChat(data: any) {
    const modalRef = this.modalService.open(ChatNewComponent, { size: 'xl', backdrop: 'static', scrollable: true });
    modalRef.componentInstance.agentId = data.agentId;
    modalRef.componentInstance.supportId = data.id;
    modalRef.componentInstance.data = data;
    modalRef.componentInstance.isClosed = false;
  }

  openView(data: any) {
    const modalRef = this.modalService.open(ChatNewComponent, { size: 'xl', backdrop: 'static', scrollable: true });
    modalRef.componentInstance.agentId = data.agentId;
    modalRef.componentInstance.supportId = data.id;
    modalRef.componentInstance.data = data;
    modalRef.componentInstance.isClosed = true;
  }

  getMenuPermissionList() {
    this._commonService.GetRoleWiseActionsPermission(this.router.url).subscribe(
      (res: any) => {
        this.actionPermission_list = res;

        console.log('Suupport permission', this.actionPermission_list)
      },
      (error) => {
        console.log(error);
        this.actionPermission_list = [];
      }
    );
  }

  clear() {
    this.supportForm.patchValue({
      pnr: null,
      agentId: null,
      subjectId: null,
      fromDate: null,
      toDate: null
    });
  }

  loadSupportInfo(status) {
    if (status !== this.currentPageStatus) {
      this.currentPageStatus = status;
      this.pageNo = 1;
    }
    this.activeList = status;
    this.status = status;
    const agentId = this.supportForm.controls.agentId.value ?? 0;
    this.subjectId = this.supportForm.controls.subjectId.value ?? 0;
    this.supportOpenedList = [];
    this.supportOngoingList = [];
    this.supportClosedList = [];
    const pnr = this.supportForm.controls.pnr.value;
    const fromDate = this.supportForm.controls.fromDate.value;
    const toDate = this.supportForm.controls.toDate.value;
    let url = environment.supportListByStatus + '/' + agentId + '/' + this.status + '/' + this.subjectId + `?pageNumber=${this.pageNo}&pageSize=${this.pageSize}`;
    if (pnr !== null && pnr !== undefined && pnr?.trim() !== '') {
      url += `&pnr=${pnr}`;
    }
    if (fromDate !== null ) {
      url += `&fromDate=${fromDate}`;
    }
    if (toDate !== null ) {
      url += `&toDate=${toDate}`;
    }

    this._commonService.getData(url).subscribe(
      (res: any) => {
        if (status === 1) {
          this.supportOpenedList = res.data;
          this.supportOpenedList.forEach(element => {
            element.ticketNumber = element.ticketNumber.replace(/,/g, '\n');
          });
        } else if (status === 2) {
          this.supportOngoingList = res.data;
          this.supportOngoingList.forEach(element => {
            element.ticketNumber = element.ticketNumber.replace(/,/g, '\n');
          });
        } else
          if (status === 3) {
            this.supportClosedList = res.data;
            this.supportClosedList.forEach(element => {
              element.ticketNumber = element.ticketNumber.replace(/,/g, '\n');
            });
          }
        this.totalRecords = res.totalRecords;
      },
      (error) => {
        console.log(error);
      }
    );
  }

  SetDate(day, status) {
    this.supportForm.patchValue({
      fromDate: this.datePipe.transform(
        new Date().setDate(new Date().getDate() - Number(day)),
        'yyyy-MM-dd'
      ),
      toDate: this.datePipe.transform(new Date(), 'yyyy-MM-dd'),
    });
    this.loadSupportInfo(status);
  }

  getAgentList() {
    this._commonService.getData(environment.agentinfoDrpodownList).subscribe(
      (res: any) => {

        this.agentList = res;
      },
      (error) => {
        console.log(error);
      }
    );
  }

  getSupportTypeDropdown() {
    this._commonService.getData(environment.supportSubjectsDropdown).subscribe(
      (res: any) => {

        this.supportSubjectList = res;
      },
      (error) => {
        console.log(error);
      }
    );
  }

  getHistoryList(supportId: any) {
    const agentId = this.supportForm.controls.agentId.value;
    this._commonService.getData(environment.getSupportHistoriesByAgentList + '/' + agentId + '/' + supportId + '/' + false + `?pageNumber=${this.pageNoH}&pageSize=${this.pageSizeH}`).subscribe(
      (res: any) => {

        this.historyList = res.data;
        this.totalRecordsH = res.totalRecords;
        console.log(this.historyList);
      },
      (error) => {
        console.log(error);
      }
    );
  }

  // onFileSelected(event) {
  //   const file: File = event.target.files[0];
  //   if (file) {
  //     this.supportForm.controls.fileName.setValue(file.name);
  //     const formData = new FormData();
  //     formData.append(`file`, file);
  //     this.commonSevice.postDataWithImage(environment.historyFileUpload, formData).subscribe((res) => {
  //       console.log(res);
  //       this.supportForm.controls.fileName.setValue(res.fileName);
  //     },
  //       (error) => {
  //         console.log(error);
  //       });
  //   }
  // }

  // onSubmit() {
  //   if (this.supportForm.controls.message.value === '') {
  //     this.notifyService.showWarning('Please type message..', 'Sorry!');
  //     return;
  //   }

  //   const historyObj = {
  //     id: this.supportForm.controls.id.value,
  //     supportId: this.supportForm.controls.id.value,
  //     agentId: this.supportForm.controls.agentId.value,
  //     fileName: this.supportForm.controls.fileName.value,
  //     message: this.supportForm.controls.message.value,
  //     isAgent: false
  //   };
  //   this.commonSevice.postData(environment.supportHistory, historyObj).subscribe(
  //     (res: any) => {
  //       if (res > 0) {
  //         this.getHistoryList(this.supportForm.controls.id.value);
  //         this.supportForm.controls.message.setValue('');
  //         this.supportForm.controls.fileName.setValue('');
  //         this.notifyService.showSuccess('Message successfully sent..', 'Thanks!');


  //       } else {
  //         this.notifyService.showWarning('Message not sent..', 'Fail!');
  //       }
  //     },
  //     (error) => {
  //       this.notifyService.showWarning('Message not sent..', 'Fail!');
  //       console.log(error);
  //     }
  //   );

  // }

  closeSupport(data) {
    console.log(data);
    this.confirmationService.confirm('md', 'Are you sure?', 'Want to Close ' + data.agentName)
      .then((confirmed) => {
        if (confirmed) {
          this.commonSevice.putData(environment.closeSupport, data).subscribe(
            (res: ResponseData) => {
              console.log(res);
              this.notifyService.showSuccess('Agent successfully Close..', 'Thanks!');
              this.loadSupportInfo(this.status);
            },
            (error) => {
              console.log(error);
              this.notifyService.showWarning('Agent not Close..', 'Fail!');
            }
          );
        }
      })
      .catch(() => {
      });
  }

  viewPnr(data) {
    window.open('/reports/ticketdetails/' + data.uniqueTransID + '/Confirmed', '_blank');
    console.log(data);
  }

  pageChangeEvent(pageNo: number) {
    this.pageNo = pageNo;
    this.loadSupportInfo(this.status);
  }

  pageChangeEventH(pageNo: number) {
    this.pageNoH = pageNo;
    this.getHistoryList(this.supportId);
  }

  lockSupport(data) {
    let lockStatus = 'lock';
    if (data.isLocked) {
      lockStatus = 'unlock';
    }

    this.confirmationService.confirm('md', 'Are you sure?', 'Want to  ' + lockStatus)
      .then((confirmed) => {
        if (confirmed) {
          this.commonSevice.putData(environment.lockSupport, data).subscribe(
            (res: any) => {
              if (res.isSuccess) {
                this.loadSupportInfo(this.status);
                this.notifyService.showSuccess(res.message, 'Success!');
              } else {
                this.notifyService.showError(res.message, 'Fail!');
              }
            },
            () => {
              this.notifyService.showWarning('Something Went Wrong', 'Error!');
            }
          );
        }
      });
  }

  exportSearch(event) {
    if (event === undefined) {
      return false
    }
    console.log('Event value ', event);
    this.fileDownloadExcel(event);
  }

  fileDownloadExcel = (fileName) => {
    const agentId = this.supportForm.controls.agentId.value ?? 0;
    this.subjectId = this.supportForm.controls.subjectId.value ?? 0;
    const pnr = this.supportForm.controls.pnr.value;
    const fromDate = this.supportForm.controls.fromDate.value;
    const toDate = this.supportForm.controls.toDate.value;

    let url = environment.excelExportSupportList + '/' + fileName + '/' + agentId + '/' + this.status + '/' + this.subjectId+`?pageNumber=1`;
    if (pnr !== null && pnr !== undefined && pnr?.trim() !== '') {
      url += `&pnr=${pnr}`;
    }
    if (fromDate !== null ) {
      url += `&fromDate=${fromDate}`;
    }
    if (toDate !== null ) {
      url += `&toDate=${toDate}`;
    } 
    this.commonSevice.fileDownload(url).subscribe((event: any) => {
      if (event !== undefined && event.type === HttpEventType.UploadProgress) {
        console.log('download in progress');
      } else if (event !== undefined && event.type === HttpEventType.Response) {
        if (event.body.type === 'application/json') {
          this.notifyService.showWarning('We could not find any data to build Excel File', 'No Data Found!!');
        } else {
          this.downloadFile(event);
        }
      }
    });
  }
  
  private downloadFile = (data: HttpResponse<Blob>) => {
    const downloadedFile = new Blob([data.body], { type: data.body.type });
    const a = document.createElement('a');
    a.setAttribute('style', 'display:none;');
    document.body.appendChild(a);
    a.download = 'Support List ' + this.datePipe.transform(new Date(), 'yyyy-MM-dd hh:mm');

    a.href = URL.createObjectURL(downloadedFile);
    a.target = '_blank';
    a.click();
    document.body.removeChild(a);
  }

  openTicket(data) {
    console.log(data)
    if (data.uniqueTransID !== null && data.uniqueTransID !== undefined && data.uniqueTransID?.trim() !== '') {
      window.open('/reports/search-result/' + data.uniqueTransID, '_blank');
    } else if (data.pnr !== null && data.pnr !== undefined && data.pnr?.trim() !== '') {
      window.open('/reports/search-result/' + data.pnr, '_blank');
    }
  }
}