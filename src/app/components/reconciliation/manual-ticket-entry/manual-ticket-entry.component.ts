import { DatePipe } from "@angular/common";
import { Component, OnInit } from "@angular/core";
import { FormBuilder, FormGroup, Validators } from "@angular/forms";
import { Router } from "@angular/router";
import { NgbDateStruct, NgbModal } from "@ng-bootstrap/ng-bootstrap";
import { CommonService } from "src/app/shared/service/common.service";
import { ConfirmationService } from "src/app/shared/service/confirmation.service";
import { NotificationService } from "src/app/shared/service/notification.service";
import { environment } from "src/environments/environment";
import { BookingInfoModel } from "./bookingInfo";

@Component({
  selector: 'app-manual-ticket-entry',
  templateUrl: './manual-ticket-entry.component.html',
  styleUrls: ['./manual-ticket-entry.component.scss'],
})

export class ReconciliationManualTicketEntryComponent implements OnInit {
  public leadTicketId = 0;

  constructor(
    public commonService: CommonService,
    private router: Router,
    private notifyService: NotificationService,
    private formBuilder: FormBuilder,
    private modalService: NgbModal,
    private confirmationService: ConfirmationService,
    public datePipe: DatePipe
  ) {
    this.CreateFormInstance();
  }

  bookingInfoModel: BookingInfoModel =
    {
      bookingId: 0,
      agentId: 0,
      isPriceDeducted: false,
      totalPriceSelling: 0
    };

  supplierList: any[] = [];
  receivedData: any;
  public passengerInfoForm: FormGroup;
  public flightOnwardForm: FormGroup;
  public FlightReturnForm: FormGroup;
  public fareInfoForm: FormGroup;
  public SellingFareInfoForm: FormGroup;
  public basicInfoForm: FormGroup;
  public initialFareInfoForm: FormGroup;
  public pinForm: FormGroup;
  public passengerCurrentIndex = null;
  public currentPassenger = null;
  public bookingStepOneSellingPrice = 0;
  public bookingId: number;
  public bookingInfo;
  markupDiscountRowSpan = 0;
  public flightReturnShow: boolean;
  public isCollapsed = true;
  public isCollapsedTInfo = false;
  public isCollapsedOnward = true;
  public isCollapsedReturn = true;
  public isCollapsedFareBreakdown = true;
  public agentList = [];
  public nationalityList = [];
  public airlineList = [];
  public airportList = [];
  public passengerList = [];
  public passengerTempList = [];
  public FlightOnwardList = [];
  public FlightReturnList = [];
  public isFareBreakdownShow = false;
  public isADTExists = false;
  public isCNNExists = false;
  public isINFExists = false;
  public isCHDExists = false;
  public fareBreakdownList = [];
  public adminpin = '';
  public uniqueTransID = '';
  public isRefundable: boolean = false;
  public partialPaymentInfo: any;
  public isPartialPaymentEligible: boolean = false;
  public isPartialPaymentDisable: boolean = false;
  public totalSelling: number = 0;
  public segmentInfosList = [];
  erroMessage = '';
  markup = 0;
  commission = 0;
  public now = new Date();
  currentDate: NgbDateStruct = {
    year: this.now.getFullYear(),
    month: this.now.getMonth() + 1,
    day: this.now.getDate(),
  };
  public totalAit = 0;
  public totalAitOriginal = 0;
  public taxError = false;
  public agent;

  public journeyTypes = [
    { id: 'One Way', name: 'One Way' },
    { id: 'Round Trip', name: 'Round Trip' },
    { id: 'MultiCity', name: 'Multi City' },
  ];

  public genderTypes = [
    { id: 'Male', name: 'Male' },
    { id: 'Female', name: 'Female' },
  ];

  public classTypes = [
    { id: 'First', name: 'First Class' },
    { id: 'Business', name: 'Business Class' },
    { id: 'Economy', name: 'Economy Class' },
  ];

  public passengerTypes = [
    { id: 'ADT', name: 'Adult' },
    { id: 'CHD', name: 'child>=5' },
    { id: 'CNN', name: 'Child<5' },
    { id: 'INF', name: 'Infant' },
  ];

  public titles = [
    { id: 'Mr', name: 'Mr' },
    { id: 'Ms', name: 'Ms' },
    { id: 'Mrs', name: 'Mrs' },
    { id: 'Miss', name: 'Miss' },
    { id: 'Mstr', name: 'Mstr' },
  ];

  public unitesType = [
    { id: 'Kg', name: 'Kg' },
    { id: 'Pcs', name: 'Pcs' },
  ];

  ngOnInit(): void {
    this.initPassengerInfoList();
    this.getAirlineList();
    this.getAriPortList();
    this.getNationalityList();
    this.getUserAdminPin();
    this.InitFairBreakDownList();
    this.taxError = false;
    this.getAgentList();
    this.initFlightInfoList();
  }

  initFlightInfoList() {
    if (this.receivedData.routes !== null || this.receivedData.routes !== undefined || this.receivedData.routes !== '') {
      const route = this.receivedData.routes;
      const [origin, destination] = route.split(">");

      const flightOnwardInfo = {
        airline: '',
        flightNumber: '',
        origin: origin,
        destination: destination,
        depature: '',
        arrival: '',
        airlinePnr: '',
        cabinClass: '',
        bookingCode: '',
        journeyType: this.basicInfoForm.controls.journeyType.value,
        groupName: '0',
        serialNo: 1,
        travelTime: '',
        bagperPerson: '',
        flightType: ''
      };

      this.FlightOnwardList.push(flightOnwardInfo);
    }
  }
  initPassengerInfoList() {
    this.receivedData = JSON.parse(localStorage.getItem('ticketData'));
    if (this.receivedData !== undefined || this.receivedData !== null) {
      this.pushInitialPassenger(this.receivedData);
      this.setJourneyType(this.receivedData);
    }
  }

  setJourneyType(receivedData: any){
    let journeyType = '';
  switch (receivedData.tripType) {
    case 'RT':
      journeyType = 'Round Trip';
      break;
    case 'OW':
      journeyType = 'One Way';
      break;
    case 'MC':
      journeyType = 'Multi City';
      break;
    default:
      journeyType = '';
  }

  this.basicInfoForm.controls.journeyType.setValue(journeyType);
  }

  InitFairBreakDownList() {
    this.fareBreakdownList = [
      {
        passengerType: 'ADT',
        passengerCount: 0,
        basePrice: 0,
        tax: 0,
        gross: 0,
        ait: 0,
        otherFee: 0,
        discount: 0,
        totalPrice: 0,
      },
      {
        passengerType: 'CNN',
        passengerCount: 0,
        basePrice: 0,
        tax: 0,
        gross: 0,
        ait: 0,
        otherFee: 0,
        discount: 0,
        totalPrice: 0,
      },
      {
        passengerType: 'INF',
        passengerCount: 0,
        basePrice: 0,
        tax: 0,
        gross: 0,
        ait: 0,
        otherFee: 0,
        discount: 0,
        totalPrice: 0,
      },
      {
        passengerType: 'CHD',
        passengerCount: 0,
        basePrice: 0,
        tax: 0,
        gross: 0,
        ait: 0,
        otherFee: 0,
        discount: 0,
        totalPrice: 0,
      },
    ];
  }

