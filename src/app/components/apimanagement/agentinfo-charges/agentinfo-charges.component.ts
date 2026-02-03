import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { AgentInfo } from 'src/app/shared/models/AgentInfo';
import { CommonService } from 'src/app/shared/service/common.service';
import { NotificationService } from 'src/app/shared/service/notification.service';
import { environment } from 'src/environments/environment';

@Component({
  selector: 'app-agentinfo-charges',
  templateUrl: './agentinfo-charges.component.html',
  styleUrls: ['./agentinfo-charges.component.scss']
})
export class AgentinfoChargesComponent implements OnInit {
  public agentInfoForm: FormGroup; 
  public agentInfo: AgentInfo = new AgentInfo();
  public gatewayList=[];
  public pgSelectedList=[];
  public jsonList=[];
  public agentChargeList=[];
  public status="";
  constructor(private formBuilder: FormBuilder, private router: Router, private route: ActivatedRoute, private commonSevice: CommonService, private notifyService: NotificationService) {
    this.createForm();

  }

  createForm() {
    this.agentInfoForm = this.formBuilder.group({
      id: [0],
      scAmount: [0],
      vcAmount: [0],
      pgAmount: [0],
      ocAmount: [0],
      scAmountType: [true],
      vcAmountType: [true],
      pgAmountType: [true],
      ocAmountType: [true],
      scBehavior: [true],
      vcBehavior: [true],
      pgBehavior: [true],
      ocBehavior: [true],
      scIsActive: [true],
      vcIsActive: [true],
      pgIsActive: [true],
      ocIsActive: [true],
      ocRemarks: [''],
      paymentGatewayId: [null],
      agentPgCharges: [null],
    })
    this.getGatewayList();
  }
  ngOnInit(): void {
    
    this.agentInfo = JSON.parse(localStorage.getItem("rowData"));
    this.agentInfoForm.controls.id.setValue(this.agentInfo.id);
   
  }
  backToList() {
    this.status= this.route.snapshot.params['status'];
    this.router.navigate(['/apis/agentinfo-list/'+this.status]);
  }
  onSubmit() {
    
    let jObj1={id:0,remarks:"",agentId:this.agentInfo.id,chargeType:1,paymentGatewayId:0,paymentGatewayName:"",amount:Number(this.agentInfoForm.controls.scAmount.value),amountType:this.agentInfoForm.controls.scAmountType.value,behavior:this.agentInfoForm.controls.scBehavior.value,isActive:this.agentInfoForm.controls.scIsActive.value};
    let jObj2={id:0,remarks:"",agentId:this.agentInfo.id,chargeType:2,paymentGatewayId:0,paymentGatewayName:"",amount:Number(this.agentInfoForm.controls.vcAmount.value),amountType:this.agentInfoForm.controls.vcAmountType.value,behavior:this.agentInfoForm.controls.vcBehavior.value,isActive:this.agentInfoForm.controls.vcIsActive.value};
    this.jsonList.push(jObj1);
    this.jsonList.push(jObj2);
    if(this.pgSelectedList != undefined && this.pgSelectedList != null){
      for(var i = 0; i < this.pgSelectedList.length ; i++){
        this.pgSelectedList[i].remarks="";
        this.jsonList.push(this.pgSelectedList[i]);
      }
    } 
    let jObj3={id:0,remarks:this.agentInfoForm.controls.ocRemarks.value,agentId:this.agentInfo.id,chargeType:4,paymentGatewayId:0,paymentGatewayName:"",amount:Number(this.agentInfoForm.controls.ocAmount.value),amountType:this.agentInfoForm.controls.ocAmountType.value,behavior:this.agentInfoForm.controls.ocBehavior.value,isActive:this.agentInfoForm.controls.ocIsActive.value};
    this.jsonList.push(jObj3);
    //this.jsonList.push(this.pgSelectedList);
    //this.agentInfoForm.controls.agentPgCharges.setValue(this.pgSelectedList);
    console.log(this.jsonList)
    this.commonSevice.postData(environment.setChargeAgentinfo,this.jsonList).subscribe(
      (res: any) => {
          if(res>0){
            this.notifyService.showSuccess("Data saved successfully...", "Thanks!");
            this.agentInfoForm.reset();
            this.pgSelectedList=[];
            this.status= this.route.snapshot.params['status'];
            this.router.navigate(['/apis/agentinfo-list/'+this.status]);
          }
      },
      error => {
         this.notifyService.showError("Data Not saved...", "Please Try again!");
      }
    );
  }
  getGatewayList() {
    
    this.commonSevice.getData(environment.paymentgatewayDropdown).subscribe(
      (res: any) => {
          this.gatewayList = res;
          console.log(this.gatewayList);
          this.getAgentChargeList();
      },
      error => {
        // this.notifyService.showError("Data Not Found.", "Please Try again!");
      }
    );
  }
  loadAmount(index){

    this.agentInfoForm.controls.pgAmount.setValue(this.gatewayList.find(f=>f.id==this.agentInfoForm.controls.paymentGatewayId.value).charge);
  }
  addPG(){
  let pgCheck= this.pgSelectedList.find(f=>f.paymentGatewayId==this.agentInfoForm.controls.paymentGatewayId.value);
  if(pgCheck==null)
  {
    let gatewayName=this.gatewayList.find(f=>f.id==this.agentInfoForm.controls.paymentGatewayId.value).name;
    let pgObj={id:0,agentId:this.agentInfo.id,chargeType:3,paymentGatewayId:this.agentInfoForm.controls.paymentGatewayId.value,paymentGatewayName:gatewayName,amount:this.agentInfoForm.controls.pgAmount.value,amountType:this.agentInfoForm.controls.pgAmountType.value,behavior:this.agentInfoForm.controls.pgBehavior.value,isActive:this.agentInfoForm.controls.pgIsActive.value};
    this.pgSelectedList.push(pgObj);
  }
else{
  this.notifyService.showError("Data already exists.", "Please Try again!");
}
  }

