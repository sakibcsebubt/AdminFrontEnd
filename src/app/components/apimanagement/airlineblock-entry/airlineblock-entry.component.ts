import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { CommonService } from 'src/app/shared/service/common.service';
import { NotificationService } from 'src/app/shared/service/notification.service';
import { environment } from 'src/environments/environment';

@Component({
  selector: 'app-airlineblock-entry',
  templateUrl: './airlineblock-entry.component.html',
  styleUrls: ['./airlineblock-entry.component.scss']
})
export class AirlineblockEntryComponent implements OnInit {

  public airlineBlockForm: FormGroup;
  public isEdit = false;
  airlineBlock: any;
  public airlineList = [];
  public apiUserList = [];
  public b2bUserList = [];
  public apiList = [];
  public airportList = [];
  existingBlockList = [];
  journeyTypeList = [];
  secondaryApiList = [];
  loadingSecondaryApiList = true;
  secondarySupplierEnabled = false;

  constructor(private formBuilder: FormBuilder,
    private router: Router,
    private commonService: CommonService,
    private notifyService: NotificationService) {
    this.createForm();
  }

  createForm() {
    this.airlineBlockForm = this.formBuilder.group({
      id: [0],
      airlineId: [null, Validators.required],
      apiUserId: [null],
      apiId: [null, Validators.required],
      origin: [null],
      destination: [null],
      isBlocked: [true],
      channelType: ['B2B'],
      isExcludeOAirport: false,
      isExcludeDAirport: false,
      journeyTypeId: [null, Validators.required],
      secondaryApiId: [null]
    });
  }

  ngOnInit() {
    this.getApiUserList();
    this.getB2BUserList();
    this.getApiList();
    this.getAriPortList();
    this.getJourneyTypeList();

    if (localStorage.getItem('rowData') !== '') {
      this.airlineBlock = JSON.parse(localStorage.getItem('rowData'));
      console.log('row data', this.airlineBlock);
      this.isEdit = true;

      this.airlineBlockForm.patchValue({
        id: this.airlineBlock.id ?? 0,
        airlineId: this.airlineBlock?.airlineId ?? null,
        apiUserId: this.airlineBlock?.apiUserId ?? null,
        apiId: this.airlineBlock?.apiId ?? null,
        origin: this.airlineBlock?.origin ?? [],
        destination: this.airlineBlock?.destination ?? [],
        isBlocked: this.airlineBlock?.isBlocked ?? true,
        journeyTypeId: this.airlineBlock?.journeyTypeId ?? null,
        secondaryApiId: this.airlineBlock?.seconderyApiId ?? null,
      });
      console.log('row data', this.airlineBlock);
      console.log(this.isEdit, 'isEdit');
    }
  }

  onSubmit() {
    const AirlineBlockObj = {
      id: this.airlineBlockForm.controls.id.value ?? 0,
      airlineId: this.airlineBlockForm.controls.airlineId.value,
      airlineName: '',
      apiUserId: this.airlineBlockForm.controls.apiUserId.value,
      apiUserName: '',
      apiId: this.airlineBlockForm.controls.apiId.value,
      apiName: '',
      origin: this.airlineBlockForm.controls.origin.value,
      destination: this.airlineBlockForm.controls.destination.value,
      isBlocked: this.airlineBlockForm.controls.isBlocked.value,
      roleName: this.airlineBlockForm.controls.channelType.value,
      isExcludeOAirport: this.airlineBlockForm.controls.isExcludeOAirport.value,
      isExcludeDAirport: this.airlineBlockForm.controls.isExcludeDAirport.value,
      journeyTypeId: this.airlineBlockForm.controls.journeyTypeId.value,
      seconderyApiId: this.airlineBlockForm.controls.secondaryApiId.value,
    };

    // const duplicate = this.DuplicateCheck(AirlineBlockObj);
    if (AirlineBlockObj?.origin?.length < 1) {
      this.notifyService.showWarning('Invalid Origin', 'Warning');
    } 
    // else if (AirlineBlockObj?.destination?.length < 1) {
    //   this.notifyService.showWarning('Invalid Destination', 'Warning');
    // } else if (duplicate < 0) {
    //   if (duplicate === -2) {
    //     this.notifyService.showWarning('Rule Already Exists', 'Duplicate');
    //   }
    //   if (duplicate === -3) {
    //     this.notifyService.showWarning('Rule Partially Overlap With Another Rule', 'Overlap');
    //   }
    // } 
    else {
      if ((this.airlineBlockForm.controls.id.value ?? 0) === 0) {
        this.commonService.postData(environment.addAirlineBlock, AirlineBlockObj).subscribe(
          (res: any) => {
            if (res.isSuccess === true) {
              this.notifyService.showSuccess(res.message, 'Success');
              this.airlineBlockForm.reset();
              this.airlineBlockForm.controls.isBlocked.setValue(false);
              this.airlineBlockForm.controls.channelType.setValue('B2B');
              this.existingBlockList = [];
            } else {
              this.notifyService.showWarning(res.message, 'Fail');
            }
          },
          (error) => {
            this.notifyService.showWarning('Something Went Wrong', 'Error');
          }
        );
      } else {
        this.commonService.putData(environment.airlineBlockList, AirlineBlockObj).subscribe(
          (res: any) => {
            if (res.isSuccess === true) {
              this.notifyService.showSuccess(res.message, 'Success');
              this.router.navigate(['/apis/airlineblock-list']);
              this.airlineBlockForm.reset();
            } else {
              this.notifyService.showWarning(res.message, 'Fail');
            }
          },
          (error) => {
            this.notifyService.showWarning('Something Went Wrong', 'Error');
          }
        );
      }
    }
  }