  CreateFormInstance() {
    this.passengerInfoForm = this.formBuilder.group({
      id: [0],
      title: ['Mr', [Validators.required]],
      firstName: ['', [Validators.required]],
      lastName: ['', [Validators.required]],
      passportNo: [''],
      contactNo: ['', Validators.pattern('[- +()0-9]{9,}')],
      gender: [null, [Validators.required]],
      ticketNumbers: ['', [Validators.required]],
      gdspnr: [''],
      email: [
        '',
        Validators.compose([
          Validators.pattern(
            '^[a-zA-Z0-9_\\.-]+@([a-zA-Z0-9-]+\\.)+[a-zA-Z]{2,6}$'
          ),
        ]),
      ],
      passengerType: ['ADT', [Validators.required]],
      dateOfBirth: [null, [Validators.required]],
      nationality: ['BD', [Validators.required]],
    });

    this.flightOnwardForm = this.formBuilder.group({
      airlineId: [null, [Validators.required]],
      flightNo: ['', [Validators.required]],
      source: [null, [Validators.required]],
      destination: [null, [Validators.required]],
      depature: [null, [Validators.required]],
      arrival: ['', [Validators.required]],
      airlinePnr: ['', [Validators.required]],
      classTypeId: [null, [Validators.required]],
      bagperPersonAdult: [''],
      bagperPersonClild: [''],
      bagperPersonInfant: [''],
      bagperPersonChd: [''],
      unite: [null, [Validators.required]],
      flightHour: [0, [Validators.required]],
      flightMin: [0, [Validators.required]],
      bookingCode: [
        '',
        Validators.compose([
          Validators.required,
          Validators.maxLength(2),
          Validators.pattern('^[A-Z]*$'),
        ]),
      ],
    });

    this.FlightReturnForm = this.formBuilder.group({
      airlineId: [null, [Validators.required]],
      flightNo: ['', [Validators.required]],
      source: [null, [Validators.required]],
      destination: [null, [Validators.required]],
      depature: [null, [Validators.required]],
      arrival: ['', [Validators.required]],
      airlinePnr: ['', [Validators.required]],
      classTypeId: [null, [Validators.required]],
      bagperPersonAdult: [''],
      bagperPersonClild: [''],
      bagperPersonInfant: [''],
      bagperPersonChd: [''],
      unite: [null, [Validators.required]],
      flightHour: [0, [Validators.required]],
      flightMin: [0, [Validators.required]],
      bookingCode: [
        '',
        Validators.compose([
          Validators.required,
          Validators.maxLength(2),
          Validators.pattern('^[A-Z]*$'),
        ]),
      ],
    });

    this.basicInfoForm = this.formBuilder.group({
      journeyType: ['One Way', [Validators.required]],
      issueDate: [''],
      agentId: [],
      commOrMarkup: [true],
      flatOrPercent: [true],
      calculativeAmount: [],
      supplierId: [],
    });

    this.initialFareInfoForm = this.formBuilder.group({
      baseFare: [''],
      tax: [''],
      gross: [''],
      ait: [0],
      otherFee: [''],
      discount: [''],
      totalFare: [''],
    });

    this.fareInfoForm = this.formBuilder.group({
      baseFare: [''],
      tax: [''],
      gross: [''],
      ait: [0],
      otherFee: [''],
      discount: [''],
      markup: [''],
      totalFare: [''],
    });

    this.SellingFareInfoForm = this.formBuilder.group({
      baseFare: [''],
      tax: [''],
      gross: [''],
      ait: [0],
      otherFee: [''],
      discount: [''],
      markup: [''],
      totalFare: [''],
      isWithPayment: [true],
      remarks: ['', [Validators.required]],
      isPartialPayment: [false],
      selectedPaymentOption: ['full'],
    });

    this.pinForm = this.formBuilder.group({
      adminpin: ['', Validators.required],
    });
  }

  saveManualBookingInformation() {
    this.saveInformation();
    this.pinForm.reset();
    this.modalService.dismissAll();
  }

  isInRange(value, min, max) {
    return (value - min) * (value - max) <= 0;
  }

  checkFlightType(origin, Designation, type): any {
    this.commonService
      .getData(environment.GetFlightTypebyOAirportAndDAirport + '/' + origin + '/' + Designation)
      .subscribe((res: any) => {
        console.log("res data", res)
        if (res.isSuccess) {
          if (type == 1) {
            this.onFlightOnwardAdd(res.data)
          }
          if (type == 2) {
            this.onFlightReturnAdd(res.data)
          }
        }
      });
  }

  saveInformation() {
    const isPartialPayment = this.SellingFareInfoForm.controls.selectedPaymentOption.value == "partial";
    const mbInfo = {
      bookingId: this.bookingInfoModel.bookingId,
      pnr: this.bookingInfo?.pnr,
      flightInfo: {
        journeyType: this.basicInfoForm.controls.journeyType.value,
        issueDate: this.receivedData.tkT_IssueDate,
        agentId: this.bookingInfoModel.agentId,
        isWithPayment: this.SellingFareInfoForm.controls.isWithPayment.value,
      },
      passengerInfoes: this.passengerList,
      segmentInfos: {
        flightOnward: this.FlightOnwardList,
        flightReturn: this.FlightReturnList,
      },
      fareBreakdownList: this.fareBreakdownList,
      basePriceBuying: this.fareInfoForm.controls.baseFare.value,
      taxesBuying: this.fareInfoForm.controls.tax.value,
      grossBuying: this.fareInfoForm.controls.gross.value,
      totalPriceBuying: this.fareInfoForm.controls.totalFare.value,
      ait: this.fareInfoForm.controls.ait.value,

      basePriceSelling: this.SellingFareInfoForm.controls.baseFare.value,
      taxesSelling: this.SellingFareInfoForm.controls.tax.value,
      grossSelling: this.SellingFareInfoForm.controls.gross.value,
      totalPriceSelling: this.SellingFareInfoForm.controls.totalFare.value,
      remarks: this.SellingFareInfoForm.controls.remarks.value,
      isMarkup: this.basicInfoForm.controls.commOrMarkup.value,
      IsFlat: this.basicInfoForm.controls.flatOrPercent.value,
      markupComValue:
        this.markup > 0
          ? this.markup
          : this.commission < 0
            ? this.commission
            : 0,
      leadPaxTicketId: this.leadTicketId,
      isPartialPayment: isPartialPayment,
      instantPay: isPartialPayment ? this.partialPaymentInfo?.instantPay ?? this.totalSelling : this.totalSelling,
      agentId: this.bookingInfoModel.agentId
    };

    this.commonService.postData(environment.manualBooking, mbInfo).subscribe(
      (res: any) => {
        if (res.isSuccess === true) {
          this.notifyService.showSuccess(res.message, 'Success!');
          localStorage.removeItem('ticketData');
          window.open('/reports/ticketdetails-cancel/' + this.bookingInfo.uniqueTransID + '/' + 'Issued', '_blank');
        } else {
          this.notifyService.showWarning(res.message, 'Error!');
        }
      },
      (error) => {
        console.log(error);
        this.modalService.dismissAll();
        this.notifyService.showWarning('Something Went Wrong', 'Error!');
      }
    );
    this.modalService.dismissAll();
  }

