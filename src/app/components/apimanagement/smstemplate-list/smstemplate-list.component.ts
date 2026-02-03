import {HttpClient} from '@angular/common/http';
import {Component, HostListener, OnInit} from '@angular/core';
import {Router} from '@angular/router';
import { ModalDismissReasons, NgbModal } from '@ng-bootstrap/ng-bootstrap';
import {ToastrService} from 'ngx-toastr';
import {CommonService} from 'src/app/shared/service/common.service';
import {ConfirmationService} from 'src/app/shared/service/confirmation.service';
import {NotificationService} from 'src/app/shared/service/notification.service';
import {environment} from 'src/environments/environment';
import { ClientSettings } from 'src/settings/clientSettings';

@Component({
  selector: 'app-smstemplate-list',
  templateUrl: './smstemplate-list.component.html',
  styleUrls: ['./smstemplate-list.component.scss']
})
export class SmstemplateListComponent implements OnInit {
  client: ClientSettings  = new ClientSettings();
  clientInfo :any;
  public smsTemplateList = [];
  pageNo = 1;
  pageSize = 30;
  totalRecords: number;
  public actionPermission_list =[];
  public closeResult: string;
  pageNoLog: number = 1;
  Log_History = [];
  totalRecorLog:number;
  pageSizeLog = 30;
  templeteId: any;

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

  constructor(private confirmationService: ConfirmationService,
              private modalService: NgbModal,
              private http: HttpClient,
              public _commonService: CommonService,
              private router: Router,
              private toastr: ToastrService,
              private notifyService: NotificationService) {
  }

  ngOnInit() {
    this.clientInfo = this.client.getClientInfo();
    this.getMenuPermissionList();
    this.smstemplateList(this.pageNo, this.pageSize);
  }

  smstemplateList(pageNo, pageSize) {
    this._commonService.getData(environment.smsTemplateList + `?pageNumber=${pageNo}&pageSize=${pageSize}`).subscribe(
      (res: any) => {

        this.smsTemplateList = res.data;
        this.totalRecords = res.totalRecords;
        console.log(this.smsTemplateList);
      },
      (error) => {
        console.log(error);
      }
    );
  }

  createEvent() {
    localStorage.setItem('rowData', '');
    this.router.navigate(['/apis/smstemplate-entry/Add']);

  }

  customEvent(event, data) {
    switch (event) {
      case 'editEvent': {
        localStorage.setItem('rowData', JSON.stringify(data));
        this.router.navigate(['/apis/smstemplate-entry/Edit']);
      }
        break;
      case 'viewEvent': {
        localStorage.setItem('rowData', JSON.stringify(data));
        this.router.navigate(['/apis/smstemplate-view']);
      }
        break;
      case 'deleteEvent':
        this.deleteConfirm(data);
        break;
    }
  }

  deleteConfirm(data) {
    this.confirmationService.confirm('md', 'Are you sure?', 'Want to delete ' + data.name)
      .then((confirmed) => {
        if (confirmed) {
          this._commonService.putData(environment.deleteSmstemplate + '/' + data.id, null).subscribe(
            (res: any) => {
              console.log(res);
              this.notifyService.showSuccess('SMS Template successfully deleted..', 'Thanks!');
              this.smstemplateList(this.pageNo, this.pageSize);
            },
            (error) => {
              console.log(error);
              this.notifyService.showWarning('SMS Template not deleted..', 'Fail!');
            }
          );
        }
      })
      .catch((err) => {
        console.log(err);
      });
  }

  pageChangeEvent(pageNo: number) {
    this.pageNo = pageNo;
    this.smstemplateList(this.pageNo, this.pageSize);
  }


  pageChangeEventLogHistory(pageNo: number){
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
  getTemplatetatusLogHistory(templeteId){
    let templeteType = 'SMS'
    this._commonService.getData(environment.templeteStatusLogHistory +'/'+templeteId+'/'+templeteType+'/'+this.pageNoLog+'/'+this.pageSizeLog).subscribe(
      (res: any) => {
        this.Log_History= res.data;
        this.totalRecorLog = res.totalRecords;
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
