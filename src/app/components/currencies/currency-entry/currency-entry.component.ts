import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { Currency } from 'src/app/shared/models/Currency';
import { CommonService } from 'src/app/shared/service/common.service';
import { NotificationService } from 'src/app/shared/service/notification.service';
import { environment } from 'src/environments/environment';

@Component({
  selector: 'app-currency-entry',
  templateUrl: './currency-entry.component.html',
  styleUrls: ['./currency-entry.component.scss']
})
export class CurrencyEntryComponent implements OnInit {

  public mainForm: FormGroup;
  public isEdit: boolean = false;
  currency: Currency = new Currency();
  constructor(private formBuilder: FormBuilder, private router: Router, private route: ActivatedRoute, private commonSevice: CommonService, private notifyService: NotificationService) {
    this.createMainForm();
  }

  createMainForm() {
    this.mainForm = this.formBuilder.group({
      id: [0],
      name: ['', [Validators.required]],
      code: ['', [Validators.required]],
      symbol: ['', [Validators.required]],
    })
  }

  ngOnInit() {
    //this.userId=this.route.snapshot.paramMap.get('id')??"";
    if (localStorage.getItem("rowData") != "") {
      this.currency = JSON.parse(localStorage.getItem("rowData"));
      this.isEdit = true;
    }


    this.mainForm.patchValue({
      id: this.currency.id ?? 0,
      name: this.currency.name ?? "",
      code: this.currency.code ?? "",
      symbol: this.currency.symbol ?? ""
    });

  }

  onSubmit() {
    let currencyObj = {
      id: this.mainForm.controls.id.value,
      name: this.mainForm.controls.name.value,
      code: this.mainForm.controls.code.value,
      symbol: this.mainForm.controls.symbol.value
    };
    if ((this.mainForm.controls.id.value??0) === 0) {
      this.commonSevice.postData(environment.currencyList, currencyObj).subscribe(
        (res: any) => {
          console.log(res)
          this.notifyService.showSuccess("Currency successfully created..", "Thanks!");
          this.mainForm.reset();
        },
        (error) => {
          this.notifyService.showWarning("Currency not created..", "Fail!");
          console.log(error)
        }
      );
    }
    else {
      this.commonSevice.putData(environment.currencyList, currencyObj).subscribe(
        (res: any) => {
          if(res.isSuccess==true){
          console.log(res)
          this.notifyService.showSuccess("Currency successfully updated..", "Thanks!");
          this.router.navigate(['/currencies/currency-list']);
          this.mainForm.reset();}
          else{
            this.notifyService.showWarning(res.message, "Fail!");
          }
        },
        (error) => {
          this.notifyService.showWarning("Currency not updated..", "Fail!");
          console.log(error)
        }
      );
    }
  }

  backToList() {
    this.router.navigate(['/currencies/currency-list']);
  }

}