  onPassengerAdd() {
    console.log('Passenger List: ', this.passengerList);
    const existing = this.passengerList.find(
      (x) => x.passportNo === this.passengerInfoForm.controls.passportNo.value
    );
    if (
      existing === undefined ||
      existing?.passportNo === undefined ||
      existing?.passportNo === null ||
      existing?.passportNo?.trim() === ''
    ) {
      if (this.passengerCurrentIndex !== null) {
        this.passengerList[this.passengerCurrentIndex].nameElement.title =
          this.passengerInfoForm.controls.title.value;
        this.passengerList[this.passengerCurrentIndex].nameElement.firstName =
          this.passengerInfoForm.controls.firstName.value;
        this.passengerList[this.passengerCurrentIndex].nameElement.lastName =
          this.passengerInfoForm.controls.lastName.value;
        this.passengerList[this.passengerCurrentIndex].contactInfo.phone =
          this.passengerInfoForm.controls.contactNo.value;
        this.passengerList[this.passengerCurrentIndex].passportNo =
          this.passengerInfoForm.controls.passportNo.value;
        this.passengerList[this.passengerCurrentIndex].gender =
          this.passengerInfoForm.controls.gender.value;
        this.passengerList[this.passengerCurrentIndex].ticketNumbers =
          this.passengerInfoForm.controls.ticketNumbers.value;
        this.passengerList[this.passengerCurrentIndex].passengerType =
          this.passengerInfoForm.controls.passengerType.value;
        this.passengerList[this.passengerCurrentIndex].nationality =
          this.passengerInfoForm.controls.nationality.value;
        this.passengerList[this.passengerCurrentIndex].contactInfo.email =
          this.passengerInfoForm.controls.email.value;
        this.passengerList[this.passengerCurrentIndex].dateOfBirth =
          this.passengerInfoForm.controls.dateOfBirth.value;
        this.passengerList[this.passengerCurrentIndex].pnr =
          this.bookingInfo?.pnr;
      } else {
        const passengerInfo = {
          id: 0,
          pnr: this.bookingInfo?.pnr,
          ticketId: 0,
          ticketNumbers: this.passengerInfoForm.controls.ticketNumbers.value,
          passengerType: this.passengerInfoForm.controls.passengerType.value,
          gender: this.passengerInfoForm.controls.gender.value,
          passportNo: this.passengerInfoForm.controls.passportNo.value,
          dateOfBirth: this.passengerInfoForm.controls.dateOfBirth.value,
          passengerKey: '0',
          isLeadPassenger: false,
          isWheelchair: false,
          nationality: this.passengerInfoForm.controls.nationality.value,
          meal: null,
          nameElement: {
            title: this.passengerInfoForm.controls.title.value,
            firstName: this.passengerInfoForm.controls.firstName.value,
            lastName: this.passengerInfoForm.controls.lastName.value,
            middleName: '',
          },
          contactInfo: {
            email: this.passengerInfoForm.controls.email.value,
            phone: this.passengerInfoForm.controls.contactNo.value,
            phoneCountryCode: '',
            countryCode: '',
            cityName: '',
          },
          documentInfo: {
            documentType: '',
            documentNumber: '',
            expireDate: '',
            frequentFlyerNumber: '',
            issuingCountry: '',
            nationality: this.passengerInfoForm.controls.nationality.value,
          },
        };
        this.passengerList.push(passengerInfo);
        this.passengerTempList.push(passengerInfo);
      }
      this.addFareBreakdown();
      this.modalService.dismissAll();
      this.passengerInfoForm.reset();
    } else {
      this.notifyService.showWarning('Duplicate Passport No', 'Invalid Data');
    }
  }

  onFlightOnwardAdd(OnwardFlightType) {
    const unitToSet = this.flightOnwardForm.controls.unite.value;
    let bagInfo = `[`;
    if (this.isADTExists) {
      bagInfo += `{"Units":"${unitToSet}", "Amount":${this.flightOnwardForm.controls.bagperPersonAdult.value},"PassengerTypeCode":"ADT"}`;
    }
    if (this.isCNNExists || this.isCHDExists) {
      if (this.isADTExists) {
        bagInfo += `,`;
      }
      bagInfo += `{"Units":"${unitToSet}", "Amount":${this.flightOnwardForm.controls.bagperPersonClild.value},"PassengerTypeCode":"CNN"}`;
    }
    if (this.isINFExists) {
      if (this.isCNNExists || this.isCHDExists || this.isADTExists) {
        bagInfo += `,`;
      }
      bagInfo += `{"Units":"${unitToSet}", "Amount":${this.flightOnwardForm.controls.bagperPersonInfant.value},"PassengerTypeCode":"INF"}`;
    }
    bagInfo += `]`;

    const flightOnwardInfo = {
      airline: this.flightOnwardForm.controls.airlineId.value,
      flightNumber: this.flightOnwardForm.controls.flightNo.value,
      origin: this.flightOnwardForm.controls.source.value,
      destination: this.flightOnwardForm.controls.destination.value,
      depature: this.flightOnwardForm.controls.depature.value,
      arrival: this.flightOnwardForm.controls.arrival.value,
      airlinePnr: this.flightOnwardForm.controls.airlinePnr.value,
      cabinClass: this.flightOnwardForm.controls.classTypeId.value,
      bookingCode: this.flightOnwardForm.controls.bookingCode.value,
      journeyType: this.basicInfoForm.controls.journeyType.value,
      groupName: '0',
      serialNo: this.FlightReturnList.length + 1,
      travelTime:
        this.flightOnwardForm.controls.flightHour.value +
        'h ' +
        this.flightOnwardForm.controls.flightMin.value +
        'm',
      bagperPerson: bagInfo,
      flightType: OnwardFlightType
    };

    if (new Date(flightOnwardInfo.depature) >= new Date(flightOnwardInfo.arrival)) {
      this.notifyService.showWarning('Departure Date Can Not Be Greater Or Equal To Arrival Date', 'Invalid Date');
    }
    else {
      if (flightOnwardInfo.origin === flightOnwardInfo.destination) {
        this.notifyService.showWarning(
          'Your Origin And Destination Is Same. Please Chose Another',
          "Wise Man's Observation"
        );
      } else {
        this.FlightOnwardList.push(flightOnwardInfo);
        this.getPaymentInfoForAgent(this.FlightOnwardList);
        this.flightOnwardForm.reset();
        this.modalService.dismissAll();
      }
    }
  }

