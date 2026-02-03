import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { Airline } from 'src/app/shared/models/Airline';
import { CommonService } from 'src/app/shared/service/common.service';
import { NotificationService } from 'src/app/shared/service/notification.service';
import { environment } from 'src/environments/environment';

@Component({
  selector: 'app-airline-entry',
  templateUrl: './airline-entry.component.html',
  styleUrls: ['./airline-entry.component.scss']
})
export class AirlineEntryComponent implements OnInit {

  public airlineForm: FormGroup;
  public isEdit: boolean = false;
  airline: Airline = new Airline();
  constructor(private formBuilder: FormBuilder, private router: Router, private route: ActivatedRoute, private commonSevice: CommonService, private notifyService: NotificationService) {
    this.createAccountForm();
  }

  createAccountForm() {
    this.airlineForm = this.formBuilder.group({
      id: [0],
      name: ['', Validators.required],
      code: ['', Validators.required]
    })
  }

  ngOnInit() {
    //this.userId=this.route.snapshot.paramMap.get('id')??"";
    if (localStorage.getItem("rowData") != "") {
      this.airline = JSON.parse(localStorage.getItem("rowData"));
      console.log(this.airline)
      this.isEdit = true;
    }


    this.airlineForm.patchValue({
      id: this.airline.id ?? 0,
      name: this.airline.name ?? "",
      code: this.airline.code ?? ""
    });

  }

  onSubmit() {

    let airlineObj = {
      "id": this.airlineForm.controls.id.value,
      "name": this.airlineForm.controls.name.value,
      "code": this.airlineForm.controls.code.value
    };
    if (this.airlineForm.controls.id.value === 0) {
      this.commonSevice.postData(environment.airlineList, airlineObj).subscribe(
        (res: any) => {
          if(res>0)
          {
          console.log(res)
          this.notifyService.showSuccess("Airline successfully created..", "Thanks!");
          this.airlineForm.reset();
        }
        else
        {
          this.notifyService.showWarning("Airline not created..", "Fail!");
        }
        },
        (error) => {
          this.notifyService.showWarning(typeof (error.error) == 'string' ? error.error : "Airline not created..", "Fail!");
          console.log(error)
        }
      );
    }
    else {
      this.commonSevice.putData(environment.airlineList, airlineObj).subscribe(
        (res: any) => {
          if(res>0)
          {
            this.notifyService.showSuccess("Airline successfully updated..", "Thanks!");
            this.router.navigate(['/apis/airline-list']);
            this.airlineForm.reset();
          }
          else
          {
            this.notifyService.showWarning("Airline not updated..", "Fail!");
          }
        },
        (error) => {
          this.notifyService.showWarning(typeof (error.error) == 'string' ? error.error : "Airline not updated..", "Fail!");
          console.log(error)
        }
      );
    }
  }

  backToList() {
    this.router.navigate(['/apis/airline-list']);
  }
}