  backToList() {
    this.router.navigate(['/apis/airlineblock-list']);
  }


  getAirlineList(apiId, secondaryApiId = 0) {
    this.commonService.getData(environment.allowedAirlinesForSupplier + '/' + apiId + '?seconderyApiId=' + secondaryApiId)
      .subscribe((res: any) => {
        this.airlineList = res;
        this.loadingSecondaryApiList = false;
        console.log(this.airlineList);
        this.LoadOriginDestination();
      }
      );
  }

  getApiUserList() {
    this.commonService.getData(environment.apiUserDropdown).subscribe(
      (res: any) => {
        this.apiUserList = res;
        console.log(this.apiUserList);
      }
    );
  }

  getB2BUserList() {
    this.commonService.getData(environment.b2bUserDropdown).subscribe(
      (res: any) => {
        this.b2bUserList = res;
        console.log(this.b2bUserList);
      }, () => {
        console.log('error loading b2b user');
      }
    );
  }

  getApiList() {
    this.commonService.getData(environment.apiDrpodownList).subscribe(
      (res: any) => {
        this.apiList = res;
        console.log(this.apiList);
        const apiId = this.airlineBlockForm.controls.apiId.value;
        if (apiId != null) {
          this.getSecondaryApiList(apiId)
        }
      }
    );
  }

  getAriPortList() {
    this.commonService.getData(environment.AirportsDropdown).subscribe(
      (res: any) => {
        this.airportList = res;
        console.log('airportList list :', this.airportList);
      }
    );
  }

  getJourneyTypeList() {
    this.commonService.getData(environment.journeyTypeList).subscribe(
      (res: any) => {
        this.journeyTypeList = res;
        console.log('Journey Type list :', this.journeyTypeList);
      }
    );
  }

  SetChannel(channel) {
    this.airlineBlockForm.controls.channelType.setValue(channel);
    this.airlineBlockForm.patchValue({
      apiUserId: null,
    });
  }

  SupplierChange() {
    this.airlineBlockForm.patchValue({ airlineId: null, secondaryApiId: null });
    this.airlineList = [];
    const apiId = this.airlineBlockForm.controls.apiId.value;
    this.getSecondaryApiList(apiId);
  }

  SecondarySupplierChange() {
    this.airlineBlockForm.patchValue({ airlineId: null });
    this.airlineList = [];
    const apiId = this.airlineBlockForm.controls.apiId.value;
    const secondaryApiId = this.airlineBlockForm.controls.secondaryApiId.value;
    if (secondaryApiId === null || secondaryApiId === undefined && secondaryApiId <= 0) {
      this.loadingSecondaryApiList = true;
    } else {
      this.loadingSecondaryApiList = false;
      this.getAirlineList(apiId, secondaryApiId);
    }
  }

  AirlineChange() {
    this.LoadOriginDestination();
  }

  AgentChanged() {
    this.LoadOriginDestination();
  }