  onFlightReturnAdd(returnFlightType) {
    const unitToSet = this.FlightReturnForm.controls.unite.value;
    let bagInfo = `[`;
    if (this.isADTExists) {
      bagInfo += `{"Units":"${unitToSet}", "Amount":${this.FlightReturnForm.controls.bagperPersonAdult.value},"PassengerTypeCode":"ADT"}`;
    }
    if (this.isCNNExists || this.isCHDExists) {
      if (this.isADTExists) {
        bagInfo += `,`;
      }
      bagInfo += `{"Units":"${unitToSet}", "Amount":${this.FlightReturnForm.controls.bagperPersonClild.value},"PassengerTypeCode":"CNN"}`;
    }
    if (this.isINFExists) {
      if (this.isCNNExists || this.isCHDExists || this.isADTExists) {
        bagInfo += `,`;
      }
      bagInfo += `{"Units":"${unitToSet}", "Amount":${this.FlightReturnForm.controls.bagperPersonInfant.value},"PassengerTypeCode":"INF"}`;
    }
    bagInfo += `]`;

    const flightReturnInfo = {
      airline: this.FlightReturnForm.controls.airlineId.value,
      flightNumber: this.FlightReturnForm.controls.flightNo.value,
      origin: this.FlightReturnForm.controls.source.value,
      destination: this.FlightReturnForm.controls.destination.value,
      depature: this.FlightReturnForm.controls.depature.value,
      arrival: this.FlightReturnForm.controls.arrival.value,
      airlinePnr: this.FlightReturnForm.controls.airlinePnr.value,
      cabinClass: this.FlightReturnForm.controls.classTypeId.value,
      bookingCode: this.FlightReturnForm.controls.bookingCode.value,
      journeyType: this.basicInfoForm.controls.journeyType.value,
      groupName: '1',
      serialNo: this.FlightReturnList.length + 1,
      travelTime:
        this.FlightReturnForm.controls.flightHour.value +
        'h ' +
        this.FlightReturnForm.controls.flightMin.value +
        'm',
      bagperPerson: bagInfo,
      flightType: returnFlightType
    };

    var depatureDate = new Date(flightReturnInfo.depature).getFullYear() + "-" + (new Date(flightReturnInfo.depature).getMonth() + 1) + "-" + new Date(flightReturnInfo.depature).getDate();
    var arrivalDate = new Date(flightReturnInfo.arrival).getFullYear() + "-" + (new Date(flightReturnInfo.arrival).getMonth() + 1) + "-" + new Date(flightReturnInfo.arrival).getDate();

    if (new Date(flightReturnInfo.depature) >= new Date(flightReturnInfo.arrival)) {
      this.notifyService.showWarning('Departure Date Can Not Be Greater Or Equal To Arrival Date', 'Invalid Date');

    } else {

      if (flightReturnInfo.origin === flightReturnInfo.destination) {
        this.notifyService.showWarning(
          'Your Origin And Destination Is Same. Please Chose Another',
          "Wise Man's Observation"
        );
      } else {
        this.FlightReturnList.push(flightReturnInfo);
        this.getPaymentInfoForAgent(this.FlightReturnList);
        this.FlightReturnForm.reset();
        this.modalService.dismissAll();
      }
    }
  }

  onPassengerRemove(i) {
    this.passengerList.splice(i, 1);
    this.addFareBreakdown();
  }

  onFlightOnwardRemove(i) {
    this.FlightOnwardList.splice(i, 1);
    this.segmentInfosList.pop();
  }

  onFlightReturnRemove(i) {
    this.FlightReturnList.splice(i, 1);
    this.segmentInfosList.pop();
  }

  changeJourneyType(event) {
    this.flightReturnShow = event === 'Round Trip';
  }

  changeAgentType(event) {
    this.bookingInfoModel.agentId = this.basicInfoForm.get('agentId')?.value || 0;
    console.log('Booking Model: ', this.bookingInfoModel);
  }

  changeTotalSp(event) {
    this.bookingInfoModel.totalPriceSelling = this.SellingFareInfoForm.controls.totalFare.value || 0;
  }

  getAirlineList() {
    this.commonService
      .getData(environment.airlineListDropdown)
      .subscribe((res: any) => {
        this.airlineList = res;
      });
  }

  getAriPortList() {
    this.commonService
      .getData(environment.AirportsDropdown)
      .subscribe((res: any) => {
        this.airportList = res;
      });
  }

  getNationalityList() {
    this.commonService
      .getData(environment.countryDrpodownList)
      .subscribe((res: any) => {
        this.nationalityList = res;
      });
  }

  openPassenger(content, data, i) {
    console.log('Current Passenger Data: ', data);
    this.currentPassenger = data;
    this.passengerCurrentIndex = i;

    this.passengerInfoForm.reset();
    this.passengerInfoForm.patchValue({
      dateOfBirth: null,
      nationality: 'BD',
    });

    if (data !== null && i === 0) {
      this.passengerTypes = [
        { id: 'ADT', name: 'Adult' },
        { id: 'CHD', name: 'child>=5' },
        { id: 'CNN', name: 'Child<5' },
      ];
    } else {
      this.passengerTypes = [
        { id: 'ADT', name: 'Adult' },
        { id: 'CHD', name: 'child>=5' },
        { id: 'CNN', name: 'Child<5' },
        { id: 'INF', name: 'Infant' },
      ];
    }

    if (data != null && i != null) {
      this.passengerInfoForm.controls.id.setValue(data ? 0 : data.id);
      this.passengerInfoForm.controls.firstName.setValue(
        data.nameElement.firstName
      );
      this.passengerInfoForm.controls.lastName.setValue(
        data.nameElement.lastName
      );
      this.passengerInfoForm.controls.title.setValue(data.nameElement.title);
      this.passengerInfoForm.controls.passportNo.setValue(data.passportNo);
      this.passengerInfoForm.controls.contactNo.setValue(
        data.contactInfo.phone
      );
      this.passengerInfoForm.controls.gender.setValue(
        data.gender === '' ? null : data.gender
      );
      this.passengerInfoForm.controls.ticketNumbers.setValue(
        data.ticketNumbers
      );
      this.passengerInfoForm.controls.passengerType.setValue(
        data.passengerType
      );
      this.passengerInfoForm.controls.dateOfBirth.setValue(data.dateOfBirth);
      this.passengerInfoForm.controls.email.setValue(data.contactInfo.email);
      this.passengerInfoForm.controls.nationality.setValue(
        data.nationality === ''
          ? 'BD'
          : data.nationality === undefined
            ? 'BD'
            : data.nationality === null
              ? 'BD'
              : data.nationality
      );
    }

    this.modalService
      .open(content, { size: 'xl', backdrop: 'static', scrollable: true })
      .result.then(
        () => { },
        () => { }
      );
  }

  openOnward(content, data, index) {
    this.flightOnwardForm.reset();
    this.flightOnwardForm.controls.airlinePnr.setValue(this.bookingInfo?.pnr);





    this.modalService
      .open(content, { size: 'xl', backdrop: 'static', scrollable: true })
      .result.then(
        () => { },
        () => { }
      );
  }

  openReturn(content) {
    this.FlightReturnForm.reset();
    this.FlightReturnForm.controls.airlinePnr.setValue(this.bookingInfo?.pnr);
    this.modalService
      .open(content, { size: 'xl', backdrop: 'static', scrollable: true })
      .result.then(
        () => { },
        () => { }
      );
  }

  getManualBookingByBookingId(bookingId: number) {
    this.commonService
      .getData(environment.manualBookingGetById + '/' + bookingId)
      .subscribe((res: any) => {
        this.bookingInfo = res;
        this.bookingStepOneSellingPrice = res.totalPriceSelling;
        this.uniqueTransID = res.uniqueTransID;
        this.passengerInfosByIds(res.passengerInfoIDs, res.uniqueTransID);
      });
  }

  passengerInfosByIds(ids, uniqueTransID) {
    this.commonService
      .getData(environment.getByPassengerById + '/' + ids + '/' + uniqueTransID)
      .subscribe((res: any) => {
        console.log('Passenger Info: ', res);
        this.passengerList[0].ticketId = res.ticketId;
        this.saveManualBookingInformation();
      });
  }

