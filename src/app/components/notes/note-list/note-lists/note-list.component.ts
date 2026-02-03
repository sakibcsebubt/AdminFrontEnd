import { Component, HostListener, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { CommonService } from 'src/app/shared/service/common.service';
import { NotificationService } from 'src/app/shared/service/notification.service';
import { environment } from 'src/environments/environment';
import { ConfirmationService } from 'src/app/shared/service/confirmation.service';
import { ClientSettings } from 'src/settings/clientSettings';
import { ModalDismissReasons, NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';

@Component({
  selector: 'app-note-list',
  templateUrl: './note-list.component.html',
  styleUrls: ['./note-list.component.scss']
})
export class NoteListComponent implements OnInit {
  client: ClientSettings = new ClientSettings();
  clientInfo: any;
  public pageSize = 30;
  public note_list = []
  public templeteId: any;
  public Log_History = [];
  public pageSizeLog = 30;
  public pageNo: number = 1;
  public closeResult: string;
  public totalRecords: number;
  public totalRecorLog: number;
  public pageNoLog: number = 1;
  public pageNoChanged = false;
  public searchForm: FormGroup;
  public searchValueChanged = false;
  public actionPermission_list = [];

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
          : `calc(100vh - ${style.marginTop} - 180px`;
      }
    }, 0.5);
  }

  constructor(
    private router: Router,
    private modalService: NgbModal,
    private formBuilder: FormBuilder,
    public commonService: CommonService,
    private notifyService: NotificationService,
    private confirmationService: ConfirmationService
  ) {
    this.createForm();
    this.clientInfo = this.client.getClientInfo();
  }

  ngOnInit() {
    this.getMenuPermissionList();
    this.noteList(this.pageNo, this.pageSize);
    this.searchForm.valueChanges.subscribe(() => {
      this.searchValueChanged = true;
    });
  }

  createForm() {
    this.searchForm = this.formBuilder.group({
      apiId: [null, Validators.required],
      airlineIds: [''],
      originCountryIds: [''],
      destinationCountryIds: [''],
      originAirportCodes: [''],
      destinationAirportCodes: [''],
      rbDs: [''],
      sequentialAirports: [''],
      airlineNames: [''],
      isActive: [true],
      pageSize: [30],
      pageNo: [1],
      agentId: [null]
    })
  }

  noteList(pageNo, pageSize) {
    let originAirportAll = true;
    let originAirportCode = this.searchForm.controls.originAirportCodes.value;
    if (originAirportCode !== undefined && originAirportCode !== null && originAirportCode !== "") {
      originAirportCode?.map((item, index) => {
        if (item != "All Airports") {
          originAirportAll = false;
        }
      });
    }
    let destinationAirportAll = true;
    let destinationAirportCode = this.searchForm.controls.destinationAirportCodes.value;
    if (destinationAirportCode !== undefined && destinationAirportCode !== null && destinationAirportCode !== "") {
      destinationAirportCode?.map((item, index) => {
        if (item != "All Airports") {
          destinationAirportAll = false;
        }
      });
    }
    let noteSearchObj = {
      "apiId": this.searchForm.controls.apiId.value,
      "airlineIds": this.searchForm.controls.airlineIds.value?.toString(),
      "originCountryIds": this.searchForm.controls.originCountryIds.value?.toString(),
      "destinationCountryIds": this.searchForm.controls.destinationCountryIds.value?.toString(),
      "originAirportCodes": originAirportAll == true ? "ALL Airports" : this.searchForm.controls.originAirportCodes.value.toString(),
      "destinationAirportCodes": destinationAirportAll == true ? "ALL Airports" : this.searchForm.controls.destinationAirportCodes.value.toString(),
      "airlineNames": this.searchForm.controls.airlineNames.value?.toString(),
      "isActive": this.searchForm.controls.isActive.value,
      "rbDs": this.searchForm.controls.rbDs.value?.toString(),
      "sequentialAirports": this.searchForm.controls.sequentialAirports.value?.toString(),
      agentId: this.searchForm.controls.agentId.value
    };

    const pageNoToSend = this.searchValueChanged && !this.pageNoChanged ? 1 : this.searchForm.get('pageNo').value ?? 1;
    const pageSizeToSend = this.searchValueChanged ? this.searchForm.get('pageSize').value ?? 30 : this.pageSize;
    this.searchForm.patchValue({
      pageNo: pageNoToSend
    });

    this.commonService.postData(environment.noteList + `?pageNumber=${pageNo}&pageSize=${pageSize}`, noteSearchObj).subscribe(
      (res: any) => {
        this.note_list = res.data;
        this.note_list.forEach((item) => {
          const od = /,/gi;
          item.originAirportCodesToShow = item.originAirportCodes?.replace(od, ' | ');
          item.destinationAirportCodesToShow = item.destinationAirportCodes?.replace(od, ' | ');
          item.originCountryCodesToShow = item.originCountryCodes?.replace(od, ' | ');
          item.destinationCountryCodesToShow = item.destinationCountryCodes?.replace(od, ' | ');
        });
        this.totalRecords = res.totalRecords;
        console.log(this.note_list)
      },
      (error) => {
        console.log(error)
      }
    );
  }

  createEvent() {
    localStorage.setItem("rowData", "");
    this.router.navigate(['/notes/note-entry/Add']);
  }

  customEvent(event, data) {
    switch (event) {
      case 'editEvent':
        {
          localStorage.setItem("rowData", JSON.stringify(data));
          this.router.navigate(['/notes/note-entry/Edit']);
        }

        break;
      case 'viewEvent':
        {
          localStorage.setItem("rowData", JSON.stringify(data));
          this.router.navigate(['/notes/note-view']);
        }

        break;
      case 'deleteEvent':
        this.deleteConfirm(data);
        break;
    }
  }

  deleteConfirm(data) {
    this.confirmationService.confirm('md', 'Are you sure?', 'Want to delete this note')
      .then((confirmed) => {
        if (confirmed) {
          this.commonService.putData(environment.deleteNote + "/" + data.id, null).subscribe(
            (res: any) => {
              console.log(res)
              this.notifyService.showSuccess("Note successfully deleted..", "Thanks!");
              this.noteList(this.pageNo, this.pageSize);
            },
            (error) => {
              console.log(error);
              this.notifyService.showWarning("Note not deleted..", "Fail!");
            }
          );
        }
      })
      .catch((err) => {
        console.log(err)
      });
  }

  pageChangeEvent(pageNo: number) {
    this.pageNo = pageNo;
    this.pageSize = 10
    this.noteList(this.pageNo, this.pageSize);
  }

  pageChangeEventLogHistory(pageNo: number) {
    this.pageNoLog = pageNo;
    this.getTemplatetatusLogHistory(this.templeteId);
  }

  openTempleteStatusLogHistory(content, data) {
    this.templeteId = data.id;
    this.getTemplatetatusLogHistory(data.id);
    this.modalService.open(content, { size: 'xl', ariaLabelledBy: 'modal-basic-title' }).result.then((result) => {
      this.closeResult = `Closed with: ${result}`;
    }, (reason) => {
      this.closeResult = `Dismissed ${this.getDismissReason(reason)}`;
    });
  }

  private getDismissReason(reason) {
    if (reason === ModalDismissReasons.ESC) {
      return 'by pressing ESC';
    } else if (reason === ModalDismissReasons.BACKDROP_CLICK) {
      return 'by clicking on a backdrop';
    } else {
      return `with: ${reason}`;
    }
  }

  getTemplatetatusLogHistory(templeteId) {
    let templeteType = 'Note'
    this.commonService.getData(environment.templeteStatusLogHistory + '/' + templeteId + '/' + templeteType + '/' + this.pageNoLog + '/' + this.pageSizeLog).subscribe(
      (res: any) => {
        this.Log_History = res.data;
        this.totalRecorLog = res.totalRecords;
        console.log(this.Log_History)
      },
      (error) => {
        console.log(error)
      }
    );
  }

  getMenuPermissionList() {
    this.commonService.GetRoleWiseActionsPermission(this.router.url).subscribe(
      (res: any) => {
        this.actionPermission_list = res;
      },
      (error) => {
        console.log(error);
        this.actionPermission_list = [];
      }
    );
  }
}
