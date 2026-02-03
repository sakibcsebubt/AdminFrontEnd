import { Component, EventEmitter, OnInit, Output } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
import { ToastrService } from 'ngx-toastr';
import { observeOn } from 'rxjs/operators';
import { CommonService } from 'src/app/shared/service/common.service';
import { environment } from 'src/environments/environment';

@Component({
  selector: 'app-sample-excel-form',
  templateUrl: './sample-excel-form.component.html',
  styleUrls: ['./sample-excel-form.component.scss'],
})
export class SampleExcelFormComponent implements OnInit {
  public excelForm: FormGroup;
  public formSubmitted: boolean;
  @Output() closeEvent = new EventEmitter<any>();
  public adminPin: string;

  constructor(
    public activeModal: NgbActiveModal,
    private formBuilder: FormBuilder,
    private _commonService: CommonService,
    private toastr: ToastrService
  ) {
    this.excelForm = formBuilder.group({
      excelFileName: [null, Validators.required],
      remarks: [null],
    });
  }

  ngOnInit(): void {
    this.formSubmitted = false;
  }

  onExcelPicked(event) {
    const file = (event.target as HTMLInputElement).files[0];

    const formData = new FormData();
    formData.append('file', file);

    this._commonService
      .postFile(`${environment.UploadGroupFareSampleExcelFile}`, formData)
      .subscribe((res: any) => {
        if (res.isSuccess) {
          this.excelForm.patchValue({ excelFileName: res.data });
        } else {
          this.toastr.error("Couldn't upload sample excel file.", 'Error');
        }
      });
  }

  onSubmit() {
    this.formSubmitted = true;

    if (!this.excelForm.valid) {
      return;
    }

    if (!this.adminPin) {
      return;
    }

    this._commonService
      .postData(environment.adminPinCheck, {
        adminPin: this.adminPin,
      })
      .subscribe((res) => {
        if (res) {
          if (res.data == false) {
            this.toastr.error('The admin pin is incorrect', 'Error');
          } else {
            this._commonService
              .postData(
                environment.InsertGroupFareSampleExcelInfo,
                this.excelForm.value
              )
              .subscribe(
                (res: any) => {
                  if (res.isSuccess) {
                    this.toastr.success(res.message, 'Success', {
                      positionClass: 'toast-top-right',
                    });
                  } else {
                    this.toastr.error(res.message, 'Error', {
                      positionClass: 'toast-top-right',
                    });
                  }

                  this.closeEvent.emit('Closing Modal');
                  this.activeModal.close();
                },
                () => {
                  this.toastr.error('An error occurred.', 'Error', {
                    positionClass: 'toast-top-right',
                  });
                }
              );
          }
        }
      });
  }

  onClose() {
    this.activeModal.close('Modal closed');
  }
}