  addFareBreakdown() {
    this.isCollapsedFareBreakdown = false;
    this.fareBreakdownList[0].passengerCount = 0;
    this.fareBreakdownList[1].passengerCount = 0;
    this.fareBreakdownList[2].passengerCount = 0;
    this.fareBreakdownList[3].passengerCount = 0;
    this.isADTExists =
      this.isCNNExists =
      this.isINFExists =
      this.isCHDExists =
      false;
    this.markupDiscountRowSpan = 0;
    this.passengerList.forEach((item) => {
      if (item.passengerType === 'ADT') {
        this.isADTExists = true;
        this.markupDiscountRowSpan += 1;
        this.fareBreakdownList[0].passengerCount += 1;
      }
      if (item.passengerType === 'CHD') {
        this.isCHDExists = true;
        this.markupDiscountRowSpan += 1;
        this.fareBreakdownList[3].passengerCount += 1;
      }
      if (item.passengerType === 'CNN') {
        this.isCNNExists = true;
        this.markupDiscountRowSpan += 1;
        this.fareBreakdownList[1].passengerCount += 1;
      }
      if (item.passengerType === 'INF') {
        this.isINFExists = true;
        this.markupDiscountRowSpan += 1;
        this.fareBreakdownList[2].passengerCount += 1;
      }
    });

    if (
      this.isADTExists ||
      this.isCNNExists ||
      this.isCHDExists ||
      this.isINFExists
    ) {
      this.isFareBreakdownShow = true;
      if (!this.isADTExists) {
        this.fareBreakdownList[0].passengerCount = 0;
        this.fareBreakdownList[0].basePrice = 0;
        this.fareBreakdownList[0].tax = 0;
        this.fareBreakdownList[0].gross = 0;
        this.fareBreakdownList[0].ait = 0;
        this.fareBreakdownList[0].otherFee = 0;
        this.fareBreakdownList[0].discount = 0;
        this.fareBreakdownList[0].totalPrice = 0;
      }
      if (!this.isCNNExists) {
        this.fareBreakdownList[1].passengerCount = 0;
        this.fareBreakdownList[1].basePrice = 0;
        this.fareBreakdownList[1].tax = 0;
        this.fareBreakdownList[1].gross = 0;
        this.fareBreakdownList[1].ait = 0;
        this.fareBreakdownList[1].otherFee = 0;
        this.fareBreakdownList[1].discount = 0;
        this.fareBreakdownList[1].totalPrice = 0;
      }
      if (!this.isINFExists) {
        this.fareBreakdownList[2].passengerCount = 0;
        this.fareBreakdownList[2].basePrice = 0;
        this.fareBreakdownList[2].tax = 0;
        this.fareBreakdownList[2].gross = 0;
        this.fareBreakdownList[2].ait = 0;
        this.fareBreakdownList[2].otherFee = 0;
        this.fareBreakdownList[2].discount = 0;
        this.fareBreakdownList[2].totalPrice = 0;
      }
      if (!this.isCHDExists) {
        this.fareBreakdownList[3].passengerCount = 0;
        this.fareBreakdownList[3].basePrice = 0;
        this.fareBreakdownList[3].tax = 0;
        this.fareBreakdownList[3].gross = 0;
        this.fareBreakdownList[3].ait = 0;
        this.fareBreakdownList[3].otherFee = 0;
        this.fareBreakdownList[3].discount = 0;
        this.fareBreakdownList[3].totalPrice = 0;
      }
    } else {
      this.notifyService.showWarning(
        'Please at first Edit/Update the lead PAX Info',
        'Sorry!'
      );
    }
    this.CalculateFareBreakdownFormValue();
  }

  markupCommissionValue() {
    const valForComp = this.basicInfoForm.controls.calculativeAmount.value;
    const value = Number(valForComp);
    if (/^\d+$/.test(valForComp) === false && value <= 0) {
      this.basicInfoForm.controls.calculativeAmount.setValue(0);
    }

    this.markup = 0;
    this.commission = 0;
    this.totalAit = 0;
    this.totalAitOriginal = 0;
    if (this.basicInfoForm.controls.commOrMarkup.value) {
      // Markup
      this.markup =
        this.isADTExists ||
          this.isCNNExists ||
          this.isINFExists ||
          this.isCHDExists
          ? this.basicInfoForm.controls.flatOrPercent.value
            ? value
            : ((this.fareBreakdownList[0].basePrice *
              this.fareBreakdownList[0].passengerCount +
              this.fareBreakdownList[1].basePrice *
              this.fareBreakdownList[1].passengerCount +
              this.fareBreakdownList[3].basePrice *
              this.fareBreakdownList[3].passengerCount +
              this.fareBreakdownList[2].basePrice *
              this.fareBreakdownList[2].passengerCount) *
              value) /
            100
          : 0;
    } else {
      // Commission
      this.commission =
        this.isADTExists ||
          this.isCNNExists ||
          this.isINFExists ||
          this.isCHDExists
          ? this.basicInfoForm.controls.flatOrPercent.value
            ? 0 - value
            : 0 -
            ((this.fareBreakdownList[0].basePrice *
              this.fareBreakdownList[0].passengerCount +
              this.fareBreakdownList[1].basePrice *
              this.fareBreakdownList[1].passengerCount +
              this.fareBreakdownList[3].basePrice *
              this.fareBreakdownList[3].passengerCount +
              this.fareBreakdownList[2].basePrice *
              this.fareBreakdownList[2].passengerCount) *
              value) /
            100
          : 0;
    }
    if (this.isADTExists) {
      this.fareBreakdownList[0].ait =
        (this.fareBreakdownList[0].basePrice +
          this.fareBreakdownList[0].tax +
          this.markup / this.passengerList.length) *
        0.003;
      this.totalAit +=
        this.fareBreakdownList[0].ait *
        this.fareBreakdownList[0].passengerCount;
    }
    if (this.isCNNExists) {
      this.fareBreakdownList[1].ait =
        (this.fareBreakdownList[1].basePrice +
          this.fareBreakdownList[1].tax +
          this.markup / this.passengerList.length) *
        0.003;
      this.totalAit +=
        this.fareBreakdownList[1].ait *
        this.fareBreakdownList[1].passengerCount;
    }
    if (this.isINFExists) {
      this.fareBreakdownList[2].ait =
        (this.fareBreakdownList[2].basePrice +
          this.fareBreakdownList[2].tax +
          this.markup / this.passengerList.length) *
        0.003;
      this.totalAit +=
        this.fareBreakdownList[2].ait *
        this.fareBreakdownList[2].passengerCount;
    }
    if (this.isCHDExists) {
      this.fareBreakdownList[3].ait =
        (this.fareBreakdownList[3].basePrice +
          this.fareBreakdownList[3].tax +
          this.markup / this.passengerList.length) *
        0.003;
      this.totalAit +=
        this.fareBreakdownList[3].ait *
        this.fareBreakdownList[3].passengerCount;
    }
    this.totalAitOriginal = this.totalAit;
    this.CalculateFareBreakdownFormValue();
  }