  LoadOriginDestination() {
    const apiId = this.airlineBlockForm.controls.apiId.value;
    const airlineId = this.airlineBlockForm.controls.airlineId.value;
    const apiUserId = this.airlineBlockForm.controls.apiUserId.value;
    const roleName = this.airlineBlockForm.controls.channelType.value;
    const secondaryApiId = this.airlineBlockForm.controls.secondaryApiId.value;
    if (apiId !== null && airlineId !== null) {
      const data = {
        airlineId,
        apiId,
        apiUserId,
        roleName,
        seconderyApiId: secondaryApiId
      };
      if (this.isEdit === true) {
        this.airlineBlockForm.patchValue({
          id: 0,
          origin: [],
          destination: [],
          isExcludeOAirport: false,
          isExcludeDAirport: false
        });
        this.airlineBlockForm.patchValue({
          id: this.airlineBlock.id,
          isExcludeOAirport: this.airlineBlock.isExcludeOAirport,
          isExcludeDAirport: this.airlineBlock.isExcludeDAirport,
        });

        if (this.airlineBlock.origin === null) {
          this.airlineBlockForm.controls.origin.setValue(['ALL Airports']);
        } else {
          this.airlineBlockForm.controls.origin.setValue(this.airlineBlock?.origin?.split(','));
        }
        if (this.airlineBlock.destination === null) {
          this.airlineBlockForm.controls.destination.setValue(['ALL Airports']);
        } else {
          this.airlineBlockForm.controls.destination.setValue(this.airlineBlock?.destination?.split(','));
        }

        console.log(this.airlineBlockForm.value);
      }
      this.commonService.postData(environment.existingAirlineBlock, data).subscribe((res: any) => {
        this.existingBlockList = res.data;
      });
    }
  }

  loadUser(channel) {
    this.airlineBlockForm.controls.channelType.setValue(channel);
    this.getApiList();
  }

  DuplicateCheck(AirlineBlockObj): (0 | -2 | -3) {
    const OriginOfDb = AirlineBlockObj?.origin?.find(x => x === 'ALL Airports') !== undefined ? null : AirlineBlockObj?.origin?.toString();
    const DestinationOfDb = AirlineBlockObj?.destination?.find(x => x === 'ALL Airports') !== undefined ?
      null : AirlineBlockObj?.destination?.toString();

    let exactMatch = false;
    let partialMatch = false;
    if (this.isEdit) {
      this.existingBlockList.forEach((block) => {
        console.log(block);
        console.log(AirlineBlockObj);
        console.log(OriginOfDb, DestinationOfDb)
        if (block.id !== AirlineBlockObj.id &&
          block.origin === OriginOfDb &&
          block.destination === DestinationOfDb &&
          block.isExcludeOAirport === AirlineBlockObj.isExcludeOAirport &&
          block.isExcludeDAirport === AirlineBlockObj.isExcludeDAirport &&
          block.journeyTypeId === AirlineBlockObj.journeyTypeId &&
          block.seconderyApiId === AirlineBlockObj.seconderyApiId
        ) {
          exactMatch = true;
        }
      });
    } else {
      this.existingBlockList.forEach((block) => {
        console.log(block);
        if (block.origin === OriginOfDb &&
          block.destination === DestinationOfDb &&
          block.isExcludeOAirport === AirlineBlockObj.isExcludeOAirport &&
          block.isExcludeDAirport === AirlineBlockObj.isExcludeDAirport &&
          block.journeyTypeId === AirlineBlockObj.journeyTypeId &&
          block.seconderyApiId === AirlineBlockObj.seconderyApiId
        ) {
          exactMatch = true;
        }
      });
    }
    console.log(exactMatch);
    return exactMatch ? -2 : partialMatch ? -3 : 0;
  }

  getSecondaryApiList(primaryApiId: number) {
    this.secondaryApiList = [];
    this.loadingSecondaryApiList = true;
    this.secondarySupplierEnabled = false;
    if (primaryApiId !== null && primaryApiId !== undefined && primaryApiId !== 0) {
      this.commonService.getData(environment.seconderyApiInfoList
        + `?pageNumber=${1}&pageSize=${3000}&primaryApiId=${primaryApiId}`)
        .subscribe((res: any) => {
          if (res.isSuccess === true) {
            this.secondaryApiList = res.data.data;
            if (this.secondaryApiList.length <= 0) {
              this.getAirlineList(primaryApiId);
            } else {
              this.secondarySupplierEnabled = true;
              const secondaryApiId = this.airlineBlockForm.controls.secondaryApiId.value;
              if (secondaryApiId !== null && secondaryApiId !== undefined && secondaryApiId !== 0) {
                this.getAirlineList(primaryApiId, secondaryApiId);
              }
            }
          } else {
            this.notifyService.showError("Fail", "Something Went Wrong Loading Secondary Supplier List");
          }
        }, () => {
          this.notifyService.showError("Error", "Something Went Wrong Loading Secondary Supplier List");
        });
    }
  }

}

