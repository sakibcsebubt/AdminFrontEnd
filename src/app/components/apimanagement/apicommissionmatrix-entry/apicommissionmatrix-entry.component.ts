import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { ApiComissionMatrix } from 'src/app/shared/models/ApiComissionMatrix';
import { CommonService } from 'src/app/shared/service/common.service';
import { NotificationService } from 'src/app/shared/service/notification.service';
import { environment } from 'src/environments/environment';

@Component({
  selector: 'app-apicommissionmatrix-entry',
  templateUrl: './apicommissionmatrix-entry.component.html',
  styleUrls: ['./apicommissionmatrix-entry.component.scss']
})
export class ApicommissionmatrixEntryComponent implements OnInit {

  public apiComissionMatrixForm: FormGroup;
  public isEdit: boolean = false;
  apiComissionMatrix: ApiComissionMatrix = new ApiComissionMatrix();
  public apiInfo =[];
  airportList =[];
   destinationAirportsArr = [];
   sourceAirportsArr = [];
  constructor(private formBuilder: FormBuilder, private router: Router, private route: ActivatedRoute, private commonSevice: CommonService, private notifyService: NotificationService) {
    this.createApiMatrixForm();
    this.getairportList();
  }
  ngOnInit(): void {
    this.getApiInfoList();
    this.getApiComissionMatrixById();
    

  //   this.apiComissionMatrixForm.patchValue({
  //     id: this.apiComissionMatrix.id ?? 0,
  //     apiID: this.apiComissionMatrix.apiID,
  //     carrierCode: this.apiComissionMatrix.carrierCode,
  //     //sourceAirports: this.apiComissionMatrix.sourceAirports,
  //     sourceAirports: this.apiComissionMatrix.sourceAirports!=null? this.apiComissionMatrix.sourceAirports.split(','):"",
  //     sourceAirportComission: 0,
  //     //destinationAirports: this.apiComissionMatrix.destinationAirports,
  //     destinationAirports: this.apiComissionMatrix.destinationAirports!=null? this.apiComissionMatrix.destinationAirports.split(','):"",
  //     destinationAirportComission: 0,
  //     exceptComission: this.apiComissionMatrix.exceptComission,
  //     isActive: this.apiComissionMatrix.isActive??true,
  //  });
  }
// Validators.pattern("^[0-9]*$")
  createApiMatrixForm() {
    this.apiComissionMatrixForm = this.formBuilder.group({
      id: [0],
      apiID: [null,[Validators.required]],
      carrierCode: ['', [Validators.required]],
      sourceAirports: [''],
      sourceAirportComission: [0],
      destinationAirports: [''],
      destinationAirportComission: [0],
      exceptComission: [0,[Validators.required]],
      isActive : [true],
      isRemoved: [''],
    })
  }

  getApiComissionMatrixById() {
    let currentId= this.route.snapshot.paramMap.get('id')?? 0;
    if(currentId>0){
      this.isEdit=true;
    }
    this.commonSevice.getData(environment.apiComissionMatrixList + "/" + currentId).subscribe(
      (res: any) => {
          this.apiComissionMatrix = res;
          console.log('patch value',this.apiComissionMatrix)
    this.apiComissionMatrixForm.patchValue({
      id: this.apiComissionMatrix.id ?? 0,
      apiID: this.apiComissionMatrix.apiID ?? 0,
      carrierCode: this.apiComissionMatrix.carrierCode,
      //sourceAirports: this.apiComissionMatrix.sourceAirports,
      sourceAirports: this.apiComissionMatrix.sourceAirports != null && this.apiComissionMatrix.sourceAirports != '' ? this.apiComissionMatrix.sourceAirports.split(',') :"",
      sourceAirportComission: 0,
      //destinationAirports: this.apiComissionMatrix.destinationAirports,
      destinationAirports: this.apiComissionMatrix.destinationAirports != null && this.apiComissionMatrix.destinationAirports != '' ? this.apiComissionMatrix.destinationAirports.split(',') :"",
      destinationAirportComission: 0,
      exceptComission: this.apiComissionMatrix.exceptComission,
      isActive: this.apiComissionMatrix.isActive??true,
   });
      },
      (error) => {
      console.log(error)
        // this.notifyService.showError("Data Not Found.", "Please Try again!");
      }
    );
  }

  getApiInfoList() {
    this.commonSevice.getData(environment.apiDrpodownList).subscribe(
      (res: any) => {
          this.apiInfo = res;
          console.log(this.apiInfo)
      },
      error => {
        // this.notifyService.showError("Data Not Found.", "Please Try again!");
      }
    );
  }
  
  getairportList() {
    this.commonSevice.getData(environment.AirportsDropdown).subscribe(
      (res: any) => {
          this.airportList = res;
      },
      error => {
        // this.notifyService.showError("Data Not Found.", "Please Try again!");
      }
    );
  }
  onSubmit() {
    var destinationAirports ='';
    var sourceAirports ='';
    this.destinationAirportsArr = this.apiComissionMatrixForm.controls.destinationAirports.value;
    this.sourceAirportsArr = this.apiComissionMatrixForm.controls.sourceAirports.value;
    console.log('qqq',destinationAirports)
    console.log('pp',sourceAirports)

    if(this.destinationAirportsArr!=undefined && this.destinationAirportsArr.length >0){
      this.destinationAirportsArr.forEach(e => {
        destinationAirports += e+',';
      });
    }
    if(this.sourceAirportsArr!=undefined && this.sourceAirportsArr.length >0){
      this.sourceAirportsArr.forEach(e => {
        sourceAirports += e+',';
      });
    }

    let apiComissionMatrixObj = {
      "id": this.apiComissionMatrixForm.controls.id.value ?? 0,
      "apiID": this.apiComissionMatrixForm.controls.apiID.value ?? 0,
      "carrierCode": this.apiComissionMatrixForm.controls.carrierCode.value,
      "sourceAirports": sourceAirports.slice(0, -1),
      "sourceAirportComission": 0,
      "destinationAirports": destinationAirports.slice(0, -1),
      "destinationAirportComission": 0,
      "exceptComission": this.apiComissionMatrixForm.controls.exceptComission.value,
      "isActive": this.apiComissionMatrixForm.controls.isActive.value,
    };
    if (this.apiComissionMatrixForm.controls.id.value === 0) {
      console.log('test -', apiComissionMatrixObj)
      this.commonSevice.postData(environment.apiComissionMatrixList, apiComissionMatrixObj).subscribe(
        (res: any) => {
          if(res.item1 == true){
            this.notifyService.showSuccess("API Comission Matrix successfully created..", "Thanks!");
            this.router.navigate(['/apis/apicomissionmatrix-list']);
            this.apiComissionMatrixForm.reset();
            this.apiComissionMatrixForm.controls.isActive.setValue(true);
          }
         else{
          this.notifyService.showWarning("API1 Comission Matrix not created..", "Fail!"); //issue
         }
        },
        (error) => {
          this.notifyService.showWarning("API2 Comission Matrix not created..", "Fail!");
          console.log(error)
        }
      );
    }
    else {
      this.commonSevice.putData(environment.apiComissionMatrixList, apiComissionMatrixObj).subscribe(
        (res: any) => {
          if(res.isSuccess == true){
          this.notifyService.showSuccess("API Comission Matrix successfully updated..", "Thanks!");
          this.router.navigate(['/apis/apicomissionmatrix-list']);
          this.apiComissionMatrixForm.reset();
          }
          else{
            this.notifyService.showWarning("API1 Comission Matrix not updated..", "Fail!");
          }
        },
        (error) => {
          this.notifyService.showWarning("API2 Comission Matrix not updated..", "Fail!");
          console.log(error)
        }
      );
    }
  }

  backToList(){
    this.router.navigate(['/apis/apicomissionmatrix-list']);
  }

}