  CalculateFareBreakdownFormValue() {
    this.fareBreakdownList[0].gross =
      Number(this.fareBreakdownList[0].basePrice) +
      Number(this.fareBreakdownList[0].tax);
    this.fareBreakdownList[0].totalPrice =
      Number(this.fareBreakdownList[0].gross) +
      Number(this.fareBreakdownList[0].otherFee) +
      Number(this.fareBreakdownList[0].ait);

    this.fareBreakdownList[1].gross =
      Number(this.fareBreakdownList[1].basePrice) +
      Number(this.fareBreakdownList[1].tax);
    this.fareBreakdownList[1].totalPrice =
      Number(this.fareBreakdownList[1].gross) +
      Number(this.fareBreakdownList[1].otherFee) +
      Number(this.fareBreakdownList[1].ait);

    this.fareBreakdownList[2].gross =
      Number(this.fareBreakdownList[2].basePrice) +
      Number(this.fareBreakdownList[2].tax);
    this.fareBreakdownList[2].totalPrice =
      Number(this.fareBreakdownList[2].gross) +
      Number(this.fareBreakdownList[2].otherFee) +
      Number(this.fareBreakdownList[2].ait);

    this.fareBreakdownList[3].gross =
      Number(this.fareBreakdownList[3].basePrice) +
      Number(this.fareBreakdownList[3].tax);
    this.fareBreakdownList[3].totalPrice =
      Number(this.fareBreakdownList[3].gross) +
      Number(this.fareBreakdownList[3].otherFee) +
      Number(this.fareBreakdownList[3].ait);

    this.calculateBuyingPrice();
    this.calculateSellingPrice();

    if (
      this.isADTExists &&
      this.SellingFareInfoForm.controls.baseFare.value > 0
    ) {
      this.fareBreakdownList[0].discount =
        (Number(this.commission) /
          Number(this.SellingFareInfoForm.controls.baseFare.value)) *
        Number(this.fareBreakdownList[0].basePrice);
      this.fareBreakdownList[0].totalPrice +=
        this.fareBreakdownList[0].discount;
    } else {
      this.fareBreakdownList[0].discount = 0;
      this.fareBreakdownList[0].totalPrice = 0;
    }
    if (
      this.isCNNExists &&
      this.SellingFareInfoForm.controls.baseFare.value > 0
    ) {
      this.fareBreakdownList[1].discount =
        (Number(this.commission) /
          Number(this.SellingFareInfoForm.controls.baseFare.value)) *
        Number(this.fareBreakdownList[1].basePrice);
      this.fareBreakdownList[1].totalPrice +=
        this.fareBreakdownList[1].discount;
    } else {
      this.fareBreakdownList[1].discount = 0;
      this.fareBreakdownList[1].totalPrice = 0;
    }
    if (
      this.isINFExists &&
      this.SellingFareInfoForm.controls.baseFare.value > 0
    ) {
      this.fareBreakdownList[2].discount =
        (Number(this.commission) /
          Number(this.SellingFareInfoForm.controls.baseFare.value)) *
        Number(this.fareBreakdownList[2].basePrice);
      this.fareBreakdownList[2].totalPrice +=
        this.fareBreakdownList[2].discount;
    } else {
      this.fareBreakdownList[2].discount = 0;
      this.fareBreakdownList[2].totalPrice = 0;
    }
    if (
      this.isCHDExists &&
      this.SellingFareInfoForm.controls.baseFare.value > 0
    ) {
      this.fareBreakdownList[3].discount =
        (Number(this.commission) /
          Number(this.SellingFareInfoForm.controls.baseFare.value)) *
        Number(this.fareBreakdownList[3].basePrice);
      this.fareBreakdownList[3].totalPrice +=
        this.fareBreakdownList[3].discount;
    } else {
      this.fareBreakdownList[3].discount = 0;
      this.fareBreakdownList[3].totalPrice = 0;
    }
    const totalDiscount =
      this.fareBreakdownList[0].discount *
      this.fareBreakdownList[0].passengerCount +
      this.fareBreakdownList[1].discount *
      this.fareBreakdownList[1].passengerCount +
      this.fareBreakdownList[3].discount *
      this.fareBreakdownList[3].passengerCount +
      this.fareBreakdownList[2].discount *
      this.fareBreakdownList[2].passengerCount;
    if (this.commission < totalDiscount) {
      this.commission = totalDiscount;
    }
  }

  addBreakdown(flag, value, type: 0 | 1 | 2 | 3) {
    if (/^\d+$/.test(value) === false && Number(value) <= 0) {
      (
        document.getElementById(
          flag.toString() + type.toString()
        ) as HTMLInputElement
      ).value = '0';
    }

    if (Number(value) >= 0) {
      (
        document.getElementById(
          flag.toString() + type.toString()
        ) as HTMLInputElement
      ).value = Number(value).toString();
      if (flag === 1) {
        this.fareBreakdownList[type].basePrice = Number(value);
        const val = Number(this.basicInfoForm.controls.calculativeAmount.value);
        const basePrice = Number(value);
        const commOrMarkup = this.basicInfoForm.controls.commOrMarkup.value;
        const flatOrPercent = this.basicInfoForm.controls.flatOrPercent.value;
        if (commOrMarkup === false && flatOrPercent === true) {
          this.fareBreakdownList[type].discount = 0 - val;
        } else if (commOrMarkup === false && flatOrPercent === false) {
          this.fareBreakdownList[type].discount = 0 - (basePrice * val) / 100;
        } else {
          this.fareBreakdownList[type].discount = 0;
        }
      }
      if (flag === 2) {
        this.fareBreakdownList[type].tax = Number(value);
      }
      this.markupCommissionValue();
      this.CalculateFareBreakdownFormValue();
    } else {
      this.notifyService.showWarning(
        "You can't insert negative value",
        'Interesting Fact'
      );
    }
  }

  numberValuePositivityCheck(event: KeyboardEvent) {
    if (event.charCode < 48) {
      this.taxError = true;
    } else {
      this.taxError = false;
    }
  }

  backToListPage() {
    this.router.navigate(['/apis/manualbooking-list']);
  }

  isAgentHaultStatus(content) {
    const isBookingSaveValid = this.validatingBookingSave();

    if (isBookingSaveValid === true) {
      this.commonService.getData(environment.agentInfo + '/' + this.bookingInfoModel.agentId).subscribe((response: any) => {
        this.agent = response;
        if (!this.bookingInfoModel.isPriceDeducted) {
          if (this.SellingFareInfoForm.controls.isWithPayment.value) {
            this.commonService.getData(environment.checkHaultStatusAgentinfo + '/' + this.agent.apiUserId).subscribe((res: any) => {
              if (res.isHaultStatus) {
                this.confirmationService.confirm('md', 'Warning', 'This Agent Account is on Halt.', 'Proceed', 'Cancel', '#ffe6e6')
                  .then((confirmed) => {
                    if (confirmed) {
                      this.openAdminPinModal(content);
                    }
                  });
              } else {
                this.openAdminPinModal(content);
              }
            },
              (error) => {
                console.log(error);
                this.notifyService.showWarning('Agent not Checked..', 'Fail!');
              }
            );
          }
        } else {
          this.openAdminPinModal(content);
        }
      },
        (error) => {
          this.notifyService.showError('No Agent found', 'Please Try again!');
        }
      );
    }
  }

  openAdminPinModal(content) {
    this.modalService
      .open(content, { size: 'xxl', ariaLabelledBy: 'modal-basic-title' })
      .result.then(
        () => { },
        () => { }
      );
  }

  getUserAdminPin() {
    this.commonService
      .getData(environment.adminpinByUser)
      .subscribe((res: any) => {
        this.adminpin = res.pin;
        console.log(this.adminpin, 'admin pin');
      });
  }

