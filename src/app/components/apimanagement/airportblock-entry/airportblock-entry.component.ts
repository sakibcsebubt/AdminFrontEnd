import {Component, OnInit} from '@angular/core';
import {FormBuilder, FormGroup, Validators} from '@angular/forms';
import {ActivatedRoute, Router} from '@angular/router';
import {AirportBlock} from 'src/app/shared/models/AirportBlock';
import {CommonService} from 'src/app/shared/service/common.service';
import {NotificationService} from 'src/app/shared/service/notification.service';
import {environment} from 'src/environments/environment';

@Component({
  selector: 'app-airportblock-entry',
  templateUrl: './airportblock-entry.component.html',
  styleUrls: ['./airportblock-entry.component.scss']
})
export class AirportblockEntryComponent implements OnInit {

  public airportBlockForm: FormGroup;
  public isEdit = false;
  airportBlock: AirportBlock = new AirportBlock();
  public airportList = [];
  public apiUserList = [];
  public apiList = [];

  constructor(private formBuilder: FormBuilder,
              private router: Router,
              private route: ActivatedRoute,
              private commonSevice: CommonService,
              private notifyService: NotificationService) {
    this.createForm();
  }

  createForm() {
    this.airportBlockForm = this.formBuilder.group({
      id: [0],
      airportId: [null, Validators.required],
      isBlocked: [0]
    });
  }

  ngOnInit() {
    this.getairportList();
    if (localStorage.getItem('rowData') !== '') {
      this.airportBlock = JSON.parse(localStorage.getItem('rowData'));
      console.log(this.airportBlock);
      this.isEdit = true;
    }

    this.airportBlockForm.patchValue({
      id: this.airportBlock.id ?? 0,
      airportId: this.airportBlock.airportId,
      isBlocked: this.airportBlock.isBlocked ?? false
    });
  }

  onSubmit() {
    const airportBlockObj = {
      id: this.airportBlockForm.controls.id.value ?? 0,
      airportId: this.airportBlockForm.controls.airportId.value,
      airportName: '',
      isBlocked: this.airportBlockForm.controls.isBlocked.value
    };
    if ((this.airportBlockForm.controls.id.value ?? 0) === 0) {
      this.commonSevice.postData(environment.airportblockList, airportBlockObj).subscribe(
        (res: any) => {
          if (res > 0) {
            this.notifyService.showSuccess('Airport Block successfully created..', 'Success!');
            this.airportBlockForm.reset();
            this.airportBlockForm.controls.isBlocked.setValue(false);
          } else {
            this.notifyService.showWarning('Airport Block not created..', 'Error!');
          }
        },
        (error) => {
          this.notifyService.showWarning(typeof (error.error) === 'string' ? error.error : 'Airport Block not created..', 'Error!');
          console.log(error);
        }
      );
    } else {
      this.commonSevice.putData(environment.airportblockList, airportBlockObj).subscribe(
        (res: any) => {
          if(res.isSuccess == true) {
            this.notifyService.showSuccess('Airport Block successfully updated..', 'Success!');
            this.router.navigate(['/apis/airportblock-list']);
            this.airportBlockForm.reset();
          } else {
            this.notifyService.showWarning(res.message, 'Error!');
          }
        },
        (error) => {
          this.notifyService.showWarning('Airport Block not updated..', 'Error!');
          console.log(error);
        }
      );
    }
  }

  backToList() {
    this.router.navigate(['/apis/airportblock-list']);
  }


  getairportList() {
    this.commonSevice.getData(environment.AirportsDropdown).subscribe(
      (res: any) => {
        this.airportList = res;
        console.log(this.airportList);
      },
      error => {
        // this.notifyService.showError("Data Not Found.", "Please Try again!");
      }
    );
  }


}


