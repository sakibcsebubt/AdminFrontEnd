import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { CommonService } from 'src/app/shared/service/common.service';
import { environment } from 'src/environments/environment';
import { Router } from '@angular/router';
import { NotificationService } from 'src/app/shared/service/notification.service';
import { ModalDismissReasons, NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { NgxSpinnerService } from 'ngx-spinner';
import { ConfirmationService } from 'src/app/shared/service/confirmation.service';

@Component({
  selector: 'app-manualbooking-import',
  templateUrl: './manualbooking-import.component.html',
  styleUrls: ['./manualbooking-import.component.scss']
})
export class ManualbookingImportComponent implements OnInit {

  constructor(private ngSpinner: NgxSpinnerService,
    private commonService: CommonService,
    private notifyService: NotificationService,
    private modalService: NgbModal,
    private router: Router,
    private confirmationService: ConfirmationService,
    private formBuilder: FormBuilder
  ) {
    this.createManualImportBookingForm();
  }

  public ManualImportBookingForm: FormGroup;
  public pinForm: FormGroup;
  public fileName: string;
  public imageSrc: string;
  public closeResult: string;
  public apiInfoList;
  public subApiInfoList;
  public agentList: [];
  public agentsList: [];
  public agentid = 0;
  public passengerList = [];
  public FlightOnwardList = new Array();
  public FlightReturnList = new Array();
  public SegmentInfoList = [];
  public plattingCarrier = "";
  partialPaymentInfo: any;
  isPartialPaymentEligible: false;
  totalBaseBuying = 0;
  totalBaseSelling = 0;
  totalTax = 0;
  totalAit = 0;
  taxableAmount = 0;
  taxDiscount = 0;
  totalDiscount = 0;
  totalDiscountPer = 0;
  totalServiceCharge = 0;
  totalMarkupAmount = 0;
  totalGross = 0;
  totalSelling = 0;
  totalBuying = 0;
  totalAdditionalCollection = 0;
  isPartialPaymentDisable = false;
  erroMessage = '';
  public cabinClass: { key: string, value: number }[] = [
    { key: 'Economy', value: 1 },
    { key: 'Premium Economy', value: 2 },
    { key: 'Business', value: 3 },
    { key: 'First', value: 4 },
    { key: 'Premium First', value: 5 },
    { key: 'Unknown', value: 6 }
  ]
  public isEditCabin = false;

  public airlinePnr = [];
  public fareBreakdownList = [];
  public fareBreakdownListOriginal = [];
  public pnr = '';
  public uniqueTransID = null;
  public timeTicks = '';
  public importPNRRefCode = '';
  public journeyType = '';
  public status = '';
  public issueDate = '';
  public currentBalance = 0;
  public adminPin = '';
  claimedCommission = 0;
  markupComValue = 0;
  wishToTicket = false;
  public bookingRefNumber;
  public apiRefId;
  public passengerName;
  totalPrice = 0;
  isLeadPaxEnabled = false;
  secondarySupplierFlag = false;
  isTicketed = false;
  isRefundable = false;
  apiIdNew = 0;
  isEditBaggage: boolean = false;
  editPaxType: any;
  prevAgentMessage = null;
  bagPerPerson = [];

  public unitesType = [
    { id: 'Kg', name: 'Kg' },
    { id: 'Pcs', name: 'Pcs' },
  ];

  returnOfsplitBaggage: any;
  journeyTypeNumber: number;
  isSuccessfullyFetched = false;
  isEditPNR: boolean = false;
  fareDetailsColSpan = 13;
  totalPriceColSpan = 10

  public agent;
  public isValidClassAndRBD: boolean = true;

  ngOnInit(): void {
    this.isSuccessfullyFetched = false;
    this.getApiInfoList();
    this.getSubApiInfoList();
    this.agentInfoList();
    this.getUserAdminPin();
    this.createManualImportBookingForm();
    this.prevAgentMessage = null
    // this.onClickManualImportBooking();
  }

  createManualImportBookingForm() {
    this.ManualImportBookingForm = this.formBuilder.group({
      pnr: ['', [Validators.required]],
      apiCode: [''],
      agentId: [, [Validators.required]],
      isWithPayment: [true],
      remarks: [''],
      journeyType: [null],
      title: [null],
      firstName: [null],
      middleName: [null],
      lastName: [null],
      isTicketed: [false],
      ledPaxFullName: [''],
      apiSubCode: [''],
      isEditPNR: false,
      classType: [''],
      bookingCode: [''],
      discountPer: ['0.00'],
      discountAmount: ['0.00'],
      importPnrServiceCharge: ['0.00'],
      // importPnrAit: ['0.00'],
      importPnrMarkup: ['0.00'],
      taxableAmount: ['0.00'],
      taxDiscount: ['0.00'],
      selectedPaymentOption: ['full'],
    });

    this.pinForm = this.formBuilder.group({
      adminpin: ['', Validators.required]
    });
  }

  onClickManualImportBooking() {
    this.ManualImportBookingForm.patchValue({
      importPnrServiceCharge: '0.00',
      importPnrMarkup: '0.00',
      discountPer: '0.00',
      discountAmount: '0.00',
      taxableAmount: '0.00',
      taxDiscount: '0.00'
    });

    this.isEditPNR = false;
    
    this.ManualImportBookingForm.controls.agentId.reset();
    this.ManualImportBookingForm.controls.isTicketed.setValue(false);
    this.wishToTicket = false;
    this.totalPrice = 0;
    this.prevAgentMessage = null;
    const postData = {
      // pnr: 'BJDUMV',
      // apiCode: 'NovoAir',
      pnr: this.ManualImportBookingForm.controls.pnr.value,
      apiCode: this.ManualImportBookingForm.controls.apiCode.value,
      apiSubCode: this.ManualImportBookingForm.controls.apiSubCode.value,
      ledPaxFullName: this.ManualImportBookingForm.controls.ledPaxFullName.value,
    };

    this.clearExistingData();
    this.commonService.postData(environment.manualBookingByImport, postData)
      .subscribe((res: any) => {
        if (res.item1 != null) {
          if (res.item1.prevAgentInformation != null) {
            this.prevAgentMessage = "Current Agent for this PNR: " + res.item1.prevAgentInformation.Name + "(" + res.item1.prevAgentInformation.Code + ")";
            this.notifyService.showWarning(this.prevAgentMessage, 'Be aware!');
          }

          this.importPNRRefCode = res.item1.importPNRRefCode;
          this.isSuccessfullyFetched = true;
          this.passengerList = res.item1.passengerInfo ?? [];
          this.journeyTypeNumber = res.item1.journeyType;
          const journeyType = res.item1.journeyType === 1 ? 'One Way' : res.item1.journeyType === 2 ?
            'Round Trip' : res.item1.journeyType === 3 ? 'Multicity' : '';
          this.ManualImportBookingForm.controls.journeyType.setValue(journeyType);
          this.markupComValue = res.item1.markupComValue;
          this.claimedCommission = res.item1.claimedCommission;
          this.airlinePnr = res.item1.airlinePnr;
          this.pnr = res.item1.pnr.toUpperCase();
          this.issueDate = res.item1.issueDate;
          this.fareBreakdownList = res.item1.fareBreakdowns;
          this.fareBreakdownListOriginal = JSON.parse(JSON.stringify(this.fareBreakdownList));
          this.uniqueTransID = res.item2.uniqueTransID;
          this.timeTicks = res.item2.timeTicks;
          this.journeyType = journeyType;
          this.status = res.item1.status.toLowerCase() === 'ticketed' ? 'Confirmed' : res.item1.status;
          this.totalBaseBuying = res.item1.basePriceBuying;
          this.totalBaseSelling = res.item1.basePriceSelling;
          if (res.item1.status == 'Ticketed' || res.item1.status == 'Confirmed') {
            this.isTicketed = true;
          } else {
            this.isTicketed = false;
          }
          this.SegmentInfoList = res.item1.segmentInfos;
          this.bookingRefNumber = res.item1.bookingRef;
          this.apiRefId = res.item2.apiRef;
          this.isRefundable = res.item1.refundable;
          this.plattingCarrier = res.item1.platingCarrier;
          const adtList = res.item1.passengerInfo.filter(pax => pax.passengerType == 'ADT');
          if (adtList.length > 0)
            this.passengerName = adtList[0].nameElement;
          else
            this.passengerName = res.item1.passengerInfo[0].nameElement;
          // var tempRes001 = res.item1.fareBreakdowns.filter(fare => fare.passengerType == 'ADT')[0];
          res.item1.passengerInfo.forEach((pax) => {
            // var tempRes = res.item1.fareBreakdowns.filter(fare => fare.passengerType == pax.passengerType)[0];
            this.totalPrice += res.item1.fareBreakdowns.filter(fare => fare.passengerType == pax.passengerType)[0].totalPrice;
          });
          this.SegmentInfoList.forEach(x => {
            x.forEach(element => {
              element.bagPerPerson = this.splitBaggage(element.bagPerPerson);
              this.bagPerPerson.push(element.bagPerPerson);
            });
          });

          this.FlightOnwardList = [];
          this.FlightReturnList = [];

          var onWardSegments = [];
          var returnSegments = [];
          if (res.item1.journeyType === 1) {
            res.item1.segmentInfos.forEach(segments => {
              segments.forEach(segment => {
                onWardSegments.push(segment);
              })
            });
          } else if (res.item1.journeyType === 2) {
            res.item1.segmentInfos.forEach(segments => {
              segments.forEach(segment => {
                if (segment.group == 0) {
                  onWardSegments.push(segment);
                } else if (segment.group == 1) {
                  returnSegments.push(segment);
                }
              })
            });

          } else if (res.item1.journeyType === 3) {
            res.item1.segmentInfos.forEach(segments => {
              segments.forEach(segment => {
                onWardSegments.push(segment);
              })
            });
          }
          this.FlightOnwardList = onWardSegments;
          this.FlightReturnList = returnSegments;
          // this.ManualImportBookingForm.controls.isWithPayment.setValue(true);
          this.priceCalculation();
        } else {
          if (res.item2 !== null && res.item2 !== undefined)
            this.notifyService.showError(res.item2.message, 'Fail!');
          else
            this.notifyService.showError(res.message, 'Fail');
        }
      },
        () => {
          this.notifyService.showError('Something went wrong.', 'Error!');
        });
  }

  agentInfo(agentId) {
    this.commonService.getData(environment.agentInfo + '/' + agentId).subscribe(
      (response: any) => {
        this.agent = response;
      },
      error => {
        this.notifyService.showError('No Agent found', 'Please Try again!');
      }
    );
  }

  isAgentHaultStatus() {
    // this.agentInfo(this.ManualImportBookingForm.controls.agentId.value);
    this.commonService.getData(environment.agentInfo + '/' + this.ManualImportBookingForm.controls.agentId.value).subscribe(
      (response: any) => {
        this.agent = response;
        this.commonService.getData(environment.checkHaultStatusAgentinfo + '/' + this.agent.apiUserId).subscribe(
          (res: any) => {
            if (res.isHaultStatus) {
              this.confirmationService.confirm('md', 'Warning', 'This Agent Account is on Halt.', 'Proceed', 'Cancel', '#ffe6e6')
                .then((confirmed) => {
                  if (confirmed) {
                    this.saveImportedManualBookingInformation();
                  }
                })
            } else {
              this.saveImportedManualBookingInformation();
            }
          },
          (error) => {
            this.notifyService.showWarning('Agent not Checked..', 'Error!');
          }
        );
      },
      error => {
        this.notifyService.showError('No Agent found', 'Please Try again!');
      }
    );
  }

  saveImportedManualBookingInformation() {
    const isWithPayment = this.ManualImportBookingForm.controls.isWithPayment.value;
    const formPin = this.pinForm.controls.adminpin.value;

    this.SegmentInfoList.forEach(segs => {
      segs.forEach(seg => {
        if (seg.classType == 0 || seg.classType == null || seg.bookingCode == null || seg.bookingCode == '') {
          this.isValidClassAndRBD = false;
        }
      })
    });

    if (!this.isValidClassAndRBD) {
      this.notifyService.showWarning('Insert Correct Class Type and RBD', 'Fail!');
      this.isValidClassAndRBD = true;
    } else {
      if (formPin === this.adminPin) {
        this.saveInformation();
      } else {
        this.notifyService.showWarning('Invalid admin pin', 'Fail!');
      }
      this.modalService.dismissAll();
      this.pinForm.reset();
      this.isSuccessfullyFetched = false;
      //this.commonService.reloadPage();
    }
  }

  saveInformation() {
    this.prevAgentMessage = null;
    if (!this.isTicketed) {
      if (!this.ManualImportBookingForm.controls.isTicketed.value) {
        this.ManualImportBookingForm.controls.isWithPayment.setValue(false);
      }
    }

    let apiCode = this.ManualImportBookingForm.controls.apiCode.value;
    let apiSubCode = this.ManualImportBookingForm.controls.apiSubCode.value ?? "";
    const isPartialPayment = this.ManualImportBookingForm.controls.selectedPaymentOption.value == "partial";

    console.log('fblist'+this.fareBreakdownList)

    // if(isWithPayment && )
    const mbInfo = {
      bookingId: 0,
      agentId: this.ManualImportBookingForm.controls.agentId.value,
      apiCode: apiCode,
      apiSubCode: apiSubCode,
      flightInfo: {
        journeyType: this.journeyType,
        issueDate: this.issueDate,
        agentId: this.ManualImportBookingForm.controls.agentId.value,
        IsWithPayment: this.ManualImportBookingForm.controls.isWithPayment.value ?? false,
      },
      passengerInfoes: this.passengerList,
      segmentInfos: {
        flightOnward: this.FlightOnwardList,
        flightReturn: this.FlightReturnList,
      },

      fareBreakdownList: this.fareBreakdownList,
      platingCarrier: this.plattingCarrier,
      basePriceBuying: this.totalBaseBuying,
      basePriceSelling: this.totalBaseSelling,
      taxesBuying: this.totalTax,
      grossBuying: this.totalGross,
      totalPriceBuying: this.totalBuying,
      ait: this.totalAit,
      discount: this.totalDiscount,
      importPnrServiceCharge: this.totalServiceCharge,   
      taxableAmount: this.taxableAmount,
      taxDiscount: this.taxDiscount,
      importPnrMarkup: this.totalMarkupAmount,
      status: this.status,
      taxesSelling: this.totalTax,
      grossSelling: this.totalGross,
      totalPriceSelling: this.totalSelling,
      markupComValue: this.markupComValue,
      claimedCommission: this.claimedCommission,
      airlinePnr: this.airlinePnr[0],
      pnr: this.pnr.toUpperCase(),
      uniqueTransID: this.uniqueTransID,
      timeTicks: this.timeTicks,
      remarks: this.ManualImportBookingForm.controls.remarks.value,
      isTicketed: this.ManualImportBookingForm.controls.isTicketed.value,
      isPartialPayment: isPartialPayment,
      instantPay: isPartialPayment ? this.partialPaymentInfo?.instantPay ?? this.totalSelling : this.totalSelling,
      wishToTicket: this.wishToTicket
    };
    // this.baggageSplitedToJoined(mbInfo.segmentInfos.flightOWnward)

    mbInfo.segmentInfos.flightOnward.forEach(fos => {
      fos.bagPerPerson = this.baggageSplitedToJoined(fos.bagPerPerson);
    });

    mbInfo.segmentInfos.flightReturn.forEach(fr => {
      fr.bagPerPerson = this.baggageSplitedToJoined(fr.bagPerPerson);
    });
    var isTicketSuccess: boolean = false;
    this.commonService.postData(environment.manualBookingImport, mbInfo).subscribe(
      (res: any) => {
        if (res.isSuccess || res.isSavedInDB) {
          if (res.isSuccess) {
            this.notifyService.showSuccess(res.message, 'Thanks!');
            if (this.wishToTicket) {
              isTicketSuccess = this.tickedIt(apiCode, apiSubCode, res.tnxNumber ?? "");
            } else if (this.status.toLowerCase() == 'booked') {
              this.router.navigate(['/reports/airbooking/All']);
            } else {
              this.router.navigate(['/reports/airticketing/Manual']);
            }
          }
          if (res.isSavedInDB && this.wishToTicket && !isTicketSuccess)
            this.notifyService.showWarning(res.message, 'Fail!');
          // this.uniqueTransID = this.uniqueTransID;
        } else {
          this.ManualImportBookingForm.reset();
          this.notifyService.showWarning(res.message, 'Fail!');
          this.uniqueTransID = null;
          this.router.navigate(['/apis/manualbooking-import']);
        }
        this.ManualImportBookingForm.reset();
        this.uniqueTransID = null;
        this.modalService.dismissAll();

      },
      (error) => {
        this.uniqueTransID = null;
        this.ManualImportBookingForm.reset();
        this.notifyService.showError(error.error.Message, 'Error!');
        this.router.navigate(['/apis/manualbooking-import']);
      }
    );
    this.ManualImportBookingForm.controls.isEditPNR.setValue(false);

    // this.commonService.reloadPage();
    // this.ngOnInit();
  }

  tickedIt(apiCode: any, apiSubCode: any, TnxNumber: any) {
    const isPartialPayment = this.ManualImportBookingForm.controls.selectedPaymentOption.value == "partial";
    const importPnrTicket = {
      pnr: this.pnr.toUpperCase(),
      uniqueTransID: this.uniqueTransID,
      bookingRefNumber: this.bookingRefNumber,
      apiCode: apiCode,
      apiSubCode: apiSubCode,
      apiRefId: this.apiRefId,
      totalPrice: this.totalPrice,
      isPriceDeductionEnable: this.ManualImportBookingForm.controls.isWithPayment.value,
      passengerName: this.passengerName,
      importPNRRefCode: this.importPNRRefCode,
      IsPartialPayment: isPartialPayment,
      TnxNumber: TnxNumber
    }
    this.ManualImportBookingForm.reset();
    var message = '';
    var isSuccess: boolean = false;
    this.commonService.postData(environment.manualBookingTicket, importPnrTicket).subscribe(
      (res: any) => {
        message = res.item2.message;
        isSuccess = res.item2.isSuccess;
        if (res.item2.isSuccess) {
          this.notifyService.showSuccess(message, 'Thanks!');
          this.ManualImportBookingForm.reset();
          this.uniqueTransID = null;
          this.router.navigate(['/reports/airticketing/Manual']);
        } else {
          this.ManualImportBookingForm.reset();
          this.notifyService.showWarning(message, 'Fail!');
          this.router.navigate(['/apis/manualbooking-import']);
        }
      },
      () => {
        this.ManualImportBookingForm.reset();
        this.notifyService.showError(message, 'Error!');
        this.router.navigate(['/apis/manualbooking-import']);
      });
    return isSuccess;
  }

  getApiInfoList() {
    this.commonService.getData(environment.apiDrpodownListV2).subscribe(
      (res: any) => {
        this.apiInfoList = res;
        this.apiInfoList.push(
          {
            id: 0,
            code: 'SabreSharedPCCRef',
            name: 'SabreSharedPCC'
          },
          {
            id: 0,
            code: 'UApiGalileoSharedPCCRef',
            name: 'UApiGalileoSharedPCC'
          });
        this.subApiInfoList = this.apiInfoList;
      });
  }

  getSubApiInfoList() {
    this.commonService.getData(environment.apiDrpodownListV2).subscribe(
      (res: any) => {
        this.subApiInfoList = res;
      });
  }

  agentInfoList() {
    this.commonService.getData(environment.agentinfoDrpodownList).subscribe(
      (res: any) => {
        this.agentsList = res;
      },
      (error) => {
      }
    );
  }

  backToListPage() {
    this.router.navigate(['/apis/manualbooking-list']);
  }

  openAdminPinModal(content) {
    this.SegmentInfoList.forEach(segs => {
      segs.forEach(seg => {
        if (seg.classType == 0 || seg.classType == null || seg.bookingCode == null || seg.bookingCode == '') {
          this.isValidClassAndRBD = false;
        }
      })
    });

    if (!this.isValidClassAndRBD) {
      this.notifyService.showWarning('Insert Correct Class Type and RBD', 'Fail!');
      this.isValidClassAndRBD = true;
    } else {
      // this.validate();
      if (this.ManualImportBookingForm.controls.isTicketed.value) {
        if (this.ManualImportBookingForm.controls.agentId.value == null) {
          this.notifyService.showWarning('Please select Agent.', 'Fail!');
          return;
        }
      }
      this.modalService.open(content, { size: 'xxl', ariaLabelledBy: 'modal-basic-title' }).result.then(() => {
      }, () => {
      });
    }
  }

  getUserAdminPin() {
    this.commonService.getData(environment.adminpinByUser).subscribe(
      (res: any) => {
        this.adminPin = res.pin;
      });
  }

  clearExistingData() {
    this.passengerList = null;
    this.ManualImportBookingForm.controls.journeyType.setValue('');
    this.totalBaseBuying = 0;
    this.totalBaseSelling = 0;
    this.totalTax = 0;
    this.totalAit = 0;
    this.totalDiscount = 0;
    this.totalServiceCharge = 0;
    this.taxableAmount = 0;
    this.taxDiscount = 0;
    this.totalMarkupAmount = 0
    this.totalGross = 0;
    this.totalSelling = 0;
    this.totalBuying = 0;
    this.markupComValue = 0;
    this.claimedCommission = 0;
    this.airlinePnr = null;
    this.pnr = '';
    this.issueDate = '';
    this.fareBreakdownList = null;
    this.uniqueTransID = '';
    this.timeTicks = '';
    this.journeyType = '';
    this.status = '';

    this.SegmentInfoList = null;
    this.FlightOnwardList = null;
    this.FlightOnwardList = null;
    this.FlightReturnList = null;
  }

  getCabinType(type) {
    if (type === 1) {
      return 'Economy';
    } else if (type === 2) {
      return 'Premium Economy';
    } else if (type === 3) {
      return 'Business';
    } else if (type === 4) {
      return 'First';
    } else if (type === 5) {
      return 'Premium First';
    } else {
      return 'Unknown';
    }
  }

  splitBaggage(text) {
    var returnObj = [];
    const bagInfo = text.trim().split(',');
    bagInfo.forEach(item => {
      const val = item.trim().split(' ');
      const obj = {
        Type: val[0],
        Amount: val[1],
        Unit: val[2]
      };
      if (returnObj.find(x => x.Type === obj.Type) === undefined) {
        returnObj.push(obj);
      }
    });
    return returnObj;
  }

  baggageSplitedToJoined(bagPerPerson) {
    let strBag = "";
    for (let i = 0; i < bagPerPerson.length; i++) {
      var str = "";
      str += bagPerPerson[i]["Type"] + " ";
      str += bagPerPerson[i]["Amount"] + " ";
      str += bagPerPerson[i]["Unit"];
      bagPerPerson[i] = str;
    }
    ;
    return bagPerPerson.join(', ');
  }

  discountPercentage(type, val, i) {
    const target = this.fareBreakdownList.filter(x => x.passengerType === type);
    target.forEach(item => {
      if (!isNaN(Number(val)) && Number(val) < 100.0) {
        console.log("mark"+item.importPnrMarkup)
        item.discountPer = Number(val);
        item.discount = (item.basePrice + item.importPnrMarkup) * (val / 100);
      }
      else {
        if (!isNaN(Number(val)) && Number(val) >= 100.0) {
          this.notifyService.showWarning('Discount percentage Must Be Less Than 100%.', 'Ivalid!');
        }
        const discountAmount = document.getElementById("discountAmount_"+type+"_"+i) as HTMLInputElement;
        discountAmount.value = '0.00';

        const discountPer = document.getElementById("discountPer_"+type+"_"+i) as HTMLInputElement;
        discountPer.value = '0.00';

        item.discount = 0;
        item.discountPer = 0;    
      }
    });
    this.priceCalculation();
  }

  discountChange(type, val, i) {
    const target = this.fareBreakdownList.filter(x => x.passengerType === type);
    const originalTotal = this.fareBreakdownListOriginal.find(x => x.passengerType === type);
    target.forEach(item => {
      if (!isNaN(Number(val)) && Number(val) < item.basePrice) {
        item.discount = Number(val);
        item.discountPer = ((item.discount / item.basePrice) * 100).toFixed(2);
        item.totalPrice = item.basePrice + item.tax + item.ait + item.importPnrMarkup - item.discount - item.taxDiscount;
      }
      else {
        item.discount = 0;
        item.discountPer = 0;
        const discountAmount = document.getElementById("discountAmount_"+type+"_"+i) as HTMLInputElement;
        discountAmount.value = '0.00';

        const discountPer = document.getElementById("discountPer_"+type+"_"+i) as HTMLInputElement;
        discountPer.value = '0.00';

        if (!isNaN(Number(val)) && Number(val) >= item.basePrice) {
          this.notifyService.showWarning('Discount Must Be Less Than ' + item.basePrice, 'Invalid!');
        }
      }
    });
    this.priceCalculation();
  }

  serviceCharge(type, val, i) {
    const target = this.fareBreakdownList.filter(x => x.passengerType === type);
    target.forEach(item => {
      
      if (!isNaN(Number(val)) && Number(val) < item.basePrice) {
        item.importPnrServiceCharge = Number(val);
        item.totalPrice = item.basePrice + item.tax + item.ait + item.importPnrMarkup - item.discount - item.taxDiscount;
      }
      else {
        item.importPnrServiceCharge = 0;
        const importPnrServiceCharge = document.getElementById("importPnrServiceCharge_"+type+"_"+i) as HTMLInputElement;
        importPnrServiceCharge.value = '0.00';

        this.notifyService.showWarning('Service Charge Must Be Less Than ' + item.basePrice, 'Invalid!');
      }
    });
    this.priceCalculation();
  }

  aitChange(type, val, i) {
    const target = this.fareBreakdownList.filter(x => x.passengerType === type);
    target.forEach(item => {
      
      if (!isNaN(Number(val)) && Number(val) < item.basePrice) {
        item.ait= Number(val);
        console.log("aiit"+item.ait)
        item.totalPrice = item.basePrice + item.tax + item.ait + item.importPnrMarkup - item.discount - item.taxDiscount;
        
      }
      else {
        item.ait = 0;
        const importPnrAitInput = document.getElementById("importPnrAit_"+type+"_"+i) as HTMLInputElement;
        importPnrAitInput.value = '0.00';

        this.notifyService.showWarning('AIT Must Be Less Than ' + item.basePrice, 'Invalid!');
      }
    });
    this.priceCalculation();
  }

  taxableAmountChange(type, val, i) {
    const target = this.fareBreakdownList.filter(x => x.passengerType === type);
    target.forEach(item => {
      if(Number(val) >= Number(item.tax)){
        item.taxableAmount = 0;
        const importPnrTaxableAmount= document.getElementById("taxableAmount_"+type+"_"+i) as HTMLInputElement;
        importPnrTaxableAmount.value = '0.00';
        this.notifyService.showWarning('Taxable Amount Must Be Less Than ' + item.tax, 'Invalid!');
      }else{
        item.taxableAmount = Number(val);
        this.taxableAmount = Number(val);
      }
      if(Number(item.taxDiscount) > Number(item.taxableAmount)){
        item.taxDiscount = 0;
        const importPnrTaxDiscount= document.getElementById("taxDiscount_"+type+"_"+i) as HTMLInputElement;
        importPnrTaxDiscount.value = '0.00';

        this.notifyService.showWarning('Tax Discount Must Be Less Than ' + item.taxableAmount, 'Invalid!');
      }
    });
    this.priceCalculation();
  }

  taxDiscountChange(type, val, i) {
    const target = this.fareBreakdownList.filter(x => x.passengerType === type);
    target.forEach(item => {

      if(Number(val) > Number(item.taxableAmount)){
        item.taxDiscount = 0;
        const importPnrTaxDiscount= document.getElementById("taxDiscount_"+type+"_"+i) as HTMLInputElement;
        importPnrTaxDiscount.value = '0.00';

        this.notifyService.showWarning('Tax Discount Must Be Less Than ' + item.taxableAmount, 'Invalid!');
      }else{
        item.taxDiscount = Number(val);
        item.totalPrice = item.basePrice + item.tax + item.ait + item.importPnrMarkup - item.discount - item.taxDiscount;
      }
      
    });
    this.priceCalculation();
  }

  markupAmount(type, val, i) {
    const target = this.fareBreakdownList.filter(x => x.passengerType === type);
    target.forEach(item => {
      
      if (!isNaN(Number(val)) && Number(val) < item.basePrice) {
        item.importPnrMarkup = Number(val);
        item.totalPrice = item.basePrice + item.tax + item.ait + item.importPnrMarkup - item.discount - item.taxDiscount;
        console.log("dis"+item.discountPer)
        if (item && item.discountPer > 0) {
          item.discount = (item.basePrice + item.importPnrMarkup) * (item.discountPer / 100);
        }
      }
      else {
        item.importPnrMarkup = 0.00;
        const importPnrMarkup = document.getElementById("importPnrMarkup_"+type+"_"+i) as HTMLInputElement;
        importPnrMarkup.value = '0.00';
        
        this.notifyService.showWarning('Markup Must Be Less Than ' + item.basePrice, 'Invalid!');
      }
    });
    this.priceCalculation();
  }

  setTicket(paxFullName, val) {
    const target = this.passengerList.filter(x => x.nameElement.title + x.nameElement.firstName + x.nameElement.middleName + x.nameElement.lastName === paxFullName);
    target.forEach(item => {
      item.ticketNo = val.trim();
    });
  }

  priceCalculation() {
    this.totalTax = 0;
    this.totalAit = 0;
    this.totalDiscount = 0;
    this.totalDiscountPer = 0;
    this.totalServiceCharge = 0;
    this.taxDiscount = 0;
    this.totalMarkupAmount = 0;
    this.totalGross = 0;
    this.taxableAmount = 0
    this.totalSelling = 0;
    this.totalBuying = 0;
    this.totalAdditionalCollection = 0;

    this.fareBreakdownList.forEach(item => {
      this.totalTax += Number(item.tax * item.passengerCount);
      this.totalAit += Number(item.ait * item.passengerCount);
      this.totalDiscount += Number(item.discount * item.passengerCount);
      this.totalDiscountPer += Number(item.discountPer * item.passengerCount);
      this.totalServiceCharge += Number(item.importPnrServiceCharge * item.passengerCount);
      this.taxableAmount += Number(item.taxableAmount * item.passengerCount);
      this.taxDiscount += Number(item.taxDiscount * item.passengerCount);
      this.totalMarkupAmount += Number(item.importPnrMarkup * item.passengerCount);
      this.totalGross += Number((item.basePrice + item.tax) * item.passengerCount);
      this.totalAdditionalCollection += Number(item.additionalCollection * item.passengerCount);
      this.totalBuying += Number((item.basePrice + item.tax + item.ait) * item.passengerCount);

      console.log('pnrc'+item.basePrice)
      this.totalSelling += Number((item.basePrice + item.tax + item.ait + item.additionalCollection - item.discount + item.totalTaxCommission + item.importPnrMarkup - item.taxDiscount) * item.passengerCount);

      if (this.partialPaymentInfo?.isEligible) {
        this.partialPaymentInfo.instantPay = Math.floor((this.totalSelling * this.partialPaymentInfo.percentage) / 100.0).toFixed(2);
      }
    });
  }

  validate() {
    this.passengerList.forEach(passenger => {
      if (!(passenger.ticketNo.trim().length != 0)) {
        var fullName = "";
        if (passenger.nameElement.title.trim().length != 0)
          fullName += passenger.nameElement.title + ' ';
        if (passenger.nameElement.firstName.trim().length != 0)
          fullName += passenger.nameElement.firstName + ' ';
        if (passenger.nameElement.middleName.trim().length != 0)
          fullName += passenger.nameElement.middleName + ' ';
        if (passenger.nameElement.lastName.trim().length != 0)
          fullName += passenger.nameElement.lastName;
        this.notifyService.showWarning('Please provide ticket number for ' + fullName, 'Fail!');
        return;
      } else {

      }
    });
    if (this.ManualImportBookingForm.controls.agentId.value == null) {
      this.notifyService.showWarning('Please select Agent.', 'Fail!');
      return;
    }
  }

  isEmptyOrSpaces(str) {
    return str === null || str.match(/^ *$/) !== null;
  }

  paymentOptionHide() {
    this.wishToTicket = this.ManualImportBookingForm.controls.isTicketed.value;
    if (this.wishToTicket) {
      this.ManualImportBookingForm.controls.isWithPayment.setValue(true);
    } else {
      this.ManualImportBookingForm.controls.isWithPayment.setValue(false);
    }
  }

  editPnr() {
    this.isEditPNR = this.ManualImportBookingForm.controls.isEditPNR.value;
    console.log(10,this.isEditPNR)
    if (this.isEditPNR) {

      // console.log(10)
      // this.fareDetailsColSpan = 13;
      // this.totalPriceColSpan = 11
    } else {
      // console.log(11)
      // this.fareDetailsColSpan = 13;
      // this.totalPriceColSpan = 10
    }
  }

  editBaggage() {
    this.isEditBaggage = this.ManualImportBookingForm.controls.isEditBaggage.value;
  }

  leadPaxInputFieldShowHide(value) {
    if (value == 'USBangla') {
      this.isLeadPaxEnabled = true;
    } else
      this.isLeadPaxEnabled = false;
  }

  decisionBasedOnSupplier(value) {
    if (value == 'TravelMaster') {
      this.secondarySupplierFlag = true;
      this.subApiInfoList = this.subApiInfoList.filter(x => x.code != value)
    } else
      this.secondarySupplierFlag = false;
    if (this.secondarySupplierFlag) {
      this.leadPaxInputFieldShowHide(this.ManualImportBookingForm.controls.apiSubCode.value);
    } else
      this.leadPaxInputFieldShowHide(this.ManualImportBookingForm.controls.apiCode.value);

  }

  numSequence(n: number): Array<number> {
    return Array(n);
  }

  bagAmountChange(event, group, serial, paxIndex) {
    this.SegmentInfoList[group][serial].bagPerPerson[paxIndex].Amount = event;
    this.setFlights(this.SegmentInfoList);
  }

  bagUnitChange(event, group, serial, paxIndex) {
    this.SegmentInfoList[group][serial].bagPerPerson[paxIndex].Unit = event;
    this.setFlights(this.SegmentInfoList);
    let bagInfo = "";
    // this.SegmentInfoList[gIndex].data[sIndex].baggageInfo = bagInfo;
  }

  additionalColectionEdit(val, type) {
    const target = this.fareBreakdownList.filter(x => x.passengerType === type);
    target.forEach(item => {
      if (!isNaN(Number(val))) {
        item.additionalCollection = Number(val);
        // item.totalPrice += Number(val);
      } else {
        item.additionalCollection = 0;
      }
    });
    this.priceCalculation();
  }

  setFlights(segmentInfos) {
    this.FlightOnwardList = [];
    this.FlightReturnList = [];
    var onWardSegments = [];
    var returnSegments = [];
    if (this.journeyTypeNumber === 1) {
      segmentInfos.forEach(segments => {
        segments.forEach(segment => {
          onWardSegments.push(segment);
        })
      });
    } else if (this.journeyTypeNumber === 2) {
      segmentInfos.forEach(segments => {
        segments.forEach(segment => {
          if (segment.group == 0) {
            onWardSegments.push(segment);
            // this.splitBaggage(segment.bagPerPerson)
          } else if (segment.group == 1) {
            returnSegments.push(segment);
          }
        })
      });

    } else if (this.journeyTypeNumber === 3) {
      segmentInfos.forEach(segments => {
        segments.forEach(segment => {
          onWardSegments.push(segment);
        })
      });
    }
    this.FlightOnwardList = onWardSegments;
    this.FlightReturnList = returnSegments;
  }

  setClassType(value, data) {
    data.classType = value;
  }

  setBookingCode(value, data) {
    this.isEditCabin = true;
    data.bookingCode = value;
  }

  PnrUpper() {
    this.ManualImportBookingForm.patchValue({
      pnr: (this.ManualImportBookingForm.controls.pnr.value)?.toUpperCase()
    })
  }
  getPaymentInfoForAgent(agentId: number) {
    this.ManualImportBookingForm.controls.selectedPaymentOption.setValue("full");
    this.agentid = agentId;
    let postData = {
      agentId: agentId,
      segmentInfos: this.SegmentInfoList,
      Refundable: this.isRefundable ?? false,
      totalPriceSelling: this.totalSelling,
      UniqueTransId: this.uniqueTransID,
      plattingCarrier: this.plattingCarrier
    };
    // This is Commited Comment
    if (postData.agentId !== null && postData.agentId !== undefined)
      this.commonService.postData(environment.ImportPnr_GetPartialPaymentInfo_For_Agent, postData)
        .subscribe((res: any) => {
          if (res.isSuccess) {
            this.partialPaymentInfo = res.data;
            this.isPartialPaymentEligible = res.data.isEligible;
            this.isPartialPaymentDisable = false;
            this.erroMessage = '';
            if (this.isPartialPaymentEligible == false) {
              this.isPartialPaymentDisable = true;
              this.erroMessage = res.data.message;
            }
            this.priceCalculation();
          }
          else {
            this.isPartialPaymentDisable = true;
            this.erroMessage = res.message;
            this.isPartialPaymentEligible = false;
          }
        },
          error => {
            this.agentid = 0;
            this.notifyService.showError('Something went wrong.', 'Error!');
          });
  }

  setPaymentOption(flag: any) {
    if (flag == false) {
      this.ManualImportBookingForm.controls.selectedPaymentOption.setValue("Full");
      this.ManualImportBookingForm.controls.instantPay.setValue(this.totalSelling);
      this.partialPaymentInfo.reset();
    }
  }

}
