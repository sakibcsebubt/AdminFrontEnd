import {Injectable} from '@angular/core';
import {NgbModal} from '@ng-bootstrap/ng-bootstrap';
import {ConfirmationDialogComponent} from '../confirmation-dialog/confirmation-dialog.component';

@Injectable({
  providedIn: 'root'
})
export class ConfirmationService {

  constructor(private modalService: NgbModal) {
  }

  public confirm(
    dialogSize: 'sm' | 'lg' | 'md' = 'sm',
    title: string = '',
    message: string = '',
    btnOkText: string = 'OK',
    btnCancelText: string = 'Cancel',
    backgroundColor: string = 'white'
  ): Promise<boolean> {
    const modalRef = this.modalService.open(ConfirmationDialogComponent, {size: dialogSize});
    modalRef.componentInstance.title = title;
    modalRef.componentInstance.message = message;
    modalRef.componentInstance.btnOkText = btnOkText;
    modalRef.componentInstance.btnCancelText = btnCancelText;
    modalRef.componentInstance.backgroundColor = backgroundColor;
    return modalRef.result;
  }
}