  calculateSellingPrice() {
    const basePrice = Number(this.fareInfoForm.controls.baseFare.value);
    const tax = Number(this.fareInfoForm.controls.tax.value);
    const ait = Number(this.fareInfoForm.controls.ait.value);
    const gross = Number(this.fareInfoForm.controls.gross.value);
    const otherFee = Number(this.fareInfoForm.controls.otherFee.value);

    this.SellingFareInfoForm.controls.baseFare.setValue(basePrice);
    this.SellingFareInfoForm.controls.tax.setValue(tax);
    this.SellingFareInfoForm.controls.ait.setValue(ait);
    this.SellingFareInfoForm.controls.otherFee.setValue(otherFee);
    this.SellingFareInfoForm.controls.gross.setValue(gross);
    this.SellingFareInfoForm.controls.totalFare.setValue(
      gross + ait + otherFee + this.markup + this.commission
    );
    this.totalSelling = this.SellingFareInfoForm.controls.totalFare.value;
    if (this.partialPaymentInfo?.isEligible) {
      this.partialPaymentInfo.instantPay = Math.floor((this.totalSelling * this.partialPaymentInfo.percentage) / 100.0).toFixed(2);
    }
  }

  calculateBuyingPrice() {
    this.fareInfoForm.controls.baseFare.setValue(0);
    this.fareInfoForm.controls.tax.setValue(0);
    this.fareInfoForm.controls.gross.setValue(0);
    this.fareInfoForm.controls.ait.setValue(0);
    this.fareInfoForm.controls.otherFee.setValue(0);
    this.fareInfoForm.controls.totalFare.setValue(0);
    this.fareBreakdownList.forEach((element) => {
      this.fareInfoForm.controls.baseFare.setValue(
        Number(this.fareInfoForm.controls.baseFare.value) +
        element.basePrice * element.passengerCount
      );
      this.fareInfoForm.controls.tax.setValue(
        Number(this.fareInfoForm.controls.tax.value) +
        element.tax * element.passengerCount
      );
      this.fareInfoForm.controls.gross.setValue(
        Number(this.fareInfoForm.controls.gross.value) +
        element.gross * element.passengerCount
      );
      this.fareInfoForm.controls.ait.setValue(
        Number(this.fareInfoForm.controls.ait.value) +
        element.ait * element.passengerCount
      );
      this.fareInfoForm.controls.otherFee.setValue(
        Number(this.fareInfoForm.controls.otherFee.value) +
        element.otherFee * element.passengerCount
      );
      this.fareInfoForm.controls.totalFare.setValue(
        (Number(this.fareInfoForm.controls.totalFare.value) +
          element.totalPrice) *
        element.passengerCount
      );
    });
  }

  OnPassengerTypeChange() {
    this.passengerInfoForm.patchValue({
      dateOfBirth: null,
    });
  }

  OnPassengerDOBChange() {
    if (this.passengerInfoForm.get('passengerType').value == null) {
      this.passengerInfoForm.patchValue({
        dateOfBirth: null,
      });
      this.notifyService.showWarning('select passenger type first', 'Warning');
      return;
    }

    const dob = this.passengerInfoForm.get('dateOfBirth');
    if (dob.value === '') {
      this.passengerInfoForm.patchValue({
        dateOfBirth: null,
      });
    }

    if (dob?.value > this.datePipe.transform(this.now, 'yyyy-MM-dd')) {
      this.passengerInfoForm.patchValue({
        dateOfBirth: null,
      });
      this.notifyService.showWarning('select correct  date of birth', 'Warning');
      return;
    }

    if (
      this.passengerInfoForm.get('passengerType').value == 'ADT' &&
      this.calculateAge(this.passengerInfoForm.get('dateOfBirth').value) < 12
    ) {
      this.passengerInfoForm.patchValue({
        dateOfBirth: null,
      });
      this.notifyService.showWarning('select correct  date of birth', 'Warning');
      return;
    }

    if (
      this.passengerInfoForm.get('passengerType').value == 'CHD' &&
      (this.calculateAge(this.passengerInfoForm.get('dateOfBirth').value) < 5 || this.calculateAge(this.passengerInfoForm.get('dateOfBirth').value) >= 12)
    ) {
      this.passengerInfoForm.patchValue({
        dateOfBirth: null,
      });
      this.notifyService.showWarning('select correct  date of birth', 'Warning');
      return;
    }

    if (
      this.passengerInfoForm.get('passengerType').value == 'CNN' &&
      (this.calculateAge(this.passengerInfoForm.get('dateOfBirth').value) >= 5 || this.calculateAge(this.passengerInfoForm.get('dateOfBirth').value) < 2)
    ) {
      this.passengerInfoForm.patchValue({
        dateOfBirth: null,
      });
      this.notifyService.showWarning('select correct  date of birth', 'Warning');
      return;
    }
    if (
      this.passengerInfoForm.get('passengerType').value == 'INF' &&
      this.calculateAge(this.passengerInfoForm.get('dateOfBirth').value) > 2
    ) {
      this.passengerInfoForm.patchValue({
        dateOfBirth: null,
      });
      this.notifyService.showWarning('select correct  date of birth', 'Warning');
      return;
    }

    // console.log("age",this.calculateAge(this.passengerInfoForm.get('dateOfBirth').value))
  }

  calculateAge(birthDate) {
    const birthDateObj = new Date(birthDate);
    const now = new Date();
    const birthYear = birthDateObj.getFullYear();
    const currentYear = now.getFullYear();
    let age = currentYear - birthYear;
    const birthMonth = birthDateObj.getMonth();
    const currentMonth = now.getMonth();
    const birthDay = birthDateObj.getDate();
    const currentDay = now.getDate();

    if (
      currentMonth < birthMonth ||
      (currentMonth === birthMonth && currentDay < birthDay)
    ) {
      age--;
    }
    return age;
  }

  onTotalAitChange() {
    this.totalAit = this.totalAit < 0 ? 0 : Number(this.totalAit);

    if (this.isADTExists) {
      this.fareBreakdownList[0].ait =
        ((this.fareBreakdownList[0].basePrice + 
          this.fareBreakdownList[0].tax + 
          this.markup / this.passengerList.length) * 0.003 * this.totalAit ?? 0) / this.totalAitOriginal;
    }
    if (this.isCHDExists) {
      this.fareBreakdownList[3].ait =
        ((this.fareBreakdownList[3].basePrice +
          this.fareBreakdownList[3].tax +
          this.markup / this.passengerList.length) *
          0.003 *
          this.totalAit ?? 0) / this.totalAitOriginal;
    }
    if (this.isCNNExists) {
      this.fareBreakdownList[1].ait =
        ((this.fareBreakdownList[1].basePrice +
          this.fareBreakdownList[1].tax +
          this.markup / this.passengerList.length) *
          0.003 *
          this.totalAit ?? 0) / this.totalAitOriginal;
    }
    if (this.isINFExists) {
      this.fareBreakdownList[2].ait =
        ((this.fareBreakdownList[2].basePrice +
          this.fareBreakdownList[2].tax +
          this.markup / this.passengerList.length) *
          0.003 *
          this.totalAit ?? 0) / this.totalAitOriginal;
    }
    this.CalculateFareBreakdownFormValue();
  }

