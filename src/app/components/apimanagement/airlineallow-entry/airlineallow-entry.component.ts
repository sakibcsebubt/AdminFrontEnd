import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { CommonService } from 'src/app/shared/service/common.service';
import { NotificationService } from 'src/app/shared/service/notification.service';
import { environment } from 'src/environments/environment';

@Component({
  selector: 'app-airlineallow-entry',
  templateUrl: './airlineallow-entry.component.html',
  styleUrls: ['./airlineallow-entry.component.scss']
})
export class AirlineallowEntryComponent implements OnInit {

  public airlineBlockForm: FormGroup;
  public isEdit: boolean = false;
  airlineBlock: any;
  public airlineList = [];
  public apiUserList = [];
  public apiList = [];
  seconderyApiList = [];
  loadingSeconderyApiList = true;
  constructor(private formBuilder: FormBuilder, private router: Router, private route: ActivatedRoute, private commonSevice: CommonService, private notifyService: NotificationService) {
    this.createForm();
  }

  createForm() {
    this.airlineBlockForm = this.formBuilder.group({
      id: [0],
      airlineId: [null, Validators.required],
      apiId: [null, Validators.required],
      seconderyApiId: [null]
    })
  }

  ngOnInit() {
    this.getApiList();
    this.loadAirlineList();
    if (localStorage.getItem("rowData") != "") {
      this.airlineBlock = JSON.parse(localStorage.getItem("rowData"));
      console.log(this.airlineBlock)
      this.isEdit = true;
      this.airlineBlockForm.patchValue({
        id: this.airlineBlock.id ?? 0,
        airlineId: this.airlineBlock.airlineId,
        apiId: this.airlineBlock.apiId,
        seconderyApiId: this.airlineBlock.seconderyApiId,
      });
    }
  }

  onSubmit() {
    if (this.airlineBlockForm.valid) {
      const seconderyApiId = this.airlineBlockForm.controls.seconderyApiId.value;
      if (this.seconderyApiList.length > 0 && (seconderyApiId == null || seconderyApiId == undefined || seconderyApiId <= 0)) {
        this.notifyService.showWarning("Please select secondery supplier", "Warning!");
      } else {
        this.commonSevice.postData(environment.allowAirlineblock, this.airlineBlockForm.value)
          .subscribe((res: any) => {
            if (res.isSuccess == true) {
              this.notifyService.showSuccess(res.message, "Success");
              this.router.navigate(['/apis/airlineallow-list']);
            } else {
              this.notifyService.showError(res.message, "Fail");
            }
          }, () => {
            this.notifyService.showError("Something Went Wrong", "Error");
          });
      }
    } else {
      this.notifyService.showWarning("Please enter required fields", "Warning!");
    }
  }

  backToList() {
    this.router.navigate(['/apis/airlineallow-list']);
  }



  loadAirlineList() {
    this.commonSevice.getData(environment.airlineListDropdown).subscribe(
      (res: any) => {
        this.airlineList = res;
        console.log(this.airlineList)
      },
      error => {
        // this.notifyService.showError("Data Not Found.", "Please Try again!");
      }
    );
  }

  getApiList() {
    this.commonSevice.getData(environment.apiDrpodownList).subscribe(
      (res: any) => {
        this.apiList = res;
        console.log(this.apiList)
      },
      error => {
        // this.notifyService.showError("Data Not Found.", "Please Try again!");
      }
    );
  }

  getSeconderyApiList(primaryApiId: number) {
    this.seconderyApiList = [];
    this.loadingSeconderyApiList = true;
    this.airlineBlockForm.patchValue({ airlineId: null, seconderyApiId: null });
    if (primaryApiId !== null && primaryApiId !== undefined && primaryApiId !== 0) {
      this.commonSevice.getData(environment.seconderyApiInfoList
        + `?pageNumber=${1}&pageSize=${3000}&primaryApiId=${primaryApiId}`)
        .subscribe((res: any) => {
          if (res.isSuccess === true) {
            this.seconderyApiList = res.data.data;
            this.loadingSeconderyApiList = false;
          } else {
            this.notifyService.showError("Fail", "Something Went Wrong Loading Secondery Supplier List");
          }
        }, () => {
          this.notifyService.showError("Error", "Something Went Wrong Loading Secondery Supplier List");
        });
    }
  }
}

