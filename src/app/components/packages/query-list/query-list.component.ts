import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { ToastrService } from 'ngx-toastr';
import { CommonService } from 'src/app/shared/service/common.service';
import { NotificationService } from 'src/app/shared/service/notification.service';
import { environment } from 'src/environments/environment';

import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ModalDismissReasons, NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { ConfirmationService } from 'src/app/shared/service/confirmation.service';
import { ClientSettings } from 'src/settings/clientSettings';

@Component({
  selector: 'app-query-list',
  templateUrl: './query-list.component.html',
  styleUrls: ['./query-list.component.scss']
})
export class QueryListComponent implements OnInit {
  client: ClientSettings  = new ClientSettings();
  clientInfo :any;

  public packageQueryForm: FormGroup;
  public closeResult: string;
  public packageQuery_list = []
  pageNo: number = 1;
  pageSize = 30;
  totalRecords : number;
  // formBuilder: any;


  constructor(private confirmationService:ConfirmationService,private http: HttpClient, private _commonService: CommonService, private formBuilder: FormBuilder, private router: Router, private toastr: ToastrService, private notifyService: NotificationService,private modalService: NgbModal) {
    this.createPackageQueryForm();
    this.clientInfo = this.client.getClientInfo();
   }

  ngOnInit(): void {
    this.packageQueryList();
  }

  createPackageQueryForm() {
    this.packageQueryForm = this.formBuilder.group({
      mailTo:['',Validators.required],
      subject:['',Validators.required],
      mailBody:[''],
    })
  }

  packageQueryList() {
    this._commonService.getData(environment.packageQueryList +`?pageNumber=${this.pageNo}&pageSize=${this.pageSize}`).subscribe(
    (res: any) => {

      this.packageQuery_list = res.data;
      this.totalRecords = res.totalRecords;
      console.log(this.packageQuery_list)
    },
    (error) => {
      console.log(error)
    }
  );
}
customEvent(flag,data) {
  switch (flag) {
    case 'editEvent':
      {
        //this.router.navigate(['/apis/apicomissionmatrix-update/' + event.id]);
      }

      break;
    case 'deleteEvent':
      this.deleteConfirm(data)
      break;
  }
}
deleteConfirm(data) {
  this.confirmationService.confirm('md','Are you sure?', 'Want to delete '+ data.name)
  .then((confirmed) => {
    if(confirmed){
      this._commonService.putData(environment.packageQueryList + "/Delete/" + data.id, null).subscribe(
        (res: any) => {
          console.log(res)
          this.notifyService.showSuccess("Package query successfully deleted..", "Thanks!");
          this.packageQueryList();
        },
        (error) => {
          console.log(error);
          this.notifyService.showWarning("Package query not deleted..", "Fail!");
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
  this.packageQueryList();
}
openPackageQuery(content, data) {
      this.packageQueryForm.controls.mailTo.setValue(data.email);

  this.modalService.open(content, { size: 'xl', ariaLabelledBy: 'modal-basic-title' }).result.then((result) => {

    this.closeResult = `Closed with: ${result}`;
  }, (reason) => {
    this.closeResult = `Dismissed ${this.getDismissReason(reason)}`;
  });
  // const viewModal = this.modalService.open(ProductComponent, {size: 'lg'});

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
onClickMailSend(){
  let mailInfo = {
    toEmail: this.packageQueryForm.controls.mailTo.value,
    Subject: this.packageQueryForm.controls.subject.value,
    body: this.packageQueryForm.controls.mailBody.value,
  }
  this._commonService.postData(environment.packageQueryList+"/send-mail", mailInfo).subscribe(
    (res: any) => {
      if (res.isSuccess) {
        this.notifyService.showSuccess(res.message, "Thanks!");
        this.packageQueryForm.reset();
        this.modalService.dismissAll();
      }
      else {
        this.notifyService.showWarning(res.message, "Fail!");
      }
    },
    (error) => {
      //this.notifyService.showWarning("API Comission Matrix not created..", "Fail!");
      console.log(error)
    }
  );
}

}