  passportNoChange() {
    if (this.passengerInfoForm.controls.passportNo.value.length > 0) {
      this.passengerInfoForm.controls.passportNo.setValidators([
        Validators.pattern('^[a-zA-Z0-9]*$'),
      ]);
      this.passengerInfoForm.controls.passportNo.updateValueAndValidity();
    } else {
      this.passengerInfoForm.controls.passportNo.setValidators(null);
      this.passengerInfoForm.controls.passportNo.updateValueAndValidity();
    }
  }
  getPaymentInfoForAgent(segment) {
    this.segmentInfosList.push(segment);

    let postData = {
      agentId: this.bookingInfoModel.agentId,
      segmentInfos: this.segmentInfosList,
      Refundable: this.isRefundable ?? false,
      totalPriceSelling: this.SellingFareInfoForm.controls.totalFare.value,
      UniqueTransId: this.uniqueTransID
    };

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
          }
          else {
            this.isPartialPaymentDisable = true;
            this.erroMessage = res.message;
            this.isPartialPaymentEligible = false;
          }
        },
          error => {
            this.notifyService.showError('Something went wrong.', 'Error!');
          });
  }

  getSupplierList() {
    this.commonService.getData(environment.apiDrpodownList).subscribe(
      (res: any) => {
        this.supplierList = res;
      },
      error => {
        this.notifyService.showError('Something Went Wrong', 'Error');
      }
    );
  }

  getAgentList() {
    this.commonService.getData(environment.agentinfoDrpodownList).subscribe(
      (res: any) => {
        this.agentList = res;
      },
      error => {
      }
    );
  }

  validatingBookingSave() {
    if (this.bookingInfoModel.agentId === null || this.bookingInfoModel.agentId === undefined || this.bookingInfoModel.agentId === 0) {
      this.notifyService.showWarning('Please select an Agent.', 'Fail!');
      return false;
    }

    if (this.passengerList.length < 1) {
      this.notifyService.showWarning('Please insert Passenger Info correctly', 'Fail!');
      return false;
    }

    if (this.segmentInfosList.length < 1) {
      this.notifyService.showWarning('Please insert Segment Info correctly', 'Fail!');
      return false;
    }

    if (this.SellingFareInfoForm.controls.totalFare.value === '' ||
      this.SellingFareInfoForm.controls.totalFare.value === undefined ||
      this.SellingFareInfoForm.controls.totalFare.value === 0 ||
      this.SellingFareInfoForm.controls.totalFare.value === null
    ) {
      this.notifyService.showWarning('Please insert Total Selling Price', 'Fail!');
      return false;
    }

    const totalPrice = this.SellingFareInfoForm.controls.totalFare.value;
    const rangeValue = 5;
    if (this.bookingInfoModel.isPriceDeducted &&
      !this.isInRange(this.bookingInfoModel.totalPriceSelling, totalPrice - rangeValue, totalPrice + rangeValue)) {
      this.notifyService.showError('Total price must be equal to Total Selling Price', 'Pricing Error');
      return false;
    }
    else {
      if (this.bookingInfoModel.isPriceDeducted) {
        this.SellingFareInfoForm.controls.isWithPayment.setValue(false);
      }

      const isWithPayment = this.SellingFareInfoForm.controls.isWithPayment.value;
      const way = this.basicInfoForm.controls.journeyType.value?.trim();

      if (!way || way === '') {
        this.notifyService.showWarning('Please Select a Journey Type', 'Invalid Journey Type');
        return false;
      }
      else {
        if (!this.FlightOnwardList || this.FlightOnwardList.length === 0) {
          this.notifyService.showWarning('Please Insert Segment For Onward Flight', 'Where Is Segment?');
          return false;
        }
        else if (way === 'Round Trip' &&
          (!(this.FlightOnwardList && this.FlightOnwardList.length > 0) ||
            !(this.FlightReturnList && this.FlightReturnList.length > 0))
        ) {
          this.notifyService.showWarning('Please Insert Segment For Return Flight', 'Where Is Segment?');
          return false;
        }
        else {
          if (isWithPayment) {
            for (var i = 0; i < (this.passengerList?.length ?? 0); i++) {
              if (this.passengerList[i].pnr == null || this.passengerList[i].pnr == undefined || this.passengerList[i].pnr == '') {
                this.passengerList[i].pnr = this.receivedData.pnr;
              }

              if (this.passengerList[i].passengerType == null) {
                this.notifyService.showWarning("Please select passenger type field", 'From passenger ' + (i + 1) + ' ' + this.passengerList[i].nameElement.firstName + ' ' + this.passengerList[i].nameElement.lastName);
                return false;
              }
            }

            for (var i = 0; i < (this.FlightOnwardList?.length ?? 0); i++) {
              if (this.FlightOnwardList[i].flightType === 'International') {
                for (var j = 0; j < (this.passengerList?.length ?? 0); j++) {
                  if (this.passengerList[j].dateOfBirth == null) {
                    this.notifyService.showWarning("Please select dob field", 'From passenger ' + (j + 1) + ' ' + this.passengerList[j].nameElement.firstName + ' ' + this.passengerList[j].nameElement.lastName);
                    return false;
                  }
                }
              }
            }

            for (var i = 0; i < (this.FlightReturnList?.length ?? 0); i++) {
              if (this.FlightReturnList[i].flightType === 'International') {
                for (var j = 0; j < (this.passengerList?.length ?? 0); j++) {
                  if (this.passengerList[j].dateOfBirth == null) {
                    this.notifyService.showWarning("Please select dob field", 'From passenger ' + (j + 1) + ' ' + this.passengerList[j].nameElement.firstName + ' ' + this.passengerList[j].nameElement.lastName);
                    return false;
                  }
                }
              }
            }
          }
        }
      }
    }

    return true;
  }

  onManualBookingSave() {
    const isBookingSaveValid = this.validatingBookingSave();

    if (isBookingSaveValid === true) {
      const postData = {
        title: this.passengerList[0].title,
        firstName: this.passengerList[0].firstName,
        lastName: this.passengerList[0].lastName,
        ticketNumbers: this.passengerList[0].ticketNumber,
        pnr: this.receivedData.pnr,
        totalPriceSelling: this.SellingFareInfoForm.controls.totalFare.value,
        apiId: this.receivedData.supplierId,
        agentId: this.bookingInfoModel.agentId,
        fileName: this.receivedData.attachmentName,
        isBooking: false,
        isPriceDeducted: false
      };

      this.commonService.postDataWithImage(environment.manualBookingFirstStep, postData).subscribe((res) => {
        console.log(res);
        if (res.isSuccess) {
          const bookingId = res.data.bookingId;
          if (bookingId > 0) {
            this.bookingInfoModel.bookingId = bookingId;
            this.getManualBookingByBookingId(bookingId);
          }
        } else {
          this.notifyService.showWarning(res.message, 'Fail!');
        }
      },
        (error) => {
          console.log(error);
        });
    }
  }

  splitName(passengerName: string) {
    const [firstName, ...rest] = passengerName.split(' ');
    const lastName = rest.join(' ');
    return { firstName, lastName };
  }

  pushInitialPassenger(receivedData: any) {
    const { firstName, lastName } = this.splitName(receivedData.passengerName);

    const passengerInfo = {
      id: 0,
      pnr: this.receivedData.pnr,
      ticketId: 0,
      ticketNumbers: this.receivedData.ticketNumber,
      passengerType: '',
      gender: '',
      passportNo: '',
      dateOfBirth: '',
      passengerKey: '0',
      isLeadPassenger: true,
      isWheelchair: false,
      nationality: '',
      meal: null,
      nameElement: {
        title: '',
        firstName: receivedData.firstName ?? firstName,
        lastName: receivedData.lastName ?? lastName,
        middleName: '',
      },
      contactInfo: {
        email: '',
        phone: '',
        phoneCountryCode: '',
        countryCode: '',
        cityName: '',
      },
      documentInfo: {
        documentType: '',
        documentNumber: '',
        expireDate: '',
        frequentFlyerNumber: '',
        issuingCountry: '',
        nationality: '',
      },
    };
    this.passengerList.push(passengerInfo);
    this.passengerTempList.push(passengerInfo);
  }
}