import {Component, Input, OnInit} from '@angular/core';
import {NgbActiveModal} from '@ng-bootstrap/ng-bootstrap';
import {DatePipe} from '@angular/common';
import {FormBuilder} from '@angular/forms';
import {NotificationService} from '../../../shared/service/notification.service';
import {CommonService} from '../../../shared/service/common.service';
import {NgxSpinnerService} from 'ngx-spinner';
import {Router} from '@angular/router';
import {environment} from '../../../../environments/environment';

export interface BackendDataModel {
  uniqueTransId: string;
  selectedSegment: SelectedSegmentModel[];
  autoRefund: boolean;
}

export interface SelectedSegmentModel {
  id: number;
  refundAmount: number;
  groupName: number;
}

@Component({
  selector: 'app-partial-refund',
  templateUrl: './partial-refund.component.html',
  styleUrls: ['./partial-refund.component.scss']
})

export class PartialRefundComponent implements OnInit {

  @Input() btnOkText: string;
  @Input() btnCancelText: string;
  @Input() ticketInfo: any;
  @Input() segmentByGroup: any;
  @Input() segmentInfo: any;
  @Input() passengerInfo: any;
  @Input() breakdownList: any;
  @Input() clientInfo: any;
  @Input() adtExists: any;
  @Input() infExists: any;
  @Input() cnnExists: any;
  @Input() chdExists: any;
  @Input() individualMarkup: any;
  @Input() penalty: any;
  @Input() totalPenalty: any;
  @Input() TotalPrice: any;
  @Input() totalAdditionalPrice: any;
  @Input() canceledSegmentList: any;

  selectedSegment: SelectedSegmentModel[] = [];
  autoRefund = true;
  showSegmentDetails = false;
  backendData: BackendDataModel;
  firstGroup: number;

  constructor(
    private activeModal: NgbActiveModal,
    private datePipe: DatePipe,
    private formBuilder: FormBuilder,
    private notifyService: NotificationService,
    private commonService: CommonService,
    private ngSpinner: NgxSpinnerService,
    private router: Router,
  ) {
  }

  ngOnInit(): void {
    console.log(this.passengerInfo);
    console.log(this.segmentByGroup);
    this.segmentByGroup.sort((a, b) => a.group.toString().localeCompare(b.group.toString()));
    this.firstGroup = this.segmentByGroup[0].group;
    this.prepareBackendData();
    //this.GetCanceledSegmentList(this.ticketInfo.uniqueTransID);
  }

  GetAirlineLogoSrc(code) {
    return 'https://tbbd-flight.s3.ap-southeast-1.amazonaws.com/airlines-logo/'
      + code + '.png';
  }

  public decline() {
    this.activeModal.close(false);
  }

  getJsonFromString(str, type) {
    return this.commonService.GetBaggageForTicketFromString(str, type);
  }

  SegmentSelected(id) {
    return this.selectedSegment.find(x => x.id === id) !== undefined;
  }

  SelectSegment(groupName, id) {
    const target = this.selectedSegment.find(x => x.id === id);
    const group = this.segmentByGroup.find(x => x.group === groupName);
    group.data.forEach(item => {
      if (target === undefined) {
        this.selectedSegment.push({
          id: item.id,
          refundAmount: 0,
          groupName: group.group
        });
      } else {
        this.selectedSegment.forEach((x, i) => {
          if (x.id === item.id) {
            this.selectedSegment.splice(i, 1);
          }
        });
      }
    });
    // this.SetRefundAmount();
    this.prepareBackendData();
  }

  showCheckBox(groupName, id) {
    const group = this.segmentByGroup.find(x => x.group === groupName);
    const data = group.data.sort((a, b) => a.id > b.id);
    return data[0].id === id;
  }

  getPassengerType(type): string {
    return this.commonService.getPassengerType(type, this.cnnExists, this.chdExists);
  }

  SelectAutoRefund() {
    this.autoRefund = !this.autoRefund;
    if (this.autoRefund === false) {
      this.selectedSegment.forEach(item => {
        item.refundAmount = 0;
      })
    }
    this.prepareBackendData();
  }

  prepareBackendData() {
    this.backendData = {
      autoRefund: this.autoRefund,
      selectedSegment: this.selectedSegment,
      uniqueTransId: this.ticketInfo.uniqueTransID,
    };
  }

  SetRefundAmount(group, event) {
    setTimeout(() => {
      const value = event.target.value;
      const selectedSegment = this.selectedSegment.filter(x => x.groupName === group);
      selectedSegment.forEach(item => {
        item.refundAmount = value < 0 ? 0 : Number(value);
        if (item.refundAmount === null || item.refundAmount === 0) {
          item.refundAmount = 0;
          try {
            (document.getElementById('refundAmount' + item.id) as HTMLInputElement).value = '0';
            (document.getElementById('refundAmount' + item.id) as HTMLInputElement).style.background = 'rgb(255,200,200)';
          } catch (e) {
          }
        } else {
          try {
            (document.getElementById('refundAmount' + item.id) as HTMLInputElement).value = Number(item.refundAmount).toString();
            (document.getElementById('refundAmount' + item.id) as HTMLInputElement).style.background = 'unset';
          } catch (e) {
          }
        }
      })
    }, 10);
    this.prepareBackendData();
  }

  submit() {
    this.commonService.postData(environment.partialRefund, this.backendData).subscribe((res: any) => {
      if (res.isSuccess === true) {
        this.notifyService.showSuccess(res.message, 'Success');
        this.activeModal.close(true);
      } else {
        this.notifyService.showError(res.message, 'Fail');
      }
    }, error => {
      this.notifyService.showError('Something Went Wrong', 'Error');
    });
  }

  dataValidityChecker() {
    let InvalidData = false;
    if (this.backendData.selectedSegment.length < 1) {
      this.notifyService.showWarning('Please select at least one segment', 'Segment Not Selected');
      InvalidData = true;
      return;
    }
    if (this.autoRefund) {
      this.selectedSegment.forEach((item, index) => {
        if (item.refundAmount === null || item.refundAmount <= 0) {
          InvalidData = true;
          this.notifyService.showWarning('Please Insert Refund Amount For Selected segments', 'Refund Amount Not Provided');
          try {
            (document.getElementById('refundAmount' + item.id) as HTMLInputElement).style.background = 'rgb(255,200,200)';
          } catch (e) {
          }
        } else if (InvalidData === false && index === this.selectedSegment.length - 1) {
          this.submit();
        }
      })
    } else if (InvalidData === false) {
      this.submit();
    }
  }

  // GetCanceledSegmentList(uniqueTransId) {
  //   this.commonService.getData(environment.canceledSegmentList + '?uniqueTransId=' + uniqueTransId)
  //     .subscribe((res: any) => {
  //       if (res.isSuccess === true) {
  //         this.canceledSegmentList = res.data;
  //       } else {
  //         this.notifyService.showError(res.message, 'Fail');
  //       }
  //     });
  // }

  AlreadyCancelled(id) {
    console.log(this.canceledSegmentList, 'csl')
    return this.canceledSegmentList.find(x => x.segmnetId === id) !== undefined;
  }
}

