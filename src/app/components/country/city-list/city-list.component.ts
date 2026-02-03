import { Component, HostListener, OnInit } from '@angular/core';
import { FormBuilder, FormControl, FormGroup } from '@angular/forms';
import { ModalDismissReasons, NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { CommonService } from 'src/app/shared/service/common.service';
import { ConfirmationService } from 'src/app/shared/service/confirmation.service';
import { NotificationService } from 'src/app/shared/service/notification.service';
import { environment } from 'src/environments/environment';
import { CityListLogHistoryComponent } from '../city-list-log-history/city-list-log-history.component';

@Component({
  selector: 'app-city-list',
  templateUrl: './city-list.component.html',
  styleUrls: ['./city-list.component.scss']
})
export class CityListComponent implements OnInit {

  dropdownCountryList=[]; 
  DropdownCityList = [];
  isCollapsed = false;
  public reportForm: FormGroup;
  public modalForm:FormGroup;
  public closeResult: string;
  public isCreate=true;
  cityList = [];
  pageSizeList = [];
  searchValueChanged = false;
  pageNoChanged = false;
  currentpageNo: number = 1;
  pageSize = 30;
  totalRecords: number;
  

  constructor(private commonService: CommonService, 
    private formBuilder: FormBuilder,
    private modalService: NgbModal,
    private notifyService: NotificationService,
    private confirmationService:ConfirmationService,) {
    this.createform();
  }

  ngOnInit(): void {
    this.pageSizeList = this.commonService.GetItemPerPage();

    this.reportForm.valueChanges.subscribe(() => {
      this.searchValueChanged = true;
    }); 
    this.getDropDownCountryList();
    this.getCityList();
    this.onResize();
  }

  createform() {
    this.reportForm = this.formBuilder.group({
      countryId: [null],
      Id: [null], 
      Name:[null],
      pageSize: [30],
      pageNo: [1]
    });

    this.modalForm= this.formBuilder.group({
       Id:[null],
       Name:[null],
       countryId:[null]
    });
  }
  getCityList() { 
    const pageNumber = this.searchValueChanged && !this.pageNoChanged ? this.currentpageNo : this.reportForm.get('pageNo').value ?? this.currentpageNo;
    const pageSize = this.searchValueChanged ? this.reportForm.get('pageSize').value ?? 30 : this.pageSize;
    const countryId = this.reportForm.get('countryId').value; 
    const cityId = this.reportForm.get('Id').value; 

    let url = environment.getCityList + `?pageNo=${pageNumber}&pageSize=${pageSize}`;
   
    if(countryId)
      url+= `&countryId=${countryId}`;
    if (cityId)
      url += `&cityId=${cityId}`; 

    this.commonService.getData(url).subscribe(
      (res: any) => {  
        this.cityList = res.data; 
        this.totalRecords = res.totalRecords;
        this.pageSize = res.pageSize;
        this.currentpageNo = res.currentPageNumber; 
        this.pageNoChanged = false;
        this.searchValueChanged = false;
      });
  }

  pageChangeEvent(pageNo) {
    this.reportForm.patchValue({
      pageNo
    });
    this.pageNoChanged = true;
    this.currentpageNo= pageNo;
    this.getCityList();
  }
  clearForm() {
    this.reportForm.reset();
    this.reportForm.patchValue({
      countryId: null, 
      Id:null,
      Name:null,
      pageSize: 30
    });
    this.DropdownCityList=[];
    this.dropdownCountryList=[];
    this.getDropDownCountryList();
  } 

  CountryWiseDropdownCityListSelect(countryId) { 
    
      this.commonService.getData(environment.dropdownCityListbyCountryId+`?id=${countryId}`).subscribe(
        (res: any) => { 
          this.DropdownCityList = res;
          if (this.DropdownCityList.length > 0) {
            this.reportForm.patchValue({
              Id: null
            });
          }
          console.log(this.DropdownCityList)
        }); 
  } 
  getDropDownCountryList()
  {
    this.commonService.getData(environment.getDropDownCountryList).subscribe
    ((res:any)=>{
      this.dropdownCountryList= res;
    });
  }
  searchCollapse() {
    this.isCollapsed = !this.isCollapsed;
    this.onResize();
  }
  openCreateActionForm(content, data:any) { 
    this.isCreate=true;
    if (data != null) {
      this.isCreate=false;
      this.modalForm.reset();
      this.modalForm.controls.Name.setValue(data.name); 
      this.modalForm.controls.Id.setValue(data.id); 
      this.modalForm.controls.countryId.setValue(data.countryId);

      this.modalService.open(content, { size: 'md', ariaLabelledBy: 'modal-basic-title' }).result.then((result) => {
        this.closeResult = `Closed with: ${result}`;
      }, (reason) => {
        this.closeResult = `Dismissed ${this.getDismissReason(reason)}`;
      });
    }
    else {
      this.modalForm.reset(); 
      this.modalService.open(content, { size: 'md', ariaLabelledBy: 'modal-basic-title' }).result.then((result) => {
        this.closeResult = `Closed with: ${result}`;
      }, (reason) => {
        this.closeResult = `Dismissed ${this.getDismissReason(reason)}`;
      });
    }
    
  }
  private getDismissReason(reason) {
    if (reason === ModalDismissReasons.ESC) {
      return 'by pressing ESC';
    } else if (reason === ModalDismissReasons.BACKDROP_CLICK) {
      return 'by clicking on a backdrop';
    } else {
      return `with: ${reason}`;
    }
  }
  onClickCreateAction()
  {
    const actionObj = {
      Id: this.modalForm.controls.Id.value ?? 0,
      Name: this.modalForm.controls.Name.value, 
      countryId:this.modalForm.controls.countryId.value
    }
    if (this.modalForm.controls.Id.value === null) { 
      this.commonService.postData(environment.addCity, actionObj).subscribe(
        (res: any) => {
          if (res.isSuccess == true) {
            this.notifyService.showSuccess("City successfully created..", "Thanks!"); 
            this.modalService.dismissAll();
            this.modalForm.reset();
            this.getCityList();
          }
          else {
            this.notifyService.showWarning(res.message, "Fail!");
          }
        },
        (error) => {
          this.notifyService.showWarning("City not created..", "Fail!");
          console.log(error)
        }
      );
    }
    else {  
      this.commonService.putData(environment.updateCity, actionObj).subscribe(
        (res: any) => {
          if (res.isSuccess == true) {
            this.notifyService.showSuccess("City successfully updated..", "Thanks!"); 
            this.modalService.dismissAll();
            this.modalForm.reset();
            this.getCityList();
          }
          else {
            this.notifyService.showWarning(res.message, "Fail!");
          }
        },
        (error) => {
          this.notifyService.showWarning("City not updated..", "Fail!");
          console.log(error)
        }
      );
    }
  }
  RemoveAction(data)
  {
       this.deleteConfirm(data);
  }
  deleteConfirm(data) {
    this.confirmationService.confirm('md','Are you sure?', 'Want to delete '+ data.name)
    .then((confirmed) => {
      if(confirmed){
        this.commonService.deleteData(environment.deleteCity+`?id=${data.id}`).subscribe(
          (res: any) => {
            this.notifyService.showSuccess("City successfully deleted..","Thanks!");
            this.modalForm.reset();
            this.getCityList();
          },
          (error) => {
            console.log(error);
            this.notifyService.showWarning("City not deleted..","Fail!");
          }
        );
      }
    })
    .catch((err) =>
    {
      console.log(err)
    });
  }

  openHistory(data)
  { 
    const modalRef = this.modalService.open(CityListLogHistoryComponent, {size: 'xl', backdrop: 'static', scrollable: true});
    modalRef.componentInstance.title = 'Log History City';
    modalRef.componentInstance.btnOkText = 'Save';
    modalRef.componentInstance.btnCancelText = 'Abort';
    modalRef.componentInstance.data = data;
  }
@HostListener('window:resize', ['$event'])
  onResize() {
    setTimeout(() => {
      const style = window.getComputedStyle(
        document.getElementById('main-page-body')
      );
      const searchElement = document.getElementById('search');
      const targetDiv = document.getElementById('auto-height');
      if (targetDiv) {
        targetDiv.style.maxHeight = searchElement
          ? `calc(100vh - ${style.marginTop} - ${searchElement.clientHeight}px - 110px)`
          : `calc(100vh - ${style.marginTop} - 320px`;
      }
    }, 0.5);
  }

}
