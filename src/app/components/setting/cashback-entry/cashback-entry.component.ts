import { DatePipe } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { CommonService } from 'src/app/shared/service/common.service';
import { NotificationService } from 'src/app/shared/service/notification.service';
import { environment } from 'src/environments/environment';
import { ClientSettings } from 'src/settings/clientSettings';
@Component({
  selector: 'app-cashback-entry',
  templateUrl: './cashback-entry.component.html',
  styleUrls: ['./cashback-entry.component.scss']
})
export class CashbackEntryComponent implements OnInit {
  public cashBackForm: FormGroup;
  public isEdit: boolean = false;
  public isvalidAmountRange = true;

  public zoneList = [];
  public depositTypes = [
    { id: 0, name: 'All', disabled: false },
    { id: 1, name: 'Cheque', disabled: false },
    { id: 2, name: 'Bank Deposit', disabled: false },
    { id: 3, name: 'Bank Transfer', disabled: false },
    { id: 4, name: 'Cash', disabled: false },
    { id: 5, name: 'BKash', disabled: false },
    { id: 6, name: 'Nagad', disabled: false },
    { id: 7, name: 'POS Machine', disabled: false },
    { id: 8, name: 'Online Deposit', disabled: false }
  ];
  public cashBackitem;
  public depositIdArr;
  clientInfo: any;
  client: ClientSettings = new ClientSettings();
  constructor(private formBuilder: FormBuilder,
    private router: Router,
    private route: ActivatedRoute,
    private commonService: CommonService,
    private datePipe: DatePipe,
    private notifyService: NotificationService) {
    this.createcashBackForm();
  }

  createcashBackForm() {
    this.cashBackForm = this.formBuilder.group({
      id: [0],
      purpose: ['', [Validators.required]],
      zoneIdStr: [0, [Validators.required]],
      depositTypeIdStr: [0, [Validators.required]],
      minimumAmount: [1, [Validators.required]],
      maximumAmount: [1, [Validators.required]],
      cashbackRate: [1, [Validators.required]],
      isActive: [true, Validators.required],
      validFrom: [null],
      validTo: [null],
    })
  }
  

  ngOnInit() {
    this.clientInfo = this.client.getClientInfo();
    if (localStorage.getItem("rowDataCashback") != "") {
      this.cashBackitem = JSON.parse(localStorage.getItem("rowDataCashback"));
      this.isEdit = true;
    }

    const depositTypeIdsArray = this.cashBackitem?.depositTypeId.split(',') ?? [];
    let depositTypeIds: number[];
    const filteredDepositTypeIdsArray = depositTypeIdsArray.filter(id => id);
    depositTypeIds = filteredDepositTypeIdsArray.map(id => parseInt(id, 10));
    
    let zoneIdArr: string[];
    if(this.cashBackitem){
      if(this.cashBackitem.zoneId != null){
        zoneIdArr = this.cashBackitem?.zoneId.split(',') ?? [];
      }else{
        zoneIdArr = ['-1']
      }
    }else{
      zoneIdArr = []
    }
    
    
    let zoneIds: number[];
    const filteredZoneIdArr = zoneIdArr.filter(id => id);
    zoneIds = filteredZoneIdArr.map(id => parseInt(id, 10));
    
    this.getZoneListByCountry();
    this.cashBackForm.patchValue({
      id: this.cashBackitem?.id ?? 0,
      // code: this.cashBackitem?.code ??"",
      purpose: this.cashBackitem?.purpose ?? "",
      zoneIdStr: zoneIds,
      depositTypeIdStr: depositTypeIds,
      isActive: this.cashBackitem?.isActive ?? false,
      minimumAmount: this.cashBackitem?.minimumAmount ?? 1,
      maximumAmount: this.cashBackitem?.maximumAmount ?? 1,
      cashbackRate: this.cashBackitem?.cashbackRate ?? 1,
      validFrom: this.datePipe.transform(this.cashBackitem?.validFrom, 'yyyy-MM-dd HH:mm') ?? null,
      validTo: this.datePipe.transform(this.cashBackitem?.validTo, 'yyyy-MM-dd HH:mm') ?? null,
    });

    this.isvalidAmountRangefn();
  }

  onZoneChange(event: any) {
    const selectedValue = this.cashBackForm.get('zoneIdStr')?.value;

    console.log(selectedValue)
  
    if (selectedValue && selectedValue.length > 0 && selectedValue[selectedValue.length - 1] === 0) {
      this.cashBackForm.get('zoneIdStr')?.setValue([0]);

      this.zoneList.forEach(zone => {
        zone.disabled = zone.id !== 0;
      });
    }else {
      this.zoneList.forEach(zone => {
        zone.disabled = false;
      });
    }

    
  }

  onDepositChange(event: any) {
    const selectedValue = this.cashBackForm.get('depositTypeIdStr')?.value;

    console.log(selectedValue)
  
    if (selectedValue && selectedValue.length > 0 && selectedValue[selectedValue.length - 1] === 0) {
      this.cashBackForm.get('depositTypeIdStr')?.setValue([0]);
      
      this.depositTypes.forEach(deposit => {
        deposit.disabled = deposit.id !== 0;
      });
    } else {
      this.depositTypes.forEach(deposit => {
        deposit.disabled = false;
      });
    }
    
  }

