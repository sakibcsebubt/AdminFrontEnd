import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { NgbCalendar } from '@ng-bootstrap/ng-bootstrap';
import { CommonService } from 'src/app/shared/service/common.service';
import { NotificationService } from 'src/app/shared/service/notification.service';
import { environment } from 'src/environments/environment';

@Component({
  selector: 'app-note-entry',
  templateUrl: './note-entry.component.html',
  styleUrls: ['./note-entry.component.scss']
})
export class NoteEntryComponent implements OnInit {
  note: any;
  public noteForm: FormGroup;
  public isEdit: boolean = false;
  public makeCopy: boolean = false;

  agentList = [];
  public apiList = [];
  seconderyApiList = [];
  public airlineList = [];
  public countryList = [];
  public airportList = [];
  public taxesImport = [];
  public triptypeList = [];
  public originAirportList = [];
  public destinationAirportList = [];

  constructor(private calendar: NgbCalendar,
    private formBuilder: FormBuilder,
    private router: Router,
    private commonSevice: CommonService,
    private notifyService: NotificationService
  ) {
    this.createForm();
  }

  createForm() {
    this.noteForm = this.formBuilder.group({
      id: [0],
      seconderyApiId: [null],
      rbDs: [''],
      sequentialAirports: [''],
      note: [null],
      airlineIds: [''],
      originCountryIds: [''],
      destinationCountryIds: [''],
      apiId: [null, Validators.required],
      originAirportCodes: [''],
      destinationAirportCodes: [''],
      isActive: [true],
      agentId: [null]
    }, { validator: this.customValidationFunction })
  }

  customValidationFunction(formGroup) {
  }

  ngOnInit() {
    this.triptypeList = [
      { id: 1, name: "One Way" }, { id: 2, name: "Round Trip" }, { id: 3, name: "Multi City" }
    ];

    this.getApiList();
    this.getCountryList();
    this.getAirlineList();
    this.agentListDropdown();
    this.getAirportList();

    if (localStorage.getItem("rowData") != "") {
      this.note = JSON.parse(localStorage.getItem("rowData"));
      console.log(this.note);
      this.isEdit = true;
      this.makeCopy = this.note.makeCopy;
      
      if (this.makeCopy === true) {
        this.note.id = 0
      }

      this.noteForm.patchValue({
        id: this.note.id ?? 0,
        apiId: this.note.apiId,
        note: this.note.note,
        rbDs: this.note.rbDs,
        sequentialAirports: this.note.sequentialAirports != "" ? this.note.sequentialAirports.split(',').map(String) : "",
        airlineIds: this.note.airlineIds != "" ? this.note.airlineIds.split(',').map(Number) : "",
        originCountryIds: this.note.originCountryIds != "" ? this.note.originCountryIds.split(',').map(Number) : "",
        destinationCountryIds: this.note.destinationCountryIds != "" ? this.note.destinationCountryIds.split(',').map(Number) : "",
        originAirportCodes: this.note.originAirportCodes != "" ? this.note.originAirportCodes.split(',') : "",
        destinationAirportCodes: this.note.destinationAirportCodes != "" ? this.note.destinationAirportCodes.split(',') : "",
        isActive: this.note.isActive,
        agentId: this.note.agentId
      });
      
      this.loadOriginAirports(true);
      this.getSeconderyApiList(this.note.apiId);
      this.noteForm.controls.originAirportCodes.setValue(this.note.originAirportCodes != "" ? this.note.originAirportCodes.split(',')[0] : "");
      this.noteForm.controls.destinationAirportCodes.setValue(this.note.destinationAirportCodes != "" ? this.note.destinationAirportCodes.split(',')[0] : "");
    }
  }

  onSubmit() {
    if (this.noteForm.invalid) {
      this.notifyService.showWarning("Please fill all mandatory fields.", "Warning");
    } else {
      let originAirportAll = false;
      let originAirportCode = this.noteForm.controls.originAirportCodes.value;
      let destinationAirportAll = false;
      let destinationAirportCode = this.noteForm.controls.destinationAirportCodes.value;

      let noteObj = {
        "note": this.noteForm.controls.note.value,
        "id": this.noteForm.controls.id.value ?? 0,
        "apiId": this.noteForm.controls.apiId.value,
        "isActive": this.noteForm.controls.isActive.value,
        "rbDs": this.noteForm.controls.rbDs.value?.toString() ?? '',
        "sequentialAirports": this.noteForm.controls.sequentialAirports.value?.toString() ?? '',
        "airlineIds": this.noteForm.controls.airlineIds.value?.toString() ?? '',
        "originCountryIds": this.noteForm.controls.originCountryIds.value?.toString() ?? '',
        "destinationCountryIds": this.noteForm.controls.destinationCountryIds.value?.toString() ?? '',
        "originAirportCodes": originAirportAll == false ? this.noteForm.controls.originAirportCodes.value?.toString() : "ALL Airports",
        "destinationAirportCodes": destinationAirportAll == false ? this.noteForm.controls.destinationAirportCodes.value?.toString() : "ALL Airports",
        agentId: this.noteForm.controls.agentId.value
      };

      if ((this.noteForm.controls.id.value ?? 0) === 0) {
        this.commonSevice.postData(environment.noteEntry, noteObj).subscribe(
          (res: any) => {
            if (res?.item1) {
              this.notifyService.showSuccess("Note successfully created..", "Thanks!");
              this.noteForm.reset();
              this.noteForm.controls.isActive.setValue(true);
            } else {
              this.notifyService.showWarning("Note not created..", "Fail!");
            }
          },
          (error) => {
            this.notifyService.showWarning("Note not created..", "Fail!");
          }
        );
      } else {
        this.commonSevice.putData(environment.updateNote, noteObj).subscribe(
          (res: any) => {
            if (res?.item1) {
              this.notifyService.showSuccess("Note successfully updated..", "Thanks!");
              this.router.navigate(['/notes/note-list']);
              this.noteForm.reset();
            } else {
              this.notifyService.showWarning("Note not updated..", "Fail!");
            }
          },
          (error) => {
            this.notifyService.showWarning("Note not updated..", "Fail!");
          }
        );
      }
    }
  }

  backToList() {
    this.router.navigate(['/notes/note-list']);
  }

  getApiList() {
    this.commonSevice.getData(environment.apiDrpodownList).subscribe(
      (res: any) => {
        this.apiList = res;
      },
      error => {}
    );
  }

  getAirlineList() {
    this.commonSevice.getData(environment.airlineListDropdown).subscribe(
      (res: any) => {
        this.airlineList = res;
      },
      error => {}
    );
  }

  getCountryList() {
    this.commonSevice.getData(environment.countryDrpodownList).subscribe(
      (res: any) => {
        this.countryList = res;
      },
      error => {}
    );
  }

  getAirportList() {
    this.commonSevice.getData(environment.AirportsDropdown).subscribe(
      (res: any) => {
        this.airportList = res;
        this.airportList.push({ code: "All Airports" })
      },
      error => {}
    );
  }


  loadOriginAirports(init = false) {
    let paramObj = { countryIds: this.noteForm.controls.originCountryIds.value.toString() }
    this.commonSevice.postData(environment.AirportsByCountryDropdown, paramObj).subscribe(
      (res: any) => {
        if(init == false){
          this.noteForm.controls.originAirportCodes.reset();
        }
        this.originAirportList = res;
        this.originAirportList.push({ code: "All Airports" });
        if (init) {
          this.loadDestinationAirports(init);
        }
      },
      () => {
        this.notifyService.showError("Could Not Load Airport For Selected Country", "Error");
      }
    );

  }

  loadDestinationAirports(init = false) {
    let paramObj = { countryIds: this.noteForm.controls.destinationCountryIds.value.toString() }
    this.commonSevice.postData(environment.AirportsByCountryDropdown, paramObj).subscribe(
      (res: any) => {
        if(init == false){
          this.noteForm.controls.destinationAirportCodes.reset();
        }
        this.destinationAirportList = res;
        this.destinationAirportList.push({ code: "All Airports" })
      },
      () => {
        this.notifyService.showError("Could Not Load Airport For Selected Country", "Error");
      }
    );
  }

  agentListDropdown() {
    this.commonSevice.getData(environment.b2bUserDropdown)
      .subscribe((res: any) => {
        this.agentList = res;
      });
  }

  getSeconderyApiList(primaryApiId: number, clear: boolean = false) {
    if (clear === true) {
      this.noteForm.controls.seconderyApiId.setValue(null);
    }
    this.seconderyApiList = [];
    if (primaryApiId !== null && primaryApiId !== undefined && primaryApiId !== 0) {
      this.commonSevice.getData(environment.seconderyApiInfoList
        + `?pageNumber=${1}&pageSize=${3000}&primaryApiId=${primaryApiId}`)
        .subscribe((res: any) => {
          if (res.isSuccess === true) {
            this.seconderyApiList = res.data.data;
          } else {
            this.notifyService.showError("Fail", "Something Went Wrong Loading Secondery Supplier List");
          }
        }, () => {
          this.notifyService.showError("Error", "Something Went Wrong Loading Secondery Supplier List");
        });
    }
  }

  splitString(str: string, separator: string): string[] {
    var result = str.split(separator);
    result.forEach(x => x.trim());
    return result;
  }

  isNullOrEmpty(value: string | null | undefined): boolean {
    return value === null || value === undefined || value.trim() === "";
  }
}


