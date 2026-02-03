import { DatePipe } from '@angular/common';
import { Component, Input, OnInit, Output } from '@angular/core';
import { NgbActiveModal, NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { CommonService } from 'src/app/shared/service/common.service';
import { NotificationService } from 'src/app/shared/service/notification.service';
import { environment } from 'src/environments/environment';

@Component({
  selector: 'app-collect-comment',
  templateUrl: './collect-comment.component.html',
  styleUrls: ['./collect-comment.component.scss']
})
export class CollectCommentComponent implements OnInit {

  constructor(private activeModal: NgbActiveModal,
    public commonService: CommonService,
    private notifyService: NotificationService,
    private modalService: NgbModal,
    private datePipe: DatePipe
  ) { }

  private adminPin = '';
  public inputPin = '';
  public remarks = '';

  ngOnInit(): void {
    this.getUserAdminPin();
  }

  @Input() data: any;
  @Output() outputData: any;

  getUserAdminPin() {
    this.commonService.getData(environment.adminpinByUser).subscribe(
      (res: any) => {
        this.adminPin = res?.pin;
      },
      (error) => {
      }
    );
  }
  
  decline() {
    this.activeModal.close({ isSuccess: false, result: null });
  }

  onSubmit() {
    if((this.inputPin?.trim() === '') || this.inputPin?.trim() !== this.adminPin.trim()) {
      this.notifyService.showWarning('Invalid Admin Pin', 'Fail!');
      return;
    }

    if(this.remarks?.trim() === '') {
      this.notifyService.showWarning('Please Provide Remarks', 'Fail!');
      return;
    }

    this.activeModal.close({ isSuccess: true, result: this.remarks });
  }
}
