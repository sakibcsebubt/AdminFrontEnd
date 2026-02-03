import { Component, Input, OnInit } from '@angular/core';
import { CommonService } from 'src/app/shared/service/common.service';
import { NotificationService } from 'src/app/shared/service/notification.service';
import { environment } from 'src/environments/environment';
import { ClientSettings } from 'src/settings/clientSettings';
import { ConfirmationService } from 'src/app/shared/service/confirmation.service';
import { isNumber } from 'src/app/shared/service/NgbDateCustomParserFormatter';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';

export class QuotationData {
    ticketId: number;
    passenger: string;
    ticketNumber: string;
    airlineFee: number;
    serviceCharge: number;
    refundAmount: number;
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
    selector: 'app-refund-quotation-entry',
    templateUrl: 'quotation-entry.component.html',
    styleUrls: ['quotation-entry.component.scss']
})

export class RefundQuotationEntryComponent implements OnInit {
    @Input() groupId: any;
    @Input() editCount: any;

    client: ClientSettings = new ClientSettings();
    clientInfo: any;
    basicData: any;
    totalTicketPrice: number;
    totalRefundAmount: number;
    dataList: QuotationData[] = [];
    validityPeriod: number = 30;
    adminRemarks: string = '';
    currentQuotation = [];
    mode: string = '';
    status: string = '';
    pnr: string = '';
    airlinePnr: string = '';
    isLegRefundExist: boolean = false;
    totalLegPriceSum: number = 0;
    isTotalLegPriceExceeded: boolean = false;
    allLegsRefundRequested: boolean = false;
    totalTicketPriceFromDatabase: number = 0;
    lockButtonIsClicked: boolean = false;
    preservedDataListFromDb: QuotationData[] = [];
    errorMessage: string = '';
    isPartialLegSelected: boolean = false;
    ischeckedLegPriceZero: boolean = true;
    notRefundedLegCount: number = 0;
    requestedLegCount: number = 0;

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
    }

    submit() {
        /*Check if any Legwise Total Price missing*/
        if (this.basicData?.legInfo?.some(element => element.isLegRefundRequested && element.totalPrice <= 0)) {
            return this.notificationService.showWarning(`Legwise Total Price missing!`, 'Warning');
        }

        // Check if legise price > total ticket price
        if (this.isTotalLegPriceExceeded) {
            return this.notificationService.showWarning(`The total of all leg prices exceeds the total Ticket Price!`, 'Warning');
        }

        const dataToSend = {
            allowedForMin: this.validityPeriod,
            refundQuotationEntryVMs: this.dataList,
            adminRemarks: this.adminRemarks,
            groupIdFromOtherDimention: this.groupId,
            editCountFromOtherDimention: this.editCount,
            pnr: this.pnr?.trim(),
            airlinePnr: this.airlinePnr?.trim(),
            legInformationEntryVM: this.basicData.legInfo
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
        if ((this.totalLegPriceSum <= 0 || this.totalLegPriceSum > this.totalTicketPrice) && this.isLegRefundExist) {
            this.notificationService.showWarning(`Total leg price sum must be greater than zero (0) and cannot exceed the total ticket price. of ${this.totalTicketPrice}`, 'Warning');
            return;
        }

        this.commonService.postData(environment.flightExchangeSaveRefundQuotation, dataToSend)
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
        this.commonService.getData(environment.flightExchangeGetRefundQuotationBasicInfo + `?groupId=${this.groupId}`)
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
                            refundAmount: 0,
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
                            data.refundAmount = target?.refundAmount;
                            data.basePrice = target?.basePrice;
                            data.tax = target?.tax;
                            data.ait = target?.ait;
                            data.discount = target?.discount;
                            data.reissueAmount = target?.additionalReissuePrice;
                            data.total = (target?.basePrice) + (target?.tax) + (target?.ait) + (target?.discount) + (target?.additionalReissuePrice);
                            data.nonRefundableAmount = target?.nonRefundableAmount;
                        } else {
                            const flat = this.basicData?.appliedRule?.refundFlat;
                            const sector = this.basicData?.basicInfo?.sector;

                            const fee = (element.passengerType === 'ADT')
                                ? (sector === 'International'
                                    ? this.basicData?.appliedRule?.adtRefundFeeInternational
                                    : this.basicData?.appliedRule?.adtRefundFee)
                                : (element.passengerType === 'CNN' || element.passengerType === 'CHD')
                                    ? (sector === 'International'
                                        ? this.basicData?.appliedRule?.childRefundFeeInternational
                                        : this.basicData?.appliedRule?.childRefundFee)
                                    : (element.passengerType === 'INF')
                                        ? (sector === 'International'
                                            ? this.basicData?.appliedRule?.infRefundFeeInternational
                                            : this.basicData?.appliedRule?.infRefundFee)
                                        : 0;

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
                        this.calculateRefund(element.ticketId);
                        this.totalTicketPrice += data.total;
                        this.totalTicketPriceFromDatabase += data.total;
                        const preservedData = JSON.parse(JSON.stringify(data));
                        this.preservedDataListFromDb.push(preservedData);
                    });
                    if (this.basicData?.currentQuotation?.length > 0) {
                        this.InitializePreservedData();
                    }
                    this.ProcessLegInfo();
                    this.processPassengerFareInfo(this.dataList);
                    this.checkTickedLegwiseTotalPrice(true);
                } else {
                    this.notificationService.showError(res.message, 'Fail');
                }
            }, () => {
                this.notificationService.showError('Something went wrong', 'Error');
            });
    }

    calculateRefund(id) {
        const target = this.dataList.find(x => x.ticketId === id);
        target.refundAmount = Math.round((target.total - target.serviceCharge - target.airlineFee - target.nonRefundableAmount) * 100) / 100;
        this.totalRefundAmount = this.dataList.reduce((a, b) => a + b.refundAmount, 0);
    }

    setElementValue(id: number, value: string, type: 'service' | 'airFee' | 'nra', isFinal: boolean = false) {
        console.log(isFinal);
        const target = this.dataList.find(x => x.ticketId === id);
        const sameTypeOfPax = this.dataList.filter(x => x.paxType === target.paxType);
        sameTypeOfPax.forEach(pax => {
            const domId = `${pax.ticketId.toString()}${type === 'service' ? 's' : type === 'airFee' ? 'a' : 'nra'}`;
            const element = document.getElementById(domId) as HTMLInputElement;

            if (element !== null) {
                var valueToSet = this.processNumberField(value, isFinal);
                element.value = valueToSet.displayValue;
                if (type === 'airFee') {
                    pax.airlineFee = valueToSet.variableValue;
                } else if (type === 'service') {
                    pax.serviceCharge = valueToSet.variableValue;
                }
                else {
                    pax.nonRefundableAmount = valueToSet.variableValue;
                }
                this.calculateRefund(pax.ticketId);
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

    getRefundFee(type: 'adt' | 'child' | 'inf'): string {
        const sector = this.basicData?.basicInfo?.sector;
        const isInternational = sector === 'International';

        switch (type) {
            case 'adt':
                return isInternational
                    ? this.basicData?.appliedRule?.adtRefundFeeInternational
                    : this.basicData?.appliedRule?.adtRefundFee;
            case 'child':
                return isInternational
                    ? this.basicData?.appliedRule?.childRefundFeeInternational
                    : this.basicData?.appliedRule?.childRefundFee;
            case 'inf':
                return isInternational
                    ? this.basicData?.appliedRule?.infRefundFeeInternational
                    : this.basicData?.appliedRule?.infRefundFee;
            default:
                return '';
        }
    }

    ProcessLegInfo(): void {
        const legInfo = this.basicData.legInfo;
        let requestedLegCount = legInfo.filter(leg => leg.isLegRefundRequested)?.length ?? 0;
        let notRequestedLegCount = legInfo.filter(leg => !leg.isLegRefundRequested)?.length ?? 0;
        let cancelledLegCount = legInfo.filter(leg => leg.isCancelled)?.length ?? 0;        

        const isLegRequestedExist = this.basicData?.legInfo?.some(leg => leg.isLegRefundRequested) || false;

        const eachLegPrice = this.totalTicketPrice / requestedLegCount;
        const roundedEachLegPrice = Math.floor(eachLegPrice * 100) / 100; // Round down to 2 decimals
        let totalRoundedPrice = roundedEachLegPrice * requestedLegCount;

        if (requestedLegCount === 0 || !isLegRequestedExist) return;        

        this.allLegsRefundRequested = notRequestedLegCount == cancelledLegCount;

        if (requestedLegCount == 1 && notRequestedLegCount == cancelledLegCount) {
            legInfo.forEach(leg => {
                leg.totalPrice = parseFloat(this.totalTicketPrice.toFixed(2));
            });
            this.totalLegPriceSum = totalRoundedPrice;
            this.lockButtonIsClicked = true;
            setTimeout(() => {
                this.CheckLegPrice();
            }, 200);
        }
        else if (notRequestedLegCount == cancelledLegCount && requestedLegCount > 1) {
            let priceDifference = this.totalTicketPrice - totalRoundedPrice;
            priceDifference = parseFloat(priceDifference.toFixed(2));

            let leftOverPrice = 0;
            legInfo.filter(leg => leg.isLegRefundRequested)?.forEach((leg, index) => {
                if (index === requestedLegCount - 1) {
                    leg.totalPrice = parseFloat((roundedEachLegPrice + priceDifference).toFixed(2));
                } else {
                    leg.totalPrice = parseFloat(roundedEachLegPrice.toFixed(2));
                }
                
                leftOverPrice += leg.totalPrice;
            });
            
            this.totalLegPriceSum = leftOverPrice;
            this.lockButtonIsClicked = true;
            setTimeout(() => {
                this.CheckLegPrice();
            }, 200);
        }
    }

    processPassengerFareInfo(passengerFareInfoData: QuotationData[]): void {
        const legInfo = this.basicData.legInfo;
        const legCount = legInfo.length;
        const isLegRequestedExist = this.basicData?.legInfo?.some(leg => leg.isLegRefundRequested) || false;

        if (legCount === 0 || !isLegRequestedExist) return;
  
        if (this.editCount > 0 && !this.allLegsRefundRequested) {
            this.isPartialLegSelected = true;
            this.lockButtonIsClicked = true;
            this.totalLegPriceSum = this.totalTicketPrice;
        }

        if (!this.allLegsRefundRequested && this.editCount == 0) {
            this.totalTicketPrice = 0;
            this.isPartialLegSelected = true;
            const DataListForPartialLeg = passengerFareInfoData;

            DataListForPartialLeg.forEach(data => {
                data.basePrice = 0;
                data.tax = 0;
                data.ait = 0;
                data.discount = 0;
                data.reissueAmount = 0;
                data.total = 0;
                data.total = (data?.basePrice) + (data?.tax) + (data?.ait) + (data?.discount) + (data.reissueAmount);
                data.refundAmount = Math.round((data.total - data.serviceCharge - data.airlineFee - data.nonRefundableAmount) * 100) / 100;
                this.totalRefundAmount = this.dataList.reduce((a, b) => a + b.refundAmount, 0);
                this.totalTicketPrice += data.total;
            });
        }
    }

    InitializePreservedData() {
        this.totalTicketPriceFromDatabase = 0;
        for (let i = 0; i < this.preservedDataListFromDb.length; i++) {
            const data = this.preservedDataListFromDb[i];

            const flat = this.basicData?.appliedRule?.refundFlat;
            const sector = this.basicData?.basicInfo?.sector;
            const fare = this.basicData?.fare?.find(x => x.ticketId == data.ticketId);
            const reissue = this.basicData?.reissueFare?.find(x => x.ticketId == data.ticketId);

            const fee = (data.paxType === 'ADT')
                ? (sector === 'International'
                    ? this.basicData?.appliedRule?.adtRefundFeeInternational
                    : this.basicData?.appliedRule?.adtRefundFee)
                : (data.paxType === 'CNN' || data.paxType === 'CHD')
                    ? (sector === 'International'
                        ? this.basicData?.appliedRule?.childRefundFeeInternational
                        : this.basicData?.appliedRule?.childRefundFee)
                    : (data.paxType === 'INF')
                        ? (sector === 'International'
                            ? this.basicData?.appliedRule?.infRefundFeeInternational
                            : this.basicData?.appliedRule?.infRefundFee)
                        : 0;


            data.serviceCharge = flat === true ? fee : (Math.round((fare?.basePrice * (fee / 100)) * 100) / 100);
            data.basePrice = fare?.basePrice;
            data.tax = fare?.tax;
            data.ait = fare?.ait;
            data.discount = fare?.discount;
            data.reissueAmount = reissue?.totalCharge;
            data.total = (fare?.basePrice) + (fare?.tax) + (fare?.ait) + (fare?.discount) + (reissue?.totalCharge);
            this.totalTicketPriceFromDatabase += data.total;
        }
    }
    getRefundFeeType(): string {
        return this.basicData?.appliedRule?.refundFlat ? '(Flat)' : '(%)';
    }

    getSector(): string {
        return this.basicData?.basicInfo?.sector || '';
    }

    get showLegTable(): boolean {
        this.isLegRefundExist = this.basicData?.legInfo?.some(leg => leg.isLegRefundRequested) || false;
        return this.isLegRefundExist;
    }

    updateTotalSum(): void {
        debugger
        this.totalLegPriceSum = parseFloat(
            this.basicData.legInfo
                .reduce((sum, leg) =>
                    sum + (leg.isLegRefundRequested ? parseFloat((leg.totalPrice || 0).toFixed(2)) : 0),
                    0
                )
                .toFixed(2)
        );

        let roundedTotalTicketPriceFromDatabase = parseFloat(this.totalTicketPriceFromDatabase.toFixed(2));
        this.isTotalLegPriceExceeded = this.totalLegPriceSum > roundedTotalTicketPriceFromDatabase;
    }

    formatToTwoDecimalPlaces(leg: any): void {
        if (leg.totalPrice) {
            leg.totalPrice = parseFloat(leg.totalPrice.toFixed(2));
        }
    }

    onLockChange(event: Event): void {
        const isChecked = (event.target as HTMLInputElement).checked;
        this.lockButtonIsClicked = isChecked;
        if (isChecked) {
            this.CheckLegPrice();
        } else {
            console.log('Lock is unchecked.');
        }
    }

    checkTickedLegwiseTotalPrice(initial: boolean): void {
        this.ischeckedLegPriceZero = this.basicData?.legInfo?.some(element => element.isLegRefundRequested && element.totalPrice <= 0);
        if (!initial && this.ischeckedLegPriceZero) {
            this.notificationService.showWarning(`Legwise Total Price cannot be zero!`, 'Warning');
            return;
        }
    }

    CheckLegPrice(override: boolean = false) {
        this.CheckLegPriceValidation()
        this.CalculateChargesBasedOnLegPrice(override);
    }

    CalculateChargesBasedOnLegPrice(override: boolean = false) {
        if (!this.isTotalLegPriceExceeded && this.totalLegPriceSum > 0 && this.errorMessage.length == 0) {
            for (let i = 0; i < this.dataList.length; i++) {
                const data = this.dataList[i];

                const fullLegBasePrice = this.getOriginalValue(data.ticketId, 'basePrice') || 0;
                const fullLegTaxPrice = this.getOriginalValue(data.ticketId, 'tax') || 0;
                const fullLegAit = this.getOriginalValue(data.ticketId, 'ait') || 0;
                const fullLegDiscount = this.getOriginalValue(data.ticketId, 'discount') || 0;
                const fullLegReissueAmount = this.getOriginalValue(data.ticketId, 'reissueAmount') || 0;

                const fullLegPrice = this.totalTicketPriceFromDatabase;

                if (fullLegPrice > 0) {
                    if ((i == this.dataList.length - 1)) {
                        if (!override) {
                            data.basePrice = parseFloat(((this.totalLegPriceSum * fullLegBasePrice) / fullLegPrice).toFixed(2));
                            console.log(data.basePrice);
                        }
                    }
                    else {
                        data.basePrice = parseFloat(((this.totalLegPriceSum * fullLegBasePrice) / fullLegPrice).toFixed(2));
                        console.log(data.basePrice);
                    }

                    data.tax = parseFloat(((this.totalLegPriceSum * fullLegTaxPrice) / fullLegPrice).toFixed(2));
                    data.ait = parseFloat(((this.totalLegPriceSum * fullLegAit) / fullLegPrice).toFixed(2));
                    data.discount = parseFloat(((this.totalLegPriceSum * fullLegDiscount) / fullLegPrice).toFixed(2));
                    data.reissueAmount = parseFloat(((this.totalLegPriceSum * fullLegReissueAmount) / fullLegPrice).toFixed(2));
                }
                data.total = parseFloat(
                    (data.basePrice + data.tax + data.ait + data.discount + data.reissueAmount).toFixed(2)
                );
                data.refundAmount = Math.round((data.total - data.serviceCharge - data.airlineFee - data.nonRefundableAmount) * 100) / 100;
            }

            this.totalTicketPrice = this.dataList.reduce((a, b) => a + b.total, 0);
            this.totalTicketPrice = parseFloat(this.totalTicketPrice.toFixed(2));
            console.log("totalTicketPrice ", this.totalTicketPrice);
            this.totalRefundAmount = this.dataList.reduce((a, b) => a + b.refundAmount, 0);
            this.totalRefundAmount = parseFloat(this.totalRefundAmount.toFixed(2));

            this.CheckTotalLegPriceSum();
        }
    }

    CheckTotalLegPriceSum() {
        let priceDifference = this.totalTicketPrice - this.totalLegPriceSum;
        priceDifference = parseFloat(priceDifference.toFixed(2));
        let lastData = this.dataList[this.dataList.length - 1];
        if (priceDifference != 0) {
            lastData.basePrice = parseFloat((lastData.basePrice - (priceDifference)).toFixed(2));
            this.CheckLegPrice(true);
        }
    }

    getOriginalValue(ticketId: number, property: string): number | null {
        const originalData = this.preservedDataListFromDb.find(item => item.ticketId === ticketId);
        return originalData ? originalData[property] : null;
    }

    CheckLegPriceValidation() {
        let roundedTotalTicketPriceFromDatabase = parseFloat(this.totalTicketPriceFromDatabase.toFixed(2));
        this.isTotalLegPriceExceeded = this.totalLegPriceSum > roundedTotalTicketPriceFromDatabase;
    }
}