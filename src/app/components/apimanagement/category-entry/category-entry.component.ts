import {Component, OnInit} from '@angular/core';
import {FormBuilder, FormGroup, Validators} from '@angular/forms';
import {ActivatedRoute, Router} from '@angular/router';
import {NgxSpinnerService} from 'ngx-spinner';
import {Category} from 'src/app/shared/models/Category';
import {CommonService} from 'src/app/shared/service/common.service';
import {NotificationService} from 'src/app/shared/service/notification.service';
import {environment} from 'src/environments/environment';

@Component({
  selector: 'app-category-entry',
  templateUrl: './category-entry.component.html',
  styleUrls: ['./category-entry.component.scss']
})
export class CategoryEntryComponent implements OnInit {

  public categoryForm: FormGroup;
  public isEdit: boolean = false;
  category: Category = new Category();

  constructor(private ngSpinner: NgxSpinnerService, private formBuilder: FormBuilder, private router: Router, private route: ActivatedRoute, private commonSevice: CommonService, private notifyService: NotificationService) {
    this.createAccountForm();
  }

  createAccountForm() {
    this.categoryForm = this.formBuilder.group({
      id: [0],
      name: ['', Validators.required]
    })
  }

  ngOnInit() {
    //this.userId=this.route.snapshot.paramMap.get('id')??"";
    if (localStorage.getItem("rowData") != "") {
      this.category = JSON.parse(localStorage.getItem("rowData"));
      console.log(this.category)
      this.isEdit = true;
    }


    this.categoryForm.patchValue({
      id: this.category.id ?? 0,
      name: this.category.name ?? ""
    });

  }

  onSubmit() {

    let categoryObj = {
      "id": this.categoryForm.controls.id.value,
      "name": this.categoryForm.controls.name.value
    };
    if (this.categoryForm.controls.id.value === 0) {
      this.commonSevice.postData(environment.categoryList, categoryObj).subscribe(
        (res: any) => {
          if (res.isSuccess) {
            this.notifyService.showSuccess("Category successfully created..", "Thanks!");
            this.categoryForm.reset();
            this.categoryForm.patchValue({
              id: 0
            })
          } else {
            this.notifyService.showWarning(res.error.message + ' Request time:' + res.requestTime + ' Response time:' + res.responseTime, "Fail!");
          }
        },
        (error) => {
          this.notifyService.showWarning(error.error.text, "Fail!");
          console.log(error)
        }
      );
    } else {
      this.commonSevice.putData(environment.categoryList, categoryObj).subscribe(
        (res: any) => {
          if (res > 0) {
            this.notifyService.showSuccess("Category successfully updated..", "Thanks!");
            this.router.navigate(['/apis/category-list']);
            this.categoryForm.reset();
          } else {
            this.notifyService.showWarning("Category not updated..", "Fail!");
          }
        },
        (error) => {
          this.notifyService.showWarning(error.error.text, "Fail!");
          this.ngSpinner.hide();
          console.log(error)
        }
      );
    }
  }

  backToList() {
    this.router.navigate(['/apis/category-list']);
  }
}
