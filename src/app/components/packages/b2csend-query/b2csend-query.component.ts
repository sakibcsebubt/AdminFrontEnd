import { HttpClient } from '@angular/common/http';
import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { ModalDismissReasons, NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { ToastrService } from 'ngx-toastr';
import { environment } from 'src/environments/environment';
import { CommonService } from 'src/app/shared/service/common.service';
import { ConfirmationService } from 'src/app/shared/service/confirmation.service';
import { NotificationService } from 'src/app/shared/service/notification.service';

@Component({
  selector: 'app-b2csend-query',
  templateUrl: './b2csend-query.component.html',
  styleUrls: ['./b2csend-query.component.scss']
})
export class B2csendQueryComponent implements OnInit {

  public SendQueryForm: FormGroup;
  public closeResult: string;
  public sendQuery_list = []
  pageNo: number = 1;
  pageSize = 30;
  totalRecords : number;
  sendQueryObj: any;
  
  constructor(private confirmationService:ConfirmationService,private http: HttpClient, private _commonService: CommonService, private formBuilder: FormBuilder, private router: Router, private toastr: ToastrService, private notifyService: NotificationService,private modalService: NgbModal) {
    this.createPackageQueryForm()
   }

  ngOnInit(): void {
    this.gelAllsendQueryList();
  }
  createPackageQueryForm() {
    this.SendQueryForm = this.formBuilder.group({
      mailTo:['',Validators.required],
      subject:['',Validators.required],
      mailBody:[''],
    })
  }
  gelAllsendQueryList() {
    this._commonService.getData(environment.sendQueryList +`?pageNumber=${this.pageNo}&pageSize=${this.pageSize}`).subscribe(
    (res: any) => {

      this.sendQuery_list = res.data;
      this.totalRecords = res.totalRecords;
      console.log(this.sendQuery_list)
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
          this.gelAllsendQueryList();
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
  this.pageSize = 10
  this.gelAllsendQueryList();
}
openPackageQuery(content, data) {
  this.sendQueryObj = data;
  console.log('test data',this.sendQueryObj)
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
    toEmail: this.SendQueryForm.controls.mailTo.value,
    Subject: this.SendQueryForm.controls.subject.value,
    body: this.SendQueryForm.controls.mailBody.value,
  }
  this._commonService.postData(environment.packageQueryList+"/send-mail", mailInfo).subscribe(
    (res: any) => {
      if (res.isSuccess) {
        this.notifyService.showSuccess(res.message, "Thanks!");
        this.SendQueryForm.reset();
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
