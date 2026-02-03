import {HttpClient} from '@angular/common/http';
import {Component, OnInit} from '@angular/core';
import {FormBuilder, FormGroup, Validators} from '@angular/forms';
import {ActivatedRoute, Router} from '@angular/router';
import {ToastrService} from 'ngx-toastr';
import {AZone} from 'src/app/shared/models/AZone';
import {CommonService} from 'src/app/shared/service/common.service';
import {NotificationService} from 'src/app/shared/service/notification.service';
import {environment} from 'src/environments/environment';

@Component({
  selector: 'app-zone-entry',
  templateUrl: './zone-entry.component.html',
  styleUrls: ['./zone-entry.component.scss']
})
export class ZoneEntryComponent implements OnInit {

  public zoneForm: FormGroup;
  public isEdit: boolean = false;
  zone: AZone = new AZone();
  public countryList = [];

  constructor(private formBuilder: FormBuilder, private router: Router, private route: ActivatedRoute, private commonSevice: CommonService, private notifyService: NotificationService) {
    this.createAccountForm();
  }

  createAccountForm() {
    this.zoneForm = this.formBuilder.group({
      id: [0],
      name: ['', Validators.required],
      countryId: [null, Validators.required],
      area: [''],
    })
  }

  ngOnInit() {
    this.getCountryList();
    //this.userId=this.route.snapshot.paramMap.get('id')??"";
    if (localStorage.getItem("rowData") != "") {
      this.zone = JSON.parse(localStorage.getItem("rowData"));
      console.log(this.zone)
      this.isEdit = true;

      this.zoneForm.patchValue({
        id: this.zone.id ?? 0,
        name: this.zone.name ?? "",
        countryId: this.zone.countryId,
        area: this.zone.area ?? "",
      });
    }


  }

  onSubmit() {
    let zoneObj = {
      id: this.zoneForm.controls.id.value,
      name: this.zoneForm.controls.name.value,
      countryId: this.zoneForm.controls.countryId.value,
      area: this.zoneForm.controls.area.value,
    };
    if (this.zoneForm.controls.id.value === 0) {
      this.commonSevice.postData(environment.zoneList, zoneObj).subscribe(
        (res: any) => {
          if (res > 0) {
            this.notifyService.showSuccess("Zone successfully created..", "Thanks!");
            this.zoneForm.reset();
            this.zoneForm.patchValue({
              id: 0
            })
          } else {
            this.notifyService.showWarning("Zone not created..", "Fail!");
          }
        },
        (error) => {
          this.notifyService.showWarning("Zone not created..", "Fail!");
          console.log(error)
        }
      );
    } else {
      this.commonSevice.putData(environment.zoneList, zoneObj).subscribe(
        (res: any) => {
          if(res.isSuccess==true) {
            this.notifyService.showSuccess("Zone successfully updated..", "Thanks!");
            this.router.navigate(['/apis/zone-list']);
            this.zoneForm.reset();
          } else {
            this.notifyService.showWarning(res.message, "Fail!");
          }
        },
        (error) => {
          this.notifyService.showWarning("Zone not updated..", "Fail!");
          console.log(error)
        }
      );
    }
  }

  backToList() {
    this.router.navigate(['/apis/zone-list']);
  }

  getCountryList() {
    this.commonSevice.getData(environment.countryDrpodownList).subscribe(
      (res: any) => {
        this.countryList = res;
        console.log(this.countryList)
      },
      error => {
        // this.notifyService.showError("Data Not Found.", "Please Try again!");
      }
    );
  }
}
