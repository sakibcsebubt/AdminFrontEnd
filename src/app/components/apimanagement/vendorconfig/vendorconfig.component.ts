import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { AirlineBlock } from 'src/app/shared/models/AirlineBlock';
import { CommonService } from 'src/app/shared/service/common.service';
import { NotificationService } from 'src/app/shared/service/notification.service';
import { environment } from 'src/environments/environment';

@Component({
  selector: 'app-vendorconfig',
  templateUrl: './vendorconfig.component.html',
  styleUrls: ['./vendorconfig.component.scss']
})
export class VendorconfigComponent implements OnInit {
 public vendorconfigList=[];
  public configForm: FormGroup;
  airlineBlock: AirlineBlock = new AirlineBlock();
  public isEdit: boolean = false;
  constructor(private formBuilder: FormBuilder, private router: Router, private route: ActivatedRoute, private commonSevice: CommonService, private notifyService: NotificationService) {
    this.createForm();
  }

  createForm() {
    this.configForm = this.formBuilder.group({
      id: [0],
      apiId: [null,[Validators.required]],
      airlineId: [null,[Validators.required]],
      isRefundable: [true],
      bookableType: [true]
    })
  }

  ngOnInit() {

    if (localStorage.getItem("rowData") != "") {
      this.airlineBlock = JSON.parse(localStorage.getItem("rowData"));
    }


    this.configForm.patchValue({
      id: this.airlineBlock.id ?? 0,
      apiId:this.airlineBlock.apiId ?? 0,
      airlineId:this.airlineBlock.airlineId ?? 0
    });
this.getVendorConfigList();
  }

  onSubmit() {

    let AirlineBlockObj = {
      "id": this.configForm.controls.id.value??0,
      "apiId": this.configForm.controls.apiId.value,
      "airlineId": this.configForm.controls.airlineId.value,
      "isRefundable": this.configForm.controls.isRefundable.value,
      "bookableType": this.configForm.controls.bookableType.value
    };
    if ((this.configForm.controls.id.value??0) === 0) {
      this.commonSevice.postData(environment.configAirlineblock, AirlineBlockObj).subscribe(
        (res: any) => {
          if(res>0){
            this.notifyService.showSuccess("Vendor Config successfully created..", "Thanks!");
            this.configForm.reset();
            this.configForm.controls.isBlocked.setValue(false);
          }
         else{
          this.notifyService.showWarning("Vendor Config not created..", "Fail!");
         }
        },
        (error) => {
          this.notifyService.showWarning("Vendor Config not created..", "Fail!");
          console.log(error)
        }
      );
    }
    else {
      this.commonSevice.putData(environment.configAirlineblock, AirlineBlockObj).subscribe(
        (res: any) => {
          if(res>0){
          this.notifyService.showSuccess("Vendor Config successfully updated..", "Thanks!");
          this.router.navigate(['/apis/airlineallow-list']);
          this.configForm.reset();
          }
          else{
            this.notifyService.showWarning("Vendor Config not updated..", "Fail!");
           }
        },
        (error) => {
          this.notifyService.showWarning("Vendor Config not updated..", "Fail!");
          console.log(error)
        }
      );
    }
  }

  backToList() {
    this.router.navigate(['/apis/airlineallow-list']);
  }

  getVendorConfigList() {
    this.commonSevice.getData(environment.vendorConfigByAirline+"/"+this.configForm.controls.airlineId.value).subscribe(
      (res: any) => {
          this.vendorconfigList = res;
          if(this.vendorconfigList.length>0)
          {
            this.configForm.controls.isRefundable.setValue(this.vendorconfigList[0].isRefundable);
            this.configForm.controls.bookableType.setValue(this.vendorconfigList[0].bookableType);
            this.isEdit = true;
          }
          console.log(this.vendorconfigList)
      },
      error => {
        // this.notifyService.showError("Data Not Found.", "Please Try again!");
      }
    );
  }


}

