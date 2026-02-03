import {Component, Input, OnInit} from '@angular/core';
import {FormBuilder, FormGroup, Validators} from '@angular/forms';
import {NgbActiveModal} from '@ng-bootstrap/ng-bootstrap';
import {DatePipe} from '@angular/common';
import {NotificationService} from '../../../shared/service/notification.service';
import {CommonService} from '../../../shared/service/common.service';
import {environment} from '../../../../environments/environment';
import {ClientSettings} from '../../../../settings/clientSettings';

@Component({
  selector: 'app-topup-delete',
  templateUrl: './topup-delete.component.html',
  styleUrls: ['./topup-delete.component.scss']
})
export class TopupDeleteComponent implements OnInit {

  @Input() topupId: number;
  @Input() title: string;
  @Input() btnOkText: string;
  @Input() btnCancelText: string;
  @Input() data: any;

  public modalForm: FormGroup;
  parentTransaction: any;
  childTransactions: any[] = [];

  client: ClientSettings = new ClientSettings();
  clientInfo: any;
  childDeletable = false;

  constructor(
    private activeModal: NgbActiveModal,
    private datePipe: DatePipe,
    private formBuilder: FormBuilder,
    private notifyService: NotificationService,
    private commonService: CommonService,
  ) {
  }

  ngOnInit(): void {
    this.clientInfo = this.client.getClientInfo();
    this.createForm();
    this.parentTransaction = this.data.find(x => x.id === this.topupId);
    this.childDeletable = this.parentTransaction.childDeletable;
    console.log('parentTransaction', this.parentTransaction);
    this.childTransactions = this.data.filter(x => x.id !== this.topupId);
    console.log('childTransactions', this.childTransactions);

    console.log('top up id', this.topupId);
    console.log('data', this.data);
  }

  createForm() {
    this.modalForm = this.formBuilder.group({
      adminPin: [null, Validators.required],
      id: [this.topupId, Validators.required],
      childIds: [[]]
    });
  }

  onSubmit() {
    if (this.modalForm.valid) {
      this.commonService.putData(environment.deleteAgentBalance, this.modalForm.value).subscribe(
        (res: any) => {
          if (res.isSuccess) {
            this.notifyService.showSuccess(res.message, 'Success!');
            this.activeModal.close(true);
          } else {
            this.notifyService.showError(res.message, 'Failed');
          }
        },
        error => {
          this.notifyService.showWarning('Something Went Wrong', 'Error');
        }
      );
    } else {
      this.notifyService.showWarning('Look For Red Messages & Admin Pin', 'Invalid Data');
    }
  }

  public decline() {
    this.activeModal.close(false);
  }

  ifChecked(id) {
    const ids = this.modalForm.controls.childIds.value;
    return !!ids.includes(id);
  }

  toggle(id) {
    let ids = this.modalForm.controls.childIds.value;
    if (ids.find(x => x === id) !== undefined) {
      ids = ids.filter(item => item !== id);
    } else {
      ids.push(id);
    }
    this.modalForm.patchValue({
      childIds: ids
    });
  }

}
