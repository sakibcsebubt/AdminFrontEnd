import { Component, HostListener, OnInit } from '@angular/core';
import { FormBuilder, FormGroup } from '@angular/forms';
import { Router } from '@angular/router';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { CommonService } from 'src/app/shared/service/common.service';
import { ConfirmationService } from 'src/app/shared/service/confirmation.service';
import { NotificationService } from 'src/app/shared/service/notification.service';
import { environment } from 'src/environments/environment';
import { ClientSettings } from 'src/settings/clientSettings';

@Component({
  selector: 'app-airportblock-list',
  templateUrl: './airportblock-list.component.html',
  styleUrls: ['./airportblock-list.component.scss']
})
export class AirportblockListComponent implements OnInit {
  client: ClientSettings  = new ClientSettings();
  clientInfo :any;
  public actionPermission_list =[];
  public airportBlockSearchForm: FormGroup;
  public airportblock_list = []
  pageNo: number = 1;
  pageSize = 30;
  totalRecords : number;
  pageNoLog: number = 1;
  airportBlockId: any;
  closeResult: string;
  Log_History =[];
  totalRecorLog: number;
  pageSizeLog = 30;

  constructor(  private modalService: NgbModal,
                private formBuilder: FormBuilder,
                private confirmationService:ConfirmationService,
                public _commonService: CommonService,
                private router:Router,
                private notifyService : NotificationService) {
  }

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
          : `calc(100vh - ${style.marginTop} - 220px`;
      }
    }, 0.5);
  }

  ngOnInit() {
    this.clientInfo = this.client.getClientInfo();
    this.getMenuPermissionList();
    this.createAccountForm();
    this.airportblockList();
  }
  createAccountForm() {
    this.airportBlockSearchForm = this.formBuilder.group({
      airportName: [''],
    })
  }
  airportblockList() {
    let srcVal = this.airportBlockSearchForm.controls.airportName.value ?? "";
    this._commonService.getData(environment.airportblockList+`?pageNumber=${this.pageNo}&pageSize=${this.pageSize}&searchVal=${srcVal}`).subscribe(
      (res: any) => {

        this.airportblock_list=res.data;
        this.totalRecords = res.totalRecords;
        console.log(this.airportblock_list)
      },
      (error) => {
        console.log(error)
      }
    );
  }
  createEvent()
  {
      localStorage.setItem("rowData", "");
      this.router.navigate(['/apis/airportblock-entry/Add']);

  }
  customEvent(event, data) {
    switch ( event) {
      case 'editEvent':
        {
          localStorage.setItem("rowData", JSON.stringify(data));
          this.router.navigate(['/apis/airportblock-entry/Edit']);
        }

        break;
      case 'deleteEvent':
        this.deleteConfirm(data);
        break;
    }
  }
  deleteConfirm(data) {
    this.confirmationService.confirm('md','Are you sure?', 'Want to delete '+ data.name)
    .then((confirmed) => {
      if(confirmed){
        this._commonService.putData(environment.deleteAirportblock+"/"+data.id,null).subscribe(
          (res: any) => {
            console.log(res)
            this.notifyService.showSuccess("Airport Block successfully deleted..","Thanks!");
            this.airportblockList();
          },
          (error) => {
            console.log(error);
            this.notifyService.showWarning("Airport Block not deleted..","Fail!");
          }
        );
      }
    })
    .catch((err) =>
    {
      console.log(err)
    });
  }
  pageChangeEvent(pageNo: number) {
    this.pageNo = pageNo;
    this.airportblockList();
  }

  onClickClear(){
    this.airportBlockSearchForm.reset();
    //this.airportblockList();
  }

  pageChangeEventLogHistory(pageNo: number){
    this.pageNoLog = pageNo;
    this.getAirportBlockStatusLogHistory(this.airportBlockId);
  }
  openAirportBlockStatusLogHistory(content, data) {
    this.airportBlockId = data.id;
    this.getAirportBlockStatusLogHistory(data.id);
    this.modalService.open(content, { size: 'xl', ariaLabelledBy: 'modal-basic-title' }).result.then((result) => {
    }, () => {});

  }

  //`?airlineBlockId=${}&pageSize=${this.pageSize}&pageNo=${pageNoLog}`)
  getAirportBlockStatusLogHistory(airlineBlockId){
    this._commonService.getData(environment.airportBlocKHistory + `?Id=${airlineBlockId}&pageSize=${this.pageSize}&pageNo=${this.pageNoLog}`).subscribe(
      (res: any) => {
        this.Log_History= res.data.data;
        this.totalRecorLog = res.data.totalRecords;
        console.log(this.Log_History)
      },
      (error) => {
        console.log(error)
      }
    );
  }

  getMenuPermissionList()
  {
    this._commonService.GetRoleWiseActionsPermission(this.router.url).subscribe(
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
