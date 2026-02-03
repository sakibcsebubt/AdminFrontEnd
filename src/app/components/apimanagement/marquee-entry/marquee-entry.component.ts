import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { Marquee } from 'src/app/shared/models/Marquee';
import { CommonService } from 'src/app/shared/service/common.service';
import { NotificationService } from 'src/app/shared/service/notification.service';
import { environment } from 'src/environments/environment';

@Component({
  selector: 'app-marquee-entry',
  templateUrl: './marquee-entry.component.html',
  styleUrls: ['./marquee-entry.component.scss']
})
export class MarqueeEntryComponent implements OnInit {

  public mainForm: FormGroup;
  public isEdit: boolean = false;
  marquee: Marquee = new Marquee();
  public userList=[];
  constructor(private formBuilder: FormBuilder, private router: Router, private route: ActivatedRoute, private commonSevice: CommonService, private notifyService: NotificationService) {
    this.createForm();
  }

  createForm() {
    this.mainForm = this.formBuilder.group({
      id: [0],
      title: ['', Validators.required],
      description: ['',Validators.required]
    })
  }

  ngOnInit() {
    if (localStorage.getItem("rowData") != "") {
      this.marquee = JSON.parse(localStorage.getItem("rowData"));
      console.log(this.marquee)
      this.isEdit = true;
    }


    this.mainForm.patchValue({
      id: this.marquee.id ?? 0,
      title: this.marquee.title,
      description: this.marquee.description 
    });

  }

  onSubmit() {

    let marqueeObj = {
      "id": this.mainForm.controls.id.value??0,
      "title": this.mainForm.controls.title.value,
      "description": this.mainForm.controls.description.value
    };
    if ((this.mainForm.controls.id.value??0) === 0) {
      this.commonSevice.postData(environment.marqueeList, marqueeObj).subscribe(
        (res: any) => {
          if(res>0){
            this.notifyService.showSuccess("Marquee successfully created..", "Thanks!");
            this.mainForm.reset();
            this.mainForm.controls.isBlocked.setValue(false);
          }
         else{
          this.notifyService.showWarning("Marquee not created..", "Fail!");
         }
        },
        (error) => {
          this.notifyService.showWarning("Marquee not created..", "Fail!");
          console.log(error)
        }
      );
    }
    else {
      this.commonSevice.putData(environment.marqueeList, marqueeObj).subscribe(
        (res: any) => {
          if(res>0){
          this.notifyService.showSuccess("Marquee successfully updated..", "Thanks!");
          this.router.navigate(['/apis/marquee-list']);
          this.mainForm.reset();
          }
          else{
            this.notifyService.showWarning("Marquee not updated..", "Fail!");
           }
        },
        (error) => {
          this.notifyService.showWarning("Marquee not updated..", "Fail!");
          console.log(error)
        }
      );
    }
  }

  backToList() {
    this.router.navigate(['/apis/marquee-list']);
  }


}
