import { Component, Input, OnInit } from '@angular/core';
import { CommonService } from 'src/app/shared/service/common.service';
import { NotificationService } from 'src/app/shared/service/notification.service';
import { environment } from 'src/environments/environment';
import { ClientSettings } from 'src/settings/clientSettings';
import { ConfirmationService } from 'src/app/shared/service/confirmation.service';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';

export class QuotationData {
    ticketId: number;
    passenger: string;
    ticketNumber: string;
    airlineFee: number;
    serviceCharge: number;
    voidAmount: number;
    basePrice: number;
    tax: number;
    ait: number;
    discount: number;
    reissueAmount: number;
    total: number;
    paxType: string;
    nonRefundableAmount: number
}

@Component({
    selector: 'app-void-quotation-entry',
    templateUrl: 'quotation-entry.component.html',
    styleUrls: ['quotation-entry.component.scss']
})

export class VoidQuotationEntryComponent implements OnInit {

    @Input() groupId: any;
    @Input() editCount: any;

    client: ClientSettings = new ClientSettings();
    clientInfo: any;
    basicData: any;
    totalTicketPrice: number;
    totalVoidAmount: number;
    dataList: QuotationData[] = [];
    validityPeriod: number = 30;
    adminRemarks: string = '';
    currentQuotation = [];
    mode: string = '';
    status: string = '';
    pnr: string = '';
    airlinePnr: string = '';

    constructor(
        public commonService: CommonService,
        public notificationService: NotificationService,
        public confirmationService: ConfirmationService,
        private activeModal: NgbActiveModal
    ) {
        this.clientInfo = this.client.getClientInfo();
    }

    ngOnInit(): void {
        this.getBasicData();
        console.log(this.editCount);
    }

    submit() {
        const dataToSend = {
            allowedForMin: this.validityPeriod,
            VoidQuotationEntryVMs: this.dataList,
            adminRemarks: this.adminRemarks,
            groupIdFromOtherDimention: this.groupId,
            editCountFromOtherDimention: this.editCount,
            pnr: this.pnr?.trim(),
            airlinePnr: this.airlinePnr?.trim()
        }
        if (dataToSend.pnr?.length === 0) {
            this.notificationService.showWarning(`Pnr Is Required`, 'Warning');
            return;
        }
        if (dataToSend.airlinePnr?.length === 0) {
            this.notificationService.showWarning(`Airline Pnr Is Required`, 'Warning');
            return;
        }
        if (dataToSend.adminRemarks?.length > 400) {
            this.notificationService.showWarning(`Admin Remarks can not be more than 400 characters. Current Length ${dataToSend.adminRemarks?.length ?? 0}`, 'Warning');
            return;
        }
        if (dataToSend.pnr?.length > 30) {
            this.notificationService.showWarning(`PNR can not be more than 30 characters. Current Length ${dataToSend.pnr?.length ?? 0}`, 'Warning');
            return;
        }
        if (dataToSend.airlinePnr?.length > 30) {
            this.notificationService.showWarning(`Airline PNR can not be more than 30 characters. Current Length ${dataToSend.airlinePnr?.length ?? 0}`, 'Warning');
            return;
        }

        this.commonService.postData(environment.flightExchangeSaveVoidQuotation, dataToSend)
            .subscribe((res: any) => {
                if (res.isSuccess) {
                    this.notificationService.showSuccess(res.message, 'Success');
                    this.activeModal.close(true);
                } else {
                    this.notificationService.showError(res.message, 'Error');
                }
            }, () => {
                this.notificationService.showError('Something went wrong while saving data', 'Error');
            });
    }

    getBasicData() {
        this.commonService.getData(environment.flightExchangeGetVoidQuotationBasicInfo + `?groupId=${this.groupId}`)
            .subscribe((res: any) => {
                if (res.isSuccess === true) {
                    this.basicData = res.data;
                    console.log('Basic Data :', this.basicData);
                    this.dataList = [];
                    this.totalTicketPrice = 0;
                    this.pnr = this.basicData?.basicInfo?.pnr;
                    this.airlinePnr = this.basicData?.basicInfo?.airlinePnr;
                    console.log(this.pnr, this.airlinePnr);

                    if (this.basicData?.currentQuotation?.length > 0) {
                        this.editCount = (this.basicData?.currentQuotation[0].editCount) + 1;
                        console.log(this.editCount, 'p');
                        this.mode = 'Edit';
                        this.status = this.basicData?.currentQuotation[0].status;
                        if (this.basicData?.currentQuotation[0].pnr_P !== null && this.basicData?.currentQuotation[0].pnr_P !== '')
                            this.pnr = this.basicData?.currentQuotation[0].pnr_P;
                        if (this.basicData?.currentQuotation[0].airlinePnr_P !== null && this.basicData?.currentQuotation[0].airlinePnr_P !== '')
                            this.airlinePnr = this.basicData?.currentQuotation[0].airlinePnr_P;
                    }
                    else {
                        this.mode = 'Create';
                    }
                    this.basicData?.passengers?.forEach(element => {
                        const data: QuotationData = {
                            ticketId: element.ticketId,
                            passenger: `${element.passengerName} (${element.passengerType})`,
                            ticketNumber: element.ticketNumber,
                            airlineFee: 0,
                            serviceCharge: 0,
                            voidAmount: 0,
                            basePrice: 0,
                            tax: 0,
                            ait: 0,
                            discount: 0,
                            total: 0,
                            reissueAmount: 0,
                            paxType: element.passengerType,
                            nonRefundableAmount: 0
                        }
                        if (this.basicData?.currentQuotation?.length > 0) {
                            const target = this.basicData?.currentQuotation?.find(x => x.ticketId === element.ticketId);
                            data.airlineFee = target?.airlineFee;
                            data.serviceCharge = target?.serviceCharge;
                            data.voidAmount = target?.voidAmount;
                            data.basePrice = target?.basePrice;
                            data.tax = target?.tax;
                            data.ait = target?.ait;
                            data.discount = target?.discount;
                            data.reissueAmount = target?.additionalReissuePrice;
                            data.total = (target?.basePrice) + (target?.tax) + (target?.ait) + (target?.discount) + (target?.additionalReissuePrice);
                            data.nonRefundableAmount = target?.nonRefundableAmount;
                        } else {
                            const flat = this.basicData?.appliedRule?.voidFlat;
                            const fee = (element.passengerType === 'ADT') ? this.basicData?.appliedRule?.adtVoidFee :
                                (element.passengerType === 'CNN' || element.passengerType === 'CHD') ? this.basicData?.appliedRule?.childVoidFee :
                                    (element.passengerType === 'INF') ? this.basicData?.appliedRule?.infVoidFee : 0;
                            const fare = this.basicData?.fare?.find(x => x.ticketId == element.ticketId);
                            const reissue = this.basicData?.reissueFare?.find(x => x.ticketId == element.ticketId);
                            data.serviceCharge = flat === true ? fee : (Math.round((fare?.basePrice * (fee / 100)) * 100) / 100);
                            data.basePrice = fare?.basePrice;
                            data.tax = fare?.tax;
                            data.ait = fare?.ait;
                            data.discount = fare?.discount;
                            data.reissueAmount = reissue?.totalCharge;
                            data.total = (fare?.basePrice) + (fare?.tax) + (fare?.ait) + (fare?.discount) + (reissue?.totalCharge);
                        }
                        this.dataList.push(data);
                        this.calculateVoid(element.ticketId);
                        this.totalTicketPrice += data.total;
                    });
                } else {
                    this.notificationService.showError(res.message, 'Fail');
                }
            }, () => {
                this.notificationService.showError('Something went wrong', 'Error');
            });
    }