  customEvent(e,index,flag,data) {
    e.preventDefault();
    switch ( flag) {
      case 1:
        {
          console.log(data)
          localStorage.setItem("rowData", JSON.stringify(data));
          this.router.navigate(['/apis/agentinfo-entry']);
        }
       
        break;
      case 0:
       this.deleteConfirm(index,flag,data);
        break;
    }
  }
  deleteConfirm(index,flage,data) {

    let text = "Are you confirm! Agent Info will be deleted?";
    if (confirm(text) == true) {
      this.pgSelectedList.splice(index,1)
    } 
  }
  getAgentChargeList() {
    this.commonSevice.getData(environment.agentChargeList+"/"+this.agentInfo.id).subscribe(
      (res: any) => {
          this.agentChargeList = res;
          for(var i=0;i<this.agentChargeList.length;i++){
            if(this.agentChargeList[i].chargeType==1){
              this.agentInfoForm.controls.scAmount.setValue(this.agentChargeList[i].amount);
              this.agentInfoForm.controls.scAmountType.setValue(this.agentChargeList[i].amountType);
              this.agentInfoForm.controls.scBehavior.setValue(this.agentChargeList[i].behavior);
              this.agentInfoForm.controls.scIsActive.setValue(this.agentChargeList[i].isActive);
            }
            else if(this.agentChargeList[i].chargeType==2){
              this.agentInfoForm.controls.vcAmount.setValue(this.agentChargeList[i].amount);
              this.agentInfoForm.controls.vcAmountType.setValue(this.agentChargeList[i].amountType);
              this.agentInfoForm.controls.vcBehavior.setValue(this.agentChargeList[i].behavior);
              this.agentInfoForm.controls.vcIsActive.setValue(this.agentChargeList[i].isActive);
            }
            else if(this.agentChargeList[i].chargeType==3){
             var gatewayName= this.gatewayList.find(f=>f.id===this.agentChargeList[i].paymentGatewayId).name;
             this.agentChargeList[i].paymentGatewayName=gatewayName;
              this.pgSelectedList.push(this.agentChargeList[i]);
            }
            else if(this.agentChargeList[i].chargeType==4){
              this.agentInfoForm.controls.ocAmount.setValue(this.agentChargeList[i].amount);
              this.agentInfoForm.controls.ocAmountType.setValue(this.agentChargeList[i].amountType);
              this.agentInfoForm.controls.ocBehavior.setValue(this.agentChargeList[i].behavior);
              this.agentInfoForm.controls.ocIsActive.setValue(this.agentChargeList[i].isActive);
              this.agentInfoForm.controls.ocRemarks.setValue(this.agentChargeList[i].remarks);
            }
          }
      },
      error => {
        // this.notifyService.showError("Data Not Found.", "Please Try again!");
      }
    );
  }
}
