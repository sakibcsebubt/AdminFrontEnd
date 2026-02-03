import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { BankAccount } from 'src/app/shared/models/BankAccount';
import { CommonService } from 'src/app/shared/service/common.service';
import { NotificationService } from 'src/app/shared/service/notification.service';
import { environment } from 'src/environments/environment';

@Component({
  selector: 'app-bankaccount-entry',
  templateUrl: './bankaccount-entry.component.html',
  styleUrls: ['./bankaccount-entry.component.scss']
})
export class BankaccountEntryComponent implements OnInit {

  public mainForm: FormGroup;
  public isEdit: boolean = false;
  bankaccount: BankAccount = new BankAccount();
  public zoneList=[];
  constructor(private formBuilder: FormBuilder, private router: Router, private route: ActivatedRoute, private commonSevice: CommonService, private notifyService: NotificationService) {
    this.createAccountForm();
  }
// Validators.pattern("^[0-9]*$")
  createAccountForm() {
    this.mainForm = this.formBuilder.group({
      id: [0],
      holderName: ['',[Validators.required]],
      accountNumber: ['', [Validators.required]],
      routingNumber: ['',[Validators.required,Validators.email]],
      bankName: [null,[Validators.required]],
      branchName: ['',[Validators.required]],
      branchCode: ['',[Validators.required]],
      cityId: [null],
      address: ['',[Validators.required]],
      swiftCode: [''],
      isActive: [true,[Validators.required]],
    })
  }

  ngOnInit() {
    //this.userId=this.route.snapshot.paramMap.get('id')??"";
    if (localStorage.getItem("rowData") != "") {
      this.bankaccount = JSON.parse(localStorage.getItem("rowData"));
      this.isEdit = true;
      console.log(this.bankaccount)
      this.mainForm.patchValue({
        id: this.bankaccount.id ?? 0,
        holderName: this.bankaccount.holderName ?? "",
        accountNumber: this.bankaccount.accountNumber ?? "",
        routingNumber: this.bankaccount.routingNumber ?? "",
        bankName: this.bankaccount.bankName,
        branchName: this.bankaccount.branchName,
        branchCode: this.bankaccount.branchCode,
        cityId: this.bankaccount.cityId,
        address: this.bankaccount.address,
        swiftCode: this.bankaccount.swiftCode,
        isActive: this.bankaccount.isActive
      });
    }




  }

  onSubmit() {

    let accountObj = {
      "id": this.mainForm.controls.id.value,
      "holderName": this.mainForm.controls.holderName.value,
      "accountNumber": this.mainForm.controls.accountNumber.value,
      "routingNumber": this.mainForm.controls.routingNumber.value,
      "bankName": this.mainForm.controls.bankName.value,
      "branchName": this.mainForm.controls.branchName.value,
      "branchCode": this.mainForm.controls.branchCode.value,
      "cityId": this.mainForm.controls.cityId.value,
      "address": this.mainForm.controls.address.value,
      "swiftCode": this.mainForm.controls.swiftCode.value,
      "isActive": this.mainForm.controls.isActive.value,
    };
    if (this.mainForm.controls.id.value === 0) {
      this.commonSevice.postData(environment.bankaccountList, accountObj).subscribe(
        (res: any) => {
          if(res>0){
            this.notifyService.showSuccess("Bank Account successfully created..", "Thanks!");
            this.router.navigate(['/apis/bankaccount-list']);
            this.mainForm.reset();
            this.mainForm.controls.isActive.setValue(true);
          }
         else{
          this.notifyService.showWarning("Bank Account not created..", "Fail!");
         }
        },
        (error) => {
          this.notifyService.showWarning("Bank Account not created..", "Fail!");
          console.log(error)
        }
      );
    }
    else {
      this.commonSevice.putData(environment.bankaccountList, accountObj).subscribe(
        (res: any) => {
          if(res>0){
          this.notifyService.showSuccess("Bank Account successfully updated..", "Thanks!");
          this.router.navigate(['/apis/bankaccount-list']);
          this.mainForm.reset();
          this.mainForm.controls.isActive.setValue(true);
          }
          else{
            this.notifyService.showWarning("Bank Account not updated..", "Fail!");
          }
        },
        (error) => {
          this.notifyService.showWarning("Bank Account not updated..", "Fail!");
          console.log(error)
        }
      );
    }
  }

  backToList() {
    this.router.navigate(['/apis/bankaccount-list']);
  }


}
