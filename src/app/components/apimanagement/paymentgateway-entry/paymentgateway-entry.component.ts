import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { PaymentGateway } from 'src/app/shared/models/PaymentGateway';
import { CommonService } from 'src/app/shared/service/common.service';
import { NotificationService } from 'src/app/shared/service/notification.service';
import { environment } from 'src/environments/environment';

@Component({
  selector: 'app-paymentgateway-entry',
  templateUrl: './paymentgateway-entry.component.html',
  styleUrls: ['./paymentgateway-entry.component.scss']
})
export class PaymentgatewayEntryComponent implements OnInit {

  public paymentgatewayForm: FormGroup;
  public isEdit: boolean = false;
  paymentgateway: PaymentGateway = new PaymentGateway();
  public typeList = [];
  constructor(private formBuilder: FormBuilder, private router: Router, private route: ActivatedRoute, private commonSevice: CommonService, private notifyService: NotificationService) {
    this.createAccountForm();
  }

  createAccountForm() {
    this.paymentgatewayForm = this.formBuilder.group({
      id: [0],
      name: ['', Validators.required],
      type: [null, Validators.required],
      pgwUser: [null, Validators.required],
      charge: [0, Validators.required]
    })
  }

  ngOnInit() {

    this.typeList = [{ id: 1, name: "Mobile Banking" }, { id: 2, name: "Bank Card" }]
    //this.userId=this.route.snapshot.paramMap.get('id')??"";
    if (localStorage.getItem("rowData") != "") {
      this.paymentgateway = JSON.parse(localStorage.getItem("rowData"));
      console.log(this.paymentgateway)
      this.isEdit = true;
      this.paymentgatewayForm.patchValue({
        id: this.paymentgateway.id ?? 0,
        name: this.paymentgateway.name ?? "",
        type: this.paymentgateway.type,
        charge: this.paymentgateway.charge,
        pgwUser: this.paymentgateway.pgwUser
      });
    }




  }

  onSubmit() {

    let paymentgatewayObj = {
      "id": this.paymentgatewayForm.controls.id.value,
      "name": this.paymentgatewayForm.controls.name.value,
      "type": this.paymentgatewayForm.controls.type.value,
      "charge": this.paymentgatewayForm.controls.charge.value,
      "pgwUser": this.paymentgatewayForm.controls.pgwUser.value,
    };
    if (this.paymentgatewayForm.controls.id.value === 0) {
      this.commonSevice.postData(environment.paymentgatewayList, paymentgatewayObj).subscribe(
        (res: any) => {
          if (res > 0) {
            this.notifyService.showSuccess("Payment Gateway successfully created..", "Thanks!");
            this.paymentgatewayForm.reset();
          }
          else {
            this.notifyService.showWarning("Payment Gateway not created..", "Fail!");
          }
        },
        (error) => {
          this.notifyService.showWarning(error.error.Message?.length > 0 ? error.error.Message : "Payment Gateway not created..", "Fail!");
          console.log(error)
        }
      );
    }
    else {
      this.commonSevice.putData(environment.paymentgatewayList, paymentgatewayObj).subscribe(
        (res: any) => {
          if (res > 0) {
            this.notifyService.showSuccess("Payment Gateway successfully updated..", "Thanks!");
            this.router.navigate(['/apis/paymentgateway-list']);
            this.paymentgatewayForm.reset();
          }
          else {
            this.notifyService.showWarning("Payment Gateway not updated..", "Fail!");
          }
        },
        (error) => {
          this.notifyService.showWarning(error.error.Message?.length > 0 ? error.error.Message : "Payment Gateway not updated..", "Fail!");
          console.log(error)
        }
      );
    }
  }

  backToList() {
    this.router.navigate(['/apis/paymentgateway-list']);
  }
  public paymentGatewayUsers = [
    { id: 'B2B', name: "B2B" },
    { id: 'B2C', name: "B2C" },
    { id: 'API', name: "API" },
    { id: 'APP', name: "APP" },
  ]

  getType(id) {
    return this.typeList.find(x => x.id === id).name
  }

  getGatewayUser(id) {
    return this.paymentGatewayUsers.find(x => x.id === id).name
  }

}

