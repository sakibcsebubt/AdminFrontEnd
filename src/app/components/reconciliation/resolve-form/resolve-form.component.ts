import { DatePipe } from '@angular/common';
import { Component, Input, OnInit } from '@angular/core';
import { NgbActiveModal, NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { CommonService } from 'src/app/shared/service/common.service';
import { NotificationService } from 'src/app/shared/service/notification.service';
import { SharedTicketDataService } from 'src/app/shared/service/shareTicketData.service';
import { environment } from 'src/environments/environment';

@Component({
  selector: 'app-resolve-form',
  templateUrl: './resolve-form.component.html',
  styleUrls: ['./resolve-form.component.scss']
})
export class ResolveFormComponent implements OnInit {

  constructor(private activeModal: NgbActiveModal,
    public commonService: CommonService,
    private notifyService: NotificationService,
    private sharedTicketDataService: SharedTicketDataService,
    private modalService: NgbModal,
    private datePipe: DatePipe
  ) { }
  public supplierId: number = null;
  public supplierName: string = '';
  public attachmnetName: string = '';
  public pnr: string = '';
  public ticketNumber: string = '';
  public remarks: string = '';
  public date: Date = null;
  public dateTo: Date = null;
  private adminPin = '';
  public inputPin = '';

  ngOnInit(): void {
    this.getUserAdminPin();
  }
  @Input() data: any;

  getUserAdminPin() {
    this.commonService.getData(environment.adminpinByUser).subscribe(
      (res: any) => {
        this.adminPin = res?.pin;
      },
      (error) => {
      }
    );
  }
  
  public decline() {
    this.activeModal.close(false);
  }
  onSubmit(data) {
    if((this.inputPin?.trim() === '') || this.inputPin?.trim() !== this.adminPin.trim()) {
      this.notifyService.showWarning('Invalid Admin Pin', 'Fail!');
      return;
    }
  
    const obj = {
      supplierId: data.supplierId,
      pnr: data.pnr,
      ticketNumber: data.ticketNumber,
      issueDateFrom: data.date,
      issueDateTo: data.dateTo,
      attachmnetName: data.attachmentName,
      remarks: this.remarks
    };
    console.log('Resolve Form Data: ', data);
    const url = data.missingType !== 2
      ? environment.resolveMismatchData 
      : environment.resolveSupplierMismatchData;
  
    this.commonService
      .postData(url, obj)
      .subscribe(
        (response: any) => {
          if (response.isSuccess === true) {
            const successMessage = `Confirm Reconciliation done for ${this.supplierName} From Date: ${this.date} to ${this.dateTo}`;
            this.notifyService.showSuccess(successMessage, 'Success!');
            this.activeModal.close(true);
          } else {
            this.notifyService.showWarning(response.message, 'Fail!');
          }
        },
        () => {
          this.notifyService.showWarning('Something Went Wrong', 'Fail!');
        }
      );
  }
    
}
