import { Component, Input, OnInit } from "@angular/core";
import { FormBuilder, FormGroup, Validators } from "@angular/forms";
import { NgbActiveModal } from "@ng-bootstrap/ng-bootstrap";
import { CommonService } from "src/app/shared/service/common.service";
import { NotificationService } from "src/app/shared/service/notification.service";
import { environment } from "src/environments/environment";

@Component({
  selector: 'app-auto-resolve',
  templateUrl: './auto-resolve.component.html',
  styleUrls: ['./auto-resolve.component.scss']
})

export class AutoResolveComponent implements OnInit {
  @Input() data: any;

  public autoResolveForm: FormGroup;

  constructor(private activeModal: NgbActiveModal,
    public commonService: CommonService,
    private notifyService: NotificationService,
    private formBuilder: FormBuilder) {
    this.createForm();
  }

  ngOnInit(): void {
  }

  createForm() {
    this.autoResolveForm = this.formBuilder.group({
      remarks: ['', Validators.required],
      adminPin: ['', Validators.required]
    });
  }

  close() {
    this.activeModal.close(false);
    this.autoResolveForm.reset();
  }

  submit() {
    const obj = {
      id: this.data.id,
      adminPin: this.autoResolveForm.get('adminPin').value ?? '',
      oldPnr: this.data.currentPnr,
      newPnr: this.data.newPnr,
      oldTicketNumber: this.data.currentTicketNumber,
      newTicketNumber: this.data.newTicketNumber,
      reconciliationTypeId: this.data.reconciliationTypeId,
      missingTypeId: this.data.missingType,
      remarks: this.autoResolveForm.get('remarks').value?.trim() ?? '',
    };

    this.commonService.putData(environment.reconciliationAutoResolveByPnr, obj).subscribe((res: any) => {
      if (res.isSuccess === true) {
        this.notifyService.showSuccess(res.message, 'Success');
        this.activeModal.close(true);
        this.autoResolveForm.reset();
      } else {
        this.notifyService.showError(res.message, 'Fail');
      }
    }, () => {
      this.notifyService.showError('Something Went Wrong', 'Error');
    })
  }
}