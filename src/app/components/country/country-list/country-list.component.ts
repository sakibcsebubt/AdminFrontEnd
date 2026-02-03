import { Component, HostListener, OnInit } from '@angular/core';
import { FormBuilder, FormGroup} from '@angular/forms'; 
import { ModalDismissReasons, NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { CommonService } from 'src/app/shared/service/common.service'; 
import { ConfirmationService } from 'src/app/shared/service/confirmation.service';
import { NotificationService } from 'src/app/shared/service/notification.service';
import { environment } from 'src/environments/environment';
import { CountryListLogHistoryComponent } from '../country-list-log-history/country-list-log-history.component';

@Component({
  selector: 'app-country-list',
  templateUrl: './country-list.component.html',
  styleUrls: ['./country-list.component.scss']
})
export class CountryListComponent implements OnInit {
  isCollapsed = false; 
  searchValueChanged = false;
  pageNoChanged = false; 
  currentpageNo: number = 1;
  pageSize = 30;

  totalRecords: number; 
  pageNo=1;
  pageSizeList = [];
  dropdownCountryList=[];
  public CountryList=[];

  public CountryAddForm: FormGroup; 
  public ModalForm : FormGroup;
  public closeResult: string;

  constructor(private modalService: NgbModal
             ,private formBuilder: FormBuilder, 
              public _commonService: CommonService,
              private notifyService: NotificationService,
              private confirmationService:ConfirmationService, ) {  
      this.getDropDownCountryList();
      this.createform();
     } 

  ngOnInit(): void {
    this.pageSizeList = this._commonService.GetItemPerPage();
    this.CountryAddForm.valueChanges.subscribe(() => {
      this.searchValueChanged = true;
    });  
    this.getCountryList(); 
  }
  createform() 
  {
    this.CountryAddForm = this.formBuilder.group({
      name: [''], 
      id:[null], 
      code:[null], 
      dialCode:[null],
      pageSize: 30,
      pageNo:1,
    });

    this.ModalForm = this.formBuilder.group({
      name: [''], 
      id:[null], 
      code:[null], 
      dialCode:[null] 
    });
  } 

  getDropDownCountryList()
  {
    this._commonService.getData(environment.getDropDownCountryList).subscribe
    ((res:any)=>{
      this.dropdownCountryList= res;
    });
  }

  getCountryList()
  { 
    const pageNumber = this.searchValueChanged && !this.pageNoChanged ? 1 : this.CountryAddForm.get('pageNo').value ?? this.pageNo;
    const pageSizes = this.searchValueChanged ? this.CountryAddForm.get('pageSize').value ?? 30 : this.pageSize; 
    const Id = this.CountryAddForm.get('id').value; 
    let url = environment.getCountryList + `?pageNo=${pageNumber}&pageSize=${pageSizes}`; 
     
    if (Id)
      url += `&countryId=${Id}`;  
    
    this._commonService.getData(url).subscribe(
      (res: any) => {  
        console.log(res);
        this.CountryList = res.data.data;  
        this.totalRecords = res.data.totalRecords;
        this.pageSize = res.data.pageSize;
        this.currentpageNo = res.data.currentPageNumber; 
        this.pageNoChanged = false;
        this.searchValueChanged = false;
      }); 
  }
  
  pageChangeEvent(pageNo: number) { 
    this.CountryAddForm.patchValue({
      pageNo
    }); 
    this.pageNoChanged = true; 
    this.pageNo=pageNo;
    this.getCountryList(); 
  }
  clearForm() {
    this.CountryAddForm.reset();
    this.CountryAddForm.patchValue({
      countryCode: null, 
      pageSize: 30  
    });
  }
  
  openCreateActionForm(content, data:any) { 
    if (data != null) {
      this.ModalForm.reset();
      this.ModalForm.controls.name.setValue(data.name);
      this.ModalForm.controls.code.setValue(data.code);
      this.ModalForm.controls.dialCode.setValue(data.dialCode); 
      this.ModalForm.controls.id.setValue(data.id); 
      this.modalService.open(content, { size: 'md', ariaLabelledBy: 'modal-basic-title' }).result.then((result) => {
        this.closeResult = `Closed with: ${result}`;
      }, (reason) => {
        this.closeResult = `Dismissed ${this.getDismissReason(reason)}`;
      });
    }
    else {
      this.ModalForm.reset(); 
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
      id: this.ModalForm.controls.id.value ?? 0,
      name: this.ModalForm.controls.name.value,
      code: this.ModalForm.controls.code.value,
      dialCode:this.ModalForm.controls.dialCode.value,
    }
    if (this.ModalForm.controls.id.value === null) { 
      this._commonService.postData(environment.createCountry, actionObj).subscribe(
        (res: any) => {
          if (res.isSuccess == true) {
            this.notifyService.showSuccess("Country successfully created..", "Thanks!"); 
            this.modalService.dismissAll(); 
            this.getCountryList();
          }
          else {
            this.notifyService.showWarning(res.message, "Fail!");
          }
        },
        (error) => {
          this.notifyService.showWarning("Country not created..", "Fail!");
          console.log(error)
        }
      );
    }
    else { 
      this._commonService.putData(environment.updateCountry, actionObj).subscribe(
        (res: any) => {
          if (res.isSuccess == true) {
            this.notifyService.showSuccess("Country successfully updated..", "Thanks!");
            this.ModalForm.reset();
            this.modalService.dismissAll();
            this.getCountryList();
          }
          else {
            this.notifyService.showWarning(res.message, "Fail!");
          }
        },
        (error) => {
          this.notifyService.showWarning("Country not updated..", "Fail!");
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
        this._commonService.deleteData(environment.deleteCountry+`?id=${data.id}`).subscribe(
          (res: any) => {
            console.log(res)
            this.notifyService.showSuccess("Country successfully deleted..","Thanks!");
            this.getCountryList();
          },
          (error) => {
            console.log(error);
            this.notifyService.showWarning("Country not deleted..","Fail!");
          }
        );
      }
    })
    .catch((err) =>
    {
      console.log(err)
    });
  }
  searchCollapse() {
    this.isCollapsed = !this.isCollapsed;
    this.onResize();
  }
  openHistory(data)
  { 
    const modalRef = this.modalService.open(CountryListLogHistoryComponent, {size: 'xl', backdrop: 'static', scrollable: true});
    modalRef.componentInstance.title = 'Country Log History';
    modalRef.componentInstance.btnOkText = 'Save';
    modalRef.componentInstance.btnCancelText = 'Abort';
    modalRef.componentInstance.data = data;
  }

  @HostListener('window:resize', ['$event'])
  onResize() {
    setTimeout(() => {
      const style = window.getComputedStyle(document.getElementById('main-page-body'));
      const searchElement = document.getElementById('search');
      const targetDiv = document.getElementById('auto-height');
      if (targetDiv) {
        targetDiv.style.maxHeight = searchElement ? `calc(100vh - ${style.marginTop} - ${searchElement.clientHeight}px - 80px)` :
          `calc(100vh - ${style.marginTop} - 80px`;
      }
    }, .5);
  } 
}
