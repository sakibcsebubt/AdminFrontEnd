import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { CurrencyConversion } from 'src/app/shared/models/CurrencyConversion';
import { CommonService } from 'src/app/shared/service/common.service';
import { NotificationService } from 'src/app/shared/service/notification.service';
import { environment } from 'src/environments/environment';

@Component({
  selector: 'app-currencyconversion-entry',
  templateUrl: './currencyconversion-entry.component.html',
  styleUrls: ['./currencyconversion-entry.component.scss']
})
export class CurrencyconversionEntryComponent implements OnInit {

  public currencyconversionForm: FormGroup;
  public isEdit: boolean = false;
  currencyconversion: CurrencyConversion = new CurrencyConversion();
  public currencyList=[];
  public currencyName="";
  constructor(private formBuilder: FormBuilder, private router: Router, private route: ActivatedRoute, private commonSevice: CommonService, private notifyService: NotificationService) {
    this.createForm();
  }

  createForm() {
    this.currencyconversionForm = this.formBuilder.group({
      id: [0],
      currencyId: [null, Validators.required],
      targetCurrencyId: [null],
      rate: [0,Validators.required],
      buyingRate: [0,Validators.required],
      isActive: [true],
    })
  }



  ngOnInit() {
    this.getCurrencyList();
    if (localStorage.getItem("rowData") != "") {
      this.currencyconversion = JSON.parse(localStorage.getItem("rowData"));
      console.log(this.currencyconversion)
      this.isEdit = true;
    }
    this.getCurrencyFromWebconfig();

    this.currencyconversionForm.patchValue({
      id: this.currencyconversion.id ?? 0,
      currencyId: this.currencyconversion.currencyId,
      targetCurrencyId: this.currencyconversion.targetCurrencyId,
      buyingRate: this.currencyconversion.buyingRate,
      rate: this.currencyconversion.rate,
      isActive: this.currencyconversion.isActive ?? true
    });

  }

  onSubmit() {

    let currencyconversionObj = {
      id: this.currencyconversionForm.controls.id.value??0,
      currencyId: this.currencyconversionForm.controls.currencyId.value,
      targetCurrencyId: this.currencyconversionForm.controls.targetCurrencyId.value,
      buyingRate: this.currencyconversionForm.controls.buyingRate.value,
      rate: this.currencyconversionForm.controls.rate.value,
      isActive: this.currencyconversionForm.controls.isActive.value,
      targetCurrencyCode: this.currencyName
    };
    if(this.checkSellingAndBuyingRate(currencyconversionObj.buyingRate, currencyconversionObj.rate)){
      if ((this.currencyconversionForm.controls.id.value??0) === 0) {
        this.commonSevice.postData(environment.currencyconversionList, currencyconversionObj).subscribe(
          (res: any) => {
            if(res>0){
              this.notifyService.showSuccess("Currency Conversion successfully created..", "Thanks!");
              this.currencyconversionForm.reset();
              this.currencyconversionForm.controls.isBlocked.setValue(false);
            }
           else{
            this.notifyService.showWarning("Currency Conversion not created..", "Fail!");
           }
          },
          (error) => {
            this.notifyService.showWarning("Currency Conversion not created..", "Fail!");
            console.log(error)
          }
        );
      }
      else {
        this.commonSevice.putData(environment.currencyconversionList, currencyconversionObj).subscribe(
          (res: any) => {
            if(res>0){
            this.notifyService.showSuccess("Currency Conversion successfully updated..", "Thanks!");
            this.router.navigate(['/apis/currencyconversion-list']);
            this.currencyconversionForm.reset();
            }
            else{
              this.notifyService.showWarning("Currency Conversion not updated..", "Fail!");
             }
          },
          (error) => {
            this.notifyService.showWarning("Currency Conversion not updated..", "Fail!");
            console.log(error)
          }
        );
      }
    }
    else{
      this.notifyService.showWarning("Currency baying and selleing rate must be grather then 0.", "Fail!");
    }
  }
checkSellingAndBuyingRate(brate, srate){
  if(brate === 0 || brate < 0){
    return false;
  }
  if(srate === 0 || srate < 0){
    return false;
  }
  else{
    return true;
  }
}
  backToList() {
    this.router.navigate(['/apis/currencyconversion-list']);
  }

  

  getCurrencyList() {
    
    this.commonSevice.getData(environment.currencyDropdownList).subscribe(
      (res: any) => {
          this.currencyList = res;
          console.log(this.currencyList)
      },
      error => {
        // this.notifyService.showError("Data Not Found.", "Please Try again!");
      }
    );
  }
  getCurrencyFromWebconfig(){
    this.commonSevice.getData(environment.baseCurrency).subscribe(
      (res: any) => {
        this.currencyName=res;
        console.log('base currency :', res)
      },
      (error) => {
        console.log(error)
      }
    );
  }
}


