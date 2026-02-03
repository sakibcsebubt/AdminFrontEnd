import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { ApiType } from 'src/app/shared/models/ApiType';
import { CommonService } from 'src/app/shared/service/common.service';
import { NotificationService } from 'src/app/shared/service/notification.service';
import { environment } from 'src/environments/environment';

@Component({
  selector: 'app-apitype-entry',
  templateUrl: './apitype-entry.component.html',
  styleUrls: ['./apitype-entry.component.scss']
})
export class ApitypeEntryComponent implements OnInit {

  public apitypeForm: FormGroup;
  public isEdit: boolean = false;
  apitype: ApiType = new ApiType();
  
  constructor(private formBuilder: FormBuilder, private router: Router, private route: ActivatedRoute, private commonSevice: CommonService, private notifyService: NotificationService) {
    this.createAccountForm();
  }

  createAccountForm() {
    this.apitypeForm = this.formBuilder.group({
      id: [0],
      name: ['', Validators.required],
      description: ['', Validators.required]
    })
  }

  ngOnInit() {
    //this.userId=this.route.snapshot.paramMap.get('id')??"";
    if (localStorage.getItem("rowData") != "") {
      this.apitype = JSON.parse(localStorage.getItem("rowData"));
      console.log(this.apitype)
      this.isEdit = true;
    }


    this.apitypeForm.patchValue({
      id: this.apitype.id ?? 0,
      name: this.apitype.name ?? "",
      description: this.apitype.description ?? ""
    });

  }

  onSubmit() {

    let apitypeObj = {
      "id": this.apitypeForm.controls.id.value,
      "name": this.apitypeForm.controls.name.value,
      "description": this.apitypeForm.controls.description.value
    };
    if (this.apitypeForm.controls.id.value === 0) {
      this.commonSevice.postData(environment.apitypeList, apitypeObj).subscribe(
        (res: any) => {
          if(res.isSuccess==true){
            this.notifyService.showSuccess("Supplier type successfully created..", "Thanks!");
            this.apitypeForm.reset();
          }
         else{
          this.notifyService.showWarning(res.message, "Fail!");
         }
        },
        (error) => {
          this.notifyService.showWarning("Supplier type not created..", "Fail!");
          console.log(error)
        }
      );
    }
    else {
      this.commonSevice.putData(environment.apitypeList, apitypeObj).subscribe(
        (res: any) => {
          if(res.isSuccess==true){
            this.notifyService.showSuccess("Api type successfully updated..", "Thanks!");
            this.router.navigate(['/apis/apitype-list']);
            this.apitypeForm.reset();
          }
          else{
            this.notifyService.showWarning(res.message, "Fail!");
          }
        },
        (error) => {
          this.notifyService.showWarning("Api type not updated..", "Fail!");
          console.log(error)
        }
      );
    }
  }

  backToList() {
    this.router.navigate(['/apis/apitype-list']);
  }
}
