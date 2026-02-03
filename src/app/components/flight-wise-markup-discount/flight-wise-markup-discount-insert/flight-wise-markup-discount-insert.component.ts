import { DatePipe } from '@angular/common';
import { Component, Input, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
import { CommonService } from 'src/app/shared/service/common.service';
import { NotificationService } from 'src/app/shared/service/notification.service';
import { environment } from 'src/environments/environment';

@Component({
    selector: 'app-flight-wise-markup-discount-insert',
    templateUrl: 'flight-wise-markup-discount-insert.component.html',
    styleUrls: ['flight-wise-markup-discount-insert.component.scss']
})
export class FlightWiseMarkupDiscountInsertComponent implements OnInit {

    @Input() title: string;
    @Input() btnOkText: string;
    @Input() btnCancelText: string;
    @Input() airlineList: any;
    @Input() data: any;

    public modalForm: FormGroup;

    flightNumberList = [];
    public triptypeList = [];
    public AirportList = [];
    
    constructor(
        private activeModal: NgbActiveModal,
        private datePipe: DatePipe,
        private formBuilder: FormBuilder,
        private notifyService: NotificationService,
        private commonService: CommonService,
    ) {
        this.createForm();
    }

    ngOnInit(): void {        
        this.loadOriginAirports();
        this.triptypeList = [
            { id: 1, name: "One Way" }, { id: 2, name: "Round Trip" }, { id: 3, name: "Multi City" }
          ];
        if (this.data !== null && this.data !== undefined) {
            console.log(this.data, 'data');
            this.modalForm.patchValue({
                id: this.data.id,
                airlineCodes: this.data.airlineCodes.split(','),
               // startDate: this.getDateWithoutTime(this.data.startDate),// === null ? null : new Date(this.data.startDate),
                //endDate: this.getDateWithoutTime(this.data.endDate),// === null ? null : new Date(this.data.endDate),
                startDate: this.data.startDate,// === null ? null : new Date(this.data.startDate),
                endDate: this.data.endDate,// === null ? null : new Date(this.data.endDate),
                flightNumbers: this.data.flightNumbers,
                // markupFlat: this.data.markupFlat,
                // markup: this.data.markup,
                comissionFlat: this.data.comissionFlat,
                comission: this.data.comission,
                source: this.data.source,
                destination: this.data.destination,
                journeyType: this.data.journeyType,
            });
            this.flightNumberList = this.data.flightNumbers.split(',');
        }
    }

    createForm() {
        this.modalForm = this.formBuilder.group({
            id: [null],
            airlineCodes: [null, Validators.required],
            startDate: [null],
            endDate: [null],
            journeyType:[null, Validators.required],
            source:[null, Validators.required],
            destination:[null, Validators.required],
            flightNumbers: [null, Validators.required],
            // markupFlat: [true, Validators.required],
            // markup: [0, Validators.required],
            comissionFlat: [true, Validators.required],
            comission: [0, Validators.required],
            adminPin: [null, Validators.required],
            individualFlightNumber: [null],
        });
    }



    onSubmit() {
        if (this.modalForm.valid) {
            const onjToSend = {
                id: (this.modalForm.get('id').value) ?? 0,
                airlineCodes: (this.modalForm.get('airlineCodes').value)?.join(','),
                startDate: this.datePipe.transform(this.modalForm.get('startDate').value, 'yyyy-MM-dd hh:mm:ss'),
                endDate: this.datePipe.transform(this.modalForm.get('endDate').value, 'yyyy-MM-dd hh:mm:ss'),
                flightNumbers: this.modalForm.get('flightNumbers').value,
               // markupFlat: this.modalForm.get('markupFlat').value,
                //markup: this.modalForm.get('markup').value,
                comissionFlat: this.modalForm.get('comissionFlat').value,
                source: this.modalForm.get('source').value,
                destination: this.modalForm.get('destination').value,
                journeyType: this.modalForm.get('journeyType').value,
                comission: this.modalForm.get('comission').value,
                adminPin: this.modalForm.get('adminPin').value
            }

            const url = onjToSend.id == 0 ? environment.addFlightNumberWiseMarkupComission : environment.updateFlightNumberWiseMarkupComission;

            this.commonService.postData(url, onjToSend).subscribe(
                (res: any) => {
                    if (res.isSuccess) {
                        this.notifyService.showSuccess(res.message, 'Success!');
                        this.activeModal.close(true);
                    } else {
                        this.notifyService.showError(res.message, 'Failed');
                    }
                },
                () => {
                    this.notifyService.showWarning('Something Went Wrong', 'Error');
                }
            );
        } else {
            this.modalForm.markAllAsTouched();
            this.notifyService.showWarning('Look for Red Messages', 'Invalid Data');
        }
    }

    public decline() {
        this.activeModal.close(false);
    }

    processFlightNumbers() {
        const airlineCode = this.modalForm.get('individualFlightNumber').value;
        if (airlineCode.trim().endsWith(',')) {
            const split = ((airlineCode.split(','))[0]).split('-');
            if (split.length >= 2) {
                const code: string = split[0];
                const number: string = split[1];
                if (code.trim() === '' || number.trim() === '') {
                    this.notifyService.showWarning('Invalid Format', 'Warning');
                    return;
                }
                const airlineCodes = this.modalForm.get('airlineCodes').value;
                if (airlineCodes === null || airlineCodes === undefined || airlineCodes.length === 0) {
                    this.notifyService.showWarning('Please Select Airline', 'Warning');
                    return;
                }
                else {
                    const target = airlineCodes?.find((x: string) => x.toLowerCase() === code.toLowerCase());
                    if (target !== null && target !== undefined && target.trim() !== '') {
                        const toAdd = code.toUpperCase() + '-' + number;
                        const exists = this.flightNumberList.find(x => x === toAdd);
                        if (!(exists !== null && exists !== undefined && exists.trim() !== '')) {
                            this.flightNumberList.push(toAdd);
                            this.modalForm.patchValue({
                                individualFlightNumber: null,
                                flightNumbers: this.flightNumberList.join(',')
                            });
                        } else {
                            this.notifyService.showWarning('Flight Number Already Exists', 'Warning');
                            return;
                        }
                    }
                    else {
                        this.notifyService.showWarning('Invalid Airline Code', 'Warning');
                        return;
                    }
                }
            } else {
                this.notifyService.showWarning('Invalid Format', 'Warning');
                return;
            }
        }
    }

    removeFlightNumber(value) {
        const target = this.flightNumberList.find(x => x === value)
        if (target !== null && target !== undefined && target.trim() !== '') {
            this.flightNumberList = this.flightNumberList.filter(x => x !== value);
            this.modalForm.patchValue({
                flightNumbers: this.flightNumberList.join(',')
            });
        }
    }

    processAirline() {
        const airlineCodes = this.modalForm.get('airlineCodes').value;
        if (airlineCodes === null || airlineCodes === undefined || airlineCodes.length === 0) {
            this.flightNumberList = [];
        } else {
            let tempList = [];
            this.flightNumberList.forEach(element => {
                const split = element.split('-');
                const exists = airlineCodes.find(x => x.toLowerCase() === split[0].toLowerCase());
                if (exists !== null && exists !== undefined && exists.trim() !== '') {
                    tempList.push(element);
                }
            });
            this.flightNumberList = tempList;
        }
        this.modalForm.patchValue({
            flightNumbers: this.flightNumberList.join(',')
        });
    }

    getDateWithoutTime(dateInput) {
        if (dateInput === null || dateInput === undefined || dateInput === '') {
            return null;
        } else {
            var startDate = new Date(dateInput);
            var year = startDate.getFullYear();
            var month = startDate.getMonth() + 1;
            var day = startDate.getDate();
            var formattedDate = year + '-' + (month < 10 ? '0' : '') + month + '-' + (day < 10 ? '0' : '') + day;
            return formattedDate;
        }
    }

    loadOriginAirports() {
      
        this.commonService.getData(environment.AirportsDropdown).subscribe(
          (res: any) => {
            this.AirportList = res;
           // this.originAirportList.push({ code: "All Airports" });     
          },
          () => {
            this.notifyService.showError("Could Not Load Airport ", "Error");
          }
        );
   }
//    loadDestinationAirports() {
      
//     this.commonService.getData(environment.AirportsDropdown).subscribe(
//       (res: any) => {
//         this.destinationAirportList = res;
//         //this.destinationAirportList.push({ code: "All Airports" });     
//       },
//       () => {
//         this.notifyService.showError("Could Not Load Airport ", "Error");
//       }
//     );
// }
}