  resetZone() {
    this.zoneList.forEach(zone => {
      zone.disabled = false;
    });
  }

  resetDepositType() {
    this.depositTypes.forEach(deposit => {
      deposit.disabled = false;
    });
  }

  onSubmit() {
    this.cashbackAddOrEdit();
  }

  getZoneListByCountry() {
    const countryId = 128;
    this.commonService.getData(environment.zoneListByCountryDrpodownList + `?countryId=${countryId}`).subscribe(
      (res: any) => { 
        this.zoneList = res;
        
        this.zoneList.unshift({ id: -1, name: 'No Zone', code: null });
        this.zoneList.unshift({ id: 0, name: 'All', code: null });

        const isAllSelected = this.cashBackForm.get('zoneIdStr').value.length === 1 && this.cashBackForm.get('zoneIdStr').value[0] === 0;
  
        this.zoneList.forEach(zone => {
            zone.disabled = isAllSelected && zone.id !== 0;
        });

        const isAllDepositTypesSelected = this.cashBackForm.get('depositTypeIdStr').value.length === 1 && this.cashBackForm.get('depositTypeIdStr').value[0] === 0;

        this.depositTypes.forEach(deposit => {
          deposit.disabled = isAllDepositTypesSelected && deposit.id !== 0;
        });

      }
    );
  }

  cashbackAddOrEdit() {
    this.isvalidAmountRangefn();
    const selectedZone = this.cashBackForm.get('zoneIdStr').value;
    if (this.cashBackForm.valid) {
      const cashBackItemObj = {
        id: this.cashBackForm.controls.id.value ?? 0,
        code: "AutoCashBack",
        purpose: this.cashBackForm.controls.purpose.value ?? "",
        zoneIdStr: this.cashBackForm.controls.zoneIdStr.value ?? 0,
        zoneName: selectedZone !== null ? selectedZone.name ?? "" : "",
        depositTypeIdStr: this.cashBackForm.controls.depositTypeIdStr.value ?? 0,
        isActive: this.cashBackForm.controls.isActive.value ?? false,
        minimumAmount: this.cashBackForm.controls.minimumAmount.value ?? 1,
        maximumAmount: this.cashBackForm.controls.maximumAmount.value ?? 1,
        cashbackRate: this.cashBackForm.controls.cashbackRate.value ?? 1,
        validFrom: this.cashBackForm.controls.validFrom.value ?? null,
        validTo: this.cashBackForm.controls.validTo.value ?? null,
      };

      if (cashBackItemObj.minimumAmount > cashBackItemObj.maximumAmount) {
        this.notifyService.showWarning('Please fill all the required fields', 'Invalid Data');
        return false;
      }
      if (this.isEdit === true) {
        this.commonService.putData(environment.addORupdateCashBack, cashBackItemObj).subscribe((res: any) => {
          if (res.isSuccess == true) {
            this.notifyService.showSuccess('CashBack Item successfully Updated..', 'Thanks!');
            this.router.navigate(['/settings/cashback-list']);
          }
          else {
            this.notifyService.showWarning(res.message, "Fail!");
          }
        },
          (error) => {
          });
      }
      else {
        this.commonService.postData(environment.addORupdateCashBack, cashBackItemObj).subscribe((res: any) => {
          if (res.isSuccess == true) {
            this.notifyService.showSuccess('CashBack Item successfully Inserted..', 'Thanks!');
            this.router.navigate(['/settings/cashback-list']);
          }
          else {
            this.notifyService.showWarning(res.message, "Fail!");
          }
        },
          (error) => {
            this.notifyService.showWarning("Item not Inserted..", "Fail!");
          });
      }
    }
    else {
      this.cashBackForm.markAllAsTouched();
      this.notifyService.showWarning('Please fill all the required fields', 'Invalid Data');
    }
  }
  backToList() {
    this.router.navigate(['/settings/cashback-list']);
  }

  isvalidAmountRangefn() {
    var MinimumAmount = this.cashBackForm.controls.minimumAmount.value ?? 1;
    var MaximumAmount = this.cashBackForm.controls.maximumAmount.value ?? 1;
    if (MinimumAmount > MaximumAmount) {
      this.cashBackForm.controls['minimumAmount'].setErrors({ ValidAmountRange: true })
      this.cashBackForm.setErrors({ 'invalidForm': true });
    }
    else {
      this.cashBackForm.controls.minimumAmount.setErrors(null);
    }
  }

  isvalidDateRangefn() {
    var validFrom = this.cashBackForm.controls.validFrom.value;
    var validTo = this.cashBackForm.controls.validTo.value;
    if (validFrom && validTo) {
      const startDateMs = new Date(validFrom).getTime();
      const endDateMs = new Date(validTo).getTime();

      if (startDateMs >= endDateMs) {
        this.cashBackForm.controls['validFrom'].setErrors({ ValidDateRange: true })
        this.cashBackForm.setErrors({ 'invalidForm': true });
      }
      else {
        //this.isvalidAmountRange = true ;
        this.cashBackForm.controls['validFrom'].setErrors(null);
      }
    }
  }
}