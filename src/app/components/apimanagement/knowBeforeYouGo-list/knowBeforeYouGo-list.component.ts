import { DatePipe } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { Component, HostListener, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { ToastrService } from 'ngx-toastr';
import { CommonService } from 'src/app/shared/service/common.service';
import { ConfirmationService } from 'src/app/shared/service/confirmation.service';
import { NotificationService } from 'src/app/shared/service/notification.service';
import { environment } from 'src/environments/environment';
import { ClientSettings } from 'src/settings/clientSettings';
import {  NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { AngularEditorConfig } from '@kolkov/angular-editor';
import{KnowBeforeYouGoListHistoryComponent} from './knowBeforeYouGo-list-history/knowBeforeYouGo-list-history.component';

@Component({
  selector: 'app-knowBeforeYouGo-list',
  templateUrl: './knowBeforeYouGo-list.component.html',
  styleUrls: ['./knowBeforeYouGo-list.component.scss']
})
export class KnowBeforeYouGoComponent implements OnInit {
  config: AngularEditorConfig = {
    editable: true,
    spellcheck: true,
    height: '10rem',
    minHeight: '5rem',
    placeholder: 'Enter text in this rich text editor....',
    defaultParagraphSeparator: 'p',
    defaultFontName: 'Arial',
    customClasses: [
      {
        name: 'Quote',
        class: 'quoteClass',
      },
      {
        name: 'Title Heading',
        class: 'titleHead',
        tag: 'h1',
      },
    ],
  };
  client: ClientSettings = new ClientSettings();
  clientInfo: any;
  public apiList = [];
  public message="";
  public selectedData=[];
  public airlineList = [];
  public cabinclassList = [];
  public countryList = [];
  public airportList = [];

  public actionPermission_list = [];
  public searchForm: FormGroup;
  public knowbeforeyougo_list = []
  pageNo: number = 1;
  pageSize = 30;
  totalRecords: number;
  isCollapsed: boolean = false;
  public zoneList = [];
  public role_List = [];
  public originAirportList = [];
  pageSizeList = [];
  searchValueChanged = false;
  pageNoChanged = false;
  public destinationAirportList = [];
  agentList = [];

  constructor(private formBuilder: FormBuilder, private confirmationService: ConfirmationService,
    
    private datePipe: DatePipe, private http: HttpClient, public _commonService: CommonService,
    private _ModalService: NgbModal,
    private router: Router, private toastr: ToastrService, private notifyService: NotificationService) {
    this.createForm();
    this.clientInfo = this.client.getClientInfo();
  }

  searchToggle() {
    this.isCollapsed = !this.isCollapsed;
    if (this.isCollapsed == false) {
      this.getAirportList();
    }
  }

  createForm() {
    this.searchForm = this.formBuilder.group({
      apiId: [null, Validators.required],
      airlineIds: [''],
      originCountryIds: [''],
      destinationCountryIds: [''],
      validFrom: [null],
      validTo: [null],
      rbDs: [''],
      cabinClass: [null, Validators.required],
      originAirportCodes: [''],
      destinationAirportCodes: [''],
      fareType: [null],
      tripType: [null],
      isActive: [true],
      roleName: [null],
      zoneIds: [''],
      pageSize: [30],
      pageNo: [1],
      agentId: [null]
    })
  }

  ngOnInit() {
    this.getMenuPermissionList();
    this.pageSizeList = this._commonService.GetItemPerPage();
    this.getApiList();
    this.getCountryList();
    this.getAirlineList();
    this.getRoleList();
    this.loadZones();
    this.agentListDropdown();
    this.cabinclassList = [
      { id: 0, name: "ALL" }, { id: 1, name: "Economy" }, { id: 2, name: "Primary Economy" }, { id: 3, name: "Business" }
    ];
    this.dynamicmarkupList();
    this.searchForm.valueChanges.subscribe(() => {
      this.searchValueChanged = true;
    });
    this.onResize(null);
  }

  dynamicmarkupList() {
    let originAirportAll = true;
    let originAirportCode = this.searchForm.controls.originAirportCodes.value;
    if (originAirportCode !== undefined && originAirportCode !== null && originAirportCode !== "") {
      originAirportCode?.map((item, index) => {
        if (item != "All Airports") {
          originAirportAll = false;
        }
      });
    }
    let destinationAirportAll = true;
    let destinationAirportCode = this.searchForm.controls.destinationAirportCodes.value;
    if (destinationAirportCode !== undefined && destinationAirportCode !== null && destinationAirportCode !== "") {
      destinationAirportCode?.map((item, index) => {
        if (item != "All Airports") {
          destinationAirportAll = false;
        }
      });
    }
    let knowbeforeyougoObJ = {
      "apiId": this.searchForm.controls.apiId?.value,
      "airlineIds": this.searchForm.controls.airlineIds.value?.toString(),
      "originCountryIds": this.searchForm.controls.originCountryIds.value?.toString(),
      "destinationCountryIds": this.searchForm.controls.destinationCountryIds.value?.toString(),
      "validFrom": this.searchForm.controls.validFrom.value,
      "validTo": this.searchForm.controls.validTo.value,
      "rbDs": this.searchForm.controls.rbDs.value?.toString(),
      "cabinClass": this.searchForm.controls.cabinClass?.value,
      "originAirportCodes": originAirportAll == true ? "ALL Airports" : this.searchForm.controls.originAirportCodes.value.toString(),
      "destinationAirportCodes": destinationAirportAll == true ? "ALL Airports" : this.searchForm.controls.destinationAirportCodes.value.toString(),
      "isActive": this.searchForm.controls.isActive.value,
      "roleName": this.searchForm.controls.roleName.value,
      "zoneIds": this.searchForm.controls.zoneIds.value?.toString(),
      "agentId": this.searchForm.controls.agentId.value
    };
    const pageNoToSend = this.searchValueChanged && !this.pageNoChanged ? 1 : this.searchForm.get('pageNo').value ?? 1;
    const pageSizeToSend = this.searchValueChanged ? this.searchForm.get('pageSize').value ?? 30 : this.pageSize;
    this.searchForm.patchValue({
      pageNo: pageNoToSend
    });
    console.log('knowbeforeyougoObJ: ', knowbeforeyougoObJ);

    this._commonService.postData(environment.knowBeforeYouGoList + `?isPageLoading=${false}&pageNumber=${pageNoToSend}&pageSize=${pageSizeToSend}`,
      knowbeforeyougoObJ).subscribe(
        (res: any) => {
          this.knowbeforeyougo_list = res.data;
          this.knowbeforeyougo_list.forEach((item) => {
            const od = /,/gi;
            item.originAirportCodesToShow =item.originAirportCodes==''?'All': item.originAirportCodes?.replace(od, ' | ');
            item.destinationAirportCodesToShow =item.destinationAirportCodes ==''?'All':item.destinationAirportCodes?.replace(od, ' | ');
            item.originCountryCodesToShow = item.originCountryCodes?.replace(od, ' | ');
            item.destinationCountryCodesToShow = item.destinationCountryCodes?.replace(od, ' | ');
            item.markupTypeToShow = item.markupTypeId == 1 ? "Percentage" : item.markupTypeId == 2 ? "Flat" : "Not Set";
            item.markupTypeToShowImport = item.markupTypeIdImport == 1 ? "Percentage" : item.markupTypeIdImport == 2 ? "Flat" : "Not Set";
            item.markupApplyOnToShow = item.markupApplyOn == 1 ? "Total Price" : item.markupApplyOn == 2 ? "Base Price" : "Not Set";
            item.markupApplyOnToShowImport = item.markupApplyOnImport == 1 ? "Total Price" : item.markupApplyOnImport == 2 ? "Base Price" : "Not Set";
            item.commissionTypeToShow = item.commissionTypeId == 1 ? "Percentage" : item.commissionTypeId == 2 ? "Flat" : "Not Set";
            item.commissionTypeToShowImport = item.commissionTypeIdImport == 1 ? "Percentage" : item.commissionTypeIdImport == 2 ? "Flat" : "Not Set";
            item.fareTypeToShow = item.fareType == 1 ? "Private" : item.fareType == 2 ? "Public" : "Not Set";
            item.fareTypeToShowImport = item.fareTypeImport == 1 ? "Private" : item.fareTypeImport == 2 ? "Public" : "Not Set";
            item.commissionApplyOnToShow = item.commissionApplyOn == 1 ? "Total Price" : item.commissionApplyOn == 2 ? "Base Price" : "Not Set";
            item.applyForToShow = item.applyFor == 1 ? "Per Booking" : item.applyFor == 2 ? "Per Passenger" : "Not Set";
            item.tripTypeToShow = item.tripType == 1 ? "One Way" : item.tripType == 2 ? "Round Trip" : item.tripType == 3 ? "Multi City" : "Not Set";
            item.zoneNamesToShow = item.zoneNames ? item.zoneNames?.replace(od, '\n') : "Not Set";
            const targetAgent = this.agentList.find(f => f.id == item.agentId)
            item.agentNameAndCode = targetAgent == null ? "Not Set" : targetAgent.name;
            //item.body="~"+item.body+"~";
          });
          this.totalRecords = res.totalRecords;
          this.pageSize = res.pageSize;
          this.pageNo = res.currentPageNumber;
          console.log(this.knowbeforeyougo_list)
        },
        (error) => {
          console.log(error)
        }
      );
    this.pageNoChanged = false;
    this.searchValueChanged = false;
  }

  createEvent() {
    localStorage.setItem("rowData", "");
    this.router.navigate(['/apis/knowbeforeyougo-entry/Add']);
  }

  customEvent(event, data) {
    switch (event) {
      case 'editEvent':
        console.log(data)
        data.makeCopy = false;
        localStorage.setItem("rowData", JSON.stringify(data));
        this.router.navigate(['/apis/knowbeforeyougo-entry/Edit']);
        break;
      case 'copyEvent':
        console.log(data)
        data.makeCopy = true;
        localStorage.setItem("rowData", JSON.stringify(data));
        this.router.navigate(['/apis/knowbeforeyougo-entry/Copy']);
        break;
      case 'deleteEvent':
        this.deleteConfirm(data);
        break;
      case 'logEvent':
        localStorage.setItem("dynamicMarkupData", JSON.stringify(data));
        window.open('/reports/dynamicmarkup-log/' + data.id, '_blank');
    }
  }

  deleteConfirm(data) {
    this.confirmationService.confirm('md', 'Are you sure?', 'Want to delete ' + data.apiName)
      .then((confirmed) => {
        if (confirmed) {
          this._commonService.putData(environment.deleteKnowBeforeYouGo + "/" + data.id, null).subscribe(
            (res: any) => {
              console.log(res)
              this.notifyService.showSuccess("Know Before You Go successfully deleted..", "Thanks!");
              this.dynamicmarkupList();
            },
            (error) => {
              console.log(error);
              this.notifyService.showWarning("Know Before You Go not deleted..", "Fail!");
            }
          );
        }
      })
      .catch((err) => {
        console.log(err)
      });
  }

  pageChangeEvent(pageNo: number) {
    this.searchForm.patchValue({
      pageNo
    });
    this.pageNoChanged = true;
    this.dynamicmarkupList();
  }

  getApiList() {

    this._commonService.getData(environment.apiDrpodownList).subscribe(
      (res: any) => {
        this.apiList = res;
      });
  }

  getAirlineList() {
    this._commonService.getData(environment.airlineListDropdown).subscribe(
      (res: any) => {
        this.airlineList = res;
      });
  }

  getCountryList() {

    this._commonService.getData(environment.countryDrpodownList).subscribe(
      (res: any) => {
        this.countryList = res;
      });
  }

  getAirportList() {
    this._commonService.getData(environment.AirportsDropdown).subscribe(
      (res: any) => {
        this.airportList = res;
        this.airportList.push({ code: "All Airports" })
      });
  }

  getRoleList() {
    this._commonService.getData(environment.roleDropdownList).subscribe(
      (res: any) => {
        this.role_List = res.filter(f => f.id == 2 || f.id == 3 || f.id == 5 || f.id == 6 || f.id == 19);
      });
  }

  loadZones() {
    this._commonService.getData(environment.zoneDropdownList).subscribe(
      (res: any) => {
        this.zoneList = res;
      });
  }

  loadOriginAirports() {
    let paramObj = { countryIds: this.searchForm.controls.originCountryIds.value.toString() }
    this._commonService.postData(environment.AirportsByCountryDropdown, paramObj).subscribe(
      (res: any) => {
        this.originAirportList = res;
        this.originAirportList.push({ code: "All Airports" })
      });

  }

  loadDestinationAirports() {
    let paramObj = { countryIds: this.searchForm.controls.destinationCountryIds.value.toString() }
    this._commonService.postData(environment.AirportsByCountryDropdown, paramObj).subscribe(
      (res: any) => {
        this.destinationAirportList = res;
        this.destinationAirportList.push({ code: "All Airports" })
      });
  }

  onSearch() {
    this.dynamicmarkupList();
  }

  clearForm() {
    this.searchForm.reset();
    this.searchForm.controls.isActive.setValue(true);
    this.searchForm.controls.pageSize.setValue(30);
  }

  setDate(day) {
    var tempFromDate = this.datePipe.transform(new Date().setDate(new Date().getDate() - Number(day)), 'yyyy-MM-dd');
    var tempToDate = this.datePipe.transform(new Date(), 'yyyy-MM-dd');
    if (tempFromDate != this.searchForm.controls.validFrom.value || tempToDate != this.searchForm.controls.validTo.value) {
      this.searchForm.patchValue({
        validFrom: this.datePipe.transform(new Date().setDate(new Date().getDate() - Number(day)), 'yyyy-MM-dd'),
        validTo: this.datePipe.transform(new Date(), 'yyyy-MM-dd')
      });
    }
    this.searchForm.controls.pageNo.setValue(1);
    this.onSearch();
  }

  searchCollapse() {
    this.isCollapsed = !this.isCollapsed;
    this.onResize(null);
  }

  @HostListener('window:resize', ['$event'])
  onResize(event: any) {
    setTimeout(() => {
      const style = window.getComputedStyle(document.getElementById('main-page-body'));
      const searchElement = document.getElementById('search');
      const targetDiv = document.getElementById('auto-height');
      if (targetDiv) {
        targetDiv.style.maxHeight = searchElement ? `calc(100vh - ${style.marginTop} - ${searchElement.clientHeight}px - 100px)` :
          `calc(100vh - ${style.marginTop} - 100px`;
      }
    }, .5);
  }

  getMenuPermissionList() {
    this._commonService.GetRoleWiseActionsPermission(this.router.url).subscribe(
      (res: any) => {
        this.actionPermission_list = res;
      },
      (error) => {
        console.log(error);
        this.actionPermission_list = [];
      }
    );
  }

  agentListDropdown() {
    this._commonService.getData(environment.b2bUserDropdown)
      .subscribe((res: any) => {
        this.agentList = res;
      });
  }
  openHistory(data) {
    const modalRef = this._ModalService.open(KnowBeforeYouGoListHistoryComponent, {
      size: 'xl',
      backdrop: 'static',
      scrollable: true
    });
    modalRef.componentInstance.data = data;
  
    modalRef.result.then(() => {
    });
}

ShowMessage(content, data) {
  if (data != null) {
    this.selectedData[0]=data;

    this._ModalService.open(content, { size: 'xl', ariaLabelledBy: 'modal-basic-title' }).result.then((result) => {
      
    }, (reason) => {
      
    });
  }
 
}
Close(content) {


    this._ModalService.dismissAll(content );
  
 
}


}