    calculateVoid(id) {
        const target = this.dataList.find(x => x.ticketId === id);
        target.voidAmount = Math.round((target.total - target.serviceCharge - target.airlineFee - target.nonRefundableAmount) * 100) / 100;
        this.totalVoidAmount = this.dataList.reduce((a, b) => a + b.voidAmount, 0);
    }

    setElementValue(id: number, value: string, type: 'service' | 'airFee' | 'nra', isFinal: boolean = false) {
        console.log(isFinal);
        const target = this.dataList.find(x => x.ticketId === id);
        const sameTypeOfPax = this.dataList.filter(x => x.paxType === target.paxType);
        sameTypeOfPax.forEach(pax => {
            const domId = `${pax.ticketId.toString()}${type === 'service' ? 's':type === 'airFee' ? 'a': 'nra'}`;
            const element = document.getElementById(domId) as HTMLInputElement;

            if (element !== null) {
                var valueToSet = this.processNumberField(value, isFinal);
                element.value = valueToSet.displayValue;
                if (type === 'airFee') {
                    pax.airlineFee = valueToSet.variableValue;
                } else if (type === 'service') {
                    pax.serviceCharge = valueToSet.variableValue;
                }
                else{
                    pax.nonRefundableAmount = valueToSet.variableValue;
                }
                this.calculateVoid(pax.ticketId);
            }
        });
    }

    processNumberField(value: string, isFinal: boolean = false, intOnly: boolean = false): any {
        if (intOnly) {
            const parsedValue = parseFloat(value);
            const valueToReturn = !isNaN(parsedValue) ? Math.max(Math.round(parsedValue), 0) : 0;
            return { displayValue: valueToReturn.toString(), variableValue: valueToReturn };
        }
        else {
            let displayValue: string = value;
            let variableValue: number = 0;

            if (value.indexOf('.') !== -1) {
                let parts = value.split('.');
                displayValue = parts[0] + '.' + (parts[1] ? parts[1] : '');
            }

            const parsedValue = parseFloat(displayValue);
            if (isFinal) {
                displayValue = isNaN(parsedValue) ? '0' : parsedValue.toString();
                variableValue = isNaN(parsedValue) ? 0 : Math.round(parsedValue * 100) / 100;
            } else {
                variableValue = isNaN(parsedValue) ? 0 : parsedValue;
            }

            if (variableValue < 0) {
                displayValue = '0';
                variableValue = 0;
            }
            return { displayValue, variableValue };
        }
    }

    processValidityPeriod() {
        var domElement = document.getElementById('validityPeriod') as HTMLInputElement;
        var valueToSet = this.processNumberField(this.validityPeriod?.toString() ?? '0', false, true);
        this.validityPeriod = valueToSet.variableValue;
        domElement.value = valueToSet.displayValue;
    }

    public decline() {
        this.activeModal.close(false);
    }

    getVoidFee(type: 'adt' | 'child' | 'inf'): string {
        const sector = this.basicData?.basicInfo?.sector;
        const isInternational = sector === 'International';
    
        switch (type) {
          case 'adt':
            return isInternational 
              ? this.basicData?.appliedRule?.adtVoidFeeInternational 
              : this.basicData?.appliedRule?.adtVoidFee;
          case 'child':
            return isInternational 
              ? this.basicData?.appliedRule?.childVoidFeeInternational 
              : this.basicData?.appliedRule?.childVoidFee;
          case 'inf':
            return isInternational 
              ? this.basicData?.appliedRule?.infVoidFeeInternational 
              : this.basicData?.appliedRule?.infVoidFee;
          default:
            return '';
        }
    }

    getVoidFeeType(): string {
        return this.basicData?.appliedRule?.voidFlat ? '(Flat)' : '(%)';
    }
    
    getSector(): string {
        return this.basicData?.basicInfo?.sector || '';
    }
}

