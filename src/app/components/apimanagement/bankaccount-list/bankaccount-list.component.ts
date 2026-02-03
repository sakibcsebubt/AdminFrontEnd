import { HttpClient } from '@angular/common/http';
import { Component, HostListener, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { ModalDismissReasons, NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { ToastrService } from 'ngx-toastr';
import { CommonService } from 'src/app/shared/service/common.service';
import { ConfirmationService } from 'src/app/shared/service/confirmation.service';
import { NotificationService } from 'src/app/shared/service/notification.service';
import { environment } from 'src/environments/environment';
import { ClientSettings } from 'src/settings/clientSettings';

@Component({
  selector: 'app-bankaccount-list',
  templateUrl: './bankaccount-list.component.html',
  styleUrls: ['./bankaccount-list.component.scss']
})
export class BankaccountListComponent implements OnInit {
  client: ClientSettings  = new ClientSettings();
  clientInfo :any;

  public bankaccount_list = []
  pageNo: number = 1;
  pageSize = 30;
  totalRecords : number;
  pageNoLog: number = 1;
  bankId: any;
  Log_History = [];
  totalRecorLog: number;
  pageSizeLog = 30;
  closeResult: string;
  public actionPermission_list =[];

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
  
  constructor(private modalService: NgbModal,
              private confirmationService:ConfirmationService,
              private http:HttpClient,
              public _commonService: CommonService,
              private router:Router,
              private toastr: ToastrService,
              private notifyService : NotificationService) {
  }

  ngOnInit() {
    this._commonService.GetRoleWiseActionsPermission(this.router.url).subscribe(
      (res: any) => {
        this.actionPermission_list = res; 
      },
      (error) => {
        console.log(error);
        this.actionPermission_list = [];
      }
    );
    this.clientInfo = this.client.getClientInfo();
    this.bankaccountList(this.pageNo, this.pageSize);
  }
  bankaccountList(pageNo, pageSize) {
    this._commonService.getData(environment.bankaccountList+`?pageNumber=${pageNo}&pageSize=${pageSize}`).subscribe(
      (res: any) => {

        this.bankaccount_list=res.data;
        console.log(this.bankaccount_list)
      },
      (error) => {
        console.log(error)
      }
    );
  }
  createEvent()
  {
      localStorage.setItem("rowData", "");
      this.router.navigate(['/apis/bankaccount-entry/Add']);

  }
  customEvent(event,data) {
    switch ( event) {
      case 'editEvent':
        {
          console.log(event)
          localStorage.setItem("rowData", JSON.stringify(data));
          this.router.navigate(['/apis/bankaccount-entry/Edit']);
        }

        break;
      case 'deleteEvent':
        this.deleteConfirm(data);
        break;
        case 'statusEvent':
          this.bankStatusChange(data);
          break;
    }
  }
  bankStatusChange(data)
  {
    var isActive = data.isActive == true ? 'Inactive':'Activated';
      this.confirmationService.confirm('md','Are you sure?', 'Want to '+isActive+' Bank Account '+data.bankName)
      .then((confirmed) => {
        if(confirmed){
          this._commonService.putData(environment.BankAccountStatusChang+"/"+data.id, null).subscribe(
            (res: any) => {
              console.log(res)
              this.notifyService.showSuccess("Bank Account successfully "+isActive+"..","Thanks!");
              this.bankaccountList(this.pageNo, this.pageSize);
            },
            (error) => {
              console.log(error);
              this.notifyService.showWarning("Bank Account not "+isActive+"..","Fail!");
            }
          );
        }
      })
      .catch(() =>
      {});    
  }
  deleteConfirm(data) {
    this.confirmationService.confirm('md','Are you sure?', 'Want to delete Acc no :'+ data.accountNumber)
    .then((confirmed) => {
      if(confirmed){
        this._commonService.putData(environment.deleteBankAccount+"/"+ data.id,null).subscribe(
          (res: any) => {
            console.log(res)
            this.notifyService.showSuccess("Bank Account successfully deleted..","Thanks!");
            this.bankaccountList(this.pageNo, this.pageSize);
          },
          (error) => {
            console.log(error);
            this.notifyService.showWarning("Bank Account not deleted..","Fail!");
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
    this.bankaccountList(this.pageNo, this.pageSize);
  }


  pageChangeEventLogHistory(pageNo: number){
    this.pageNoLog = pageNo;
    this.getPgwStatusLogHistory(this.bankId);
  }
  openBankAccStatusLogHistory(content, data) {
    this.bankId = data.id;
    this.getPgwStatusLogHistory(data.id);
    this.modalService.open(content, { size: 'xl', ariaLabelledBy: 'modal-basic-title' }).result.then((result) => {
      this.closeResult = `Closed with: ${result}`;
    }, (reason) => {
      this.closeResult = `Dismissed ${this.getDismissReason(reason)}`;
    });

  }
  private getDismissReason(reason: any): string {
    if (reason === ModalDismissReasons.ESC) {
      return 'by pressing ESC';
    } else if (reason === ModalDismissReasons.BACKDROP_CLICK) {
      return 'by clicking on a backdrop';
    } else {
      return `with: ${reason}`;
    }
  }
  getPgwStatusLogHistory(bankId){
    this._commonService.getData(environment.bankAccountStatusLogHistory +'/'+bankId+'/'+this.pageNoLog+'/'+this.pageSizeLog).subscribe(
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
}
