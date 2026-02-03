import {Component, OnDestroy, OnInit} from '@angular/core';
import {FormArray, FormBuilder, FormControl, FormGroup} from '@angular/forms';
import {ActivatedRoute, Router} from '@angular/router';
import {AgentInfo} from 'src/app/shared/models/AgentInfo';
import {CommonService} from 'src/app/shared/service/common.service';
import {NotificationService} from 'src/app/shared/service/notification.service';
import {environment} from 'src/environments/environment';
import {Subscription} from "rxjs";

@Component({
  selector: 'app-agentinfo-services',
  templateUrl: './agentinfo-services.component.html',
  styleUrls: ['./agentinfo-services.component.scss']
})
export class AgentinfoServicesComponent implements OnInit, OnDestroy {
  paramsSubscription: Subscription;

  public agentInfoForm: FormGroup;
  public agentInfo: AgentInfo = new AgentInfo();
  public userInfo = {id: 0, fullName: "", code: "", mobileNo: "", email: ""};
  public serviceList = [];
  public agentServiceList = [];
  public status = "";

  constructor(private formBuilder: FormBuilder, private router: Router, private route: ActivatedRoute, private commonSevice: CommonService, private notifyService: NotificationService) {
    this.createForm();
    this.paramsSubscription = this.route.params.subscribe(() => {
      this.getServiceList();
      let agentstatus = this.route.snapshot.params['status'].split(',')[0];
      if (agentstatus == "B2C-user") {
        this.getAgentById(0);
      } else {
        if (localStorage.getItem("rowData") != null) {
          this.agentInfo = JSON.parse(localStorage.getItem("rowData"));
          console.log(this.agentInfo)
          this.agentInfoForm.controls.agentId.setValue(this.agentInfo.id);
          this.getAgentById(this.agentInfo.id)
          this.agentInfoForm.controls.isFareBreak.setValue(this.agentInfo.isFareBreak ?? false);
          this.agentInfoForm.controls.isSupplierShow.setValue(this.agentInfo.isSupplierShow ?? false);
          this.agentInfoForm.controls.maxSearch.setValue(this.agentInfo.maxSearch ?? 0);

        }
      }
    })
  }

  createForm() {
    this.agentInfoForm = this.formBuilder.group({
      agentId: [0],
      isFareBreak: [false],
      isSupplierShow: [false],
      maxSearch: [0],
      checkArray: this.formBuilder.array([]),
      ChannelType: [true],
      b2cUserId: [0]
    })
  }

  ngOnInit(): void {
  }

  getAgentById(agentId) {
    let agentstatus = this.route.snapshot.params['status'].split(',')[0];
    if (agentstatus == "B2C-user") {
      let userId = this.route.snapshot.params['status'].split(',')[1];
      this.commonSevice.getData(environment.userList + "/" + userId).subscribe(
        (res: any) => {
          this.userInfo = res;
          console.log('agent id :', this.userInfo);
          this.agentInfoForm.controls.isFareBreak.setValue(res.isFareBreak ?? false);
          this.agentInfoForm.controls.isSupplierShow.setValue(res.isSupplierShow ?? false);
          this.agentInfoForm.controls.maxSearch.setValue(res.maxSearch ?? 0);
          this.getAgentServiceList();
        });
    } else if (agentId > 0) {
      this.commonSevice.getData(environment.agentInfo + "/" + agentId).subscribe(
        (res: any) => {
          this.agentInfo = res;
          console.log('agent id :', this.agentInfo);
          this.getAgentServiceList();
        });
    }
  }

  getServiceList() {

    this.commonSevice.getData(environment.serviceList).subscribe(
      (res: any) => {
        this.serviceList = res;
        console.log(this.serviceList);
      });
  }

  backToList() {
    this.status = this.route.snapshot.params['status'];
    if (this.status.split(',')[0] == "B2C-user") {
      this.router.navigate(['/users/user-list/' + 3]);
    } else {
      this.router.navigate(['/apis/agentinfo-list/' + this.status]);
    }
  }

  onSubmit() {
    console.log(this.agentInfoForm.value)
    let status = this.route.snapshot.params['status'].split(',')[0];
    let userId = this.route.snapshot.params['status'].split(',')[1];
    if (status == "B2C-user") {
      this.agentInfoForm.controls.b2cUserId.setValue(userId);
      this.commonSevice.postData(environment.setServiceUserinfo, this.agentInfoForm.value).subscribe(
        (res: any) => {
          console.log(res)
          if (res > 0) {
            this.notifyService.showSuccess("Data updated successfully.", "Thanks!");
            this.router.navigate(['/users/user-list/' + 3]);
          }
        },
        () => {
          this.notifyService.showError("Data not updated.", "Please Try again!");
        });
    } else {
      this.commonSevice.postData(environment.setServiceAgentinfo, this.agentInfoForm.value).subscribe(
        (res: any) => {
          console.log(res)
          if (res > 0) {
            this.notifyService.showSuccess("Data updated successfully.", "Thanks!");
            this.status = this.route.snapshot.params['status'];
            this.router.navigate(['/apis/agentinfo-list/' + this.status]);
          }
        },
        () => {
          this.notifyService.showError("Data not updated.", "Please Try again!");
        });
    }
  }

  onCheckboxChange(e) {
    const checkArray: FormArray = this.agentInfoForm.get('checkArray') as FormArray;
    if (e.target.checked) {
      checkArray.push(new FormControl(e.target.value));
      console.log(checkArray);
    } else {
      let i: number = 0;
      checkArray.controls.forEach((item: FormControl) => {
        if (item.value == e.target.value) {
          checkArray.removeAt(i);
          return;
        }
        i++;
      });
    }
  }

  getAgentServiceList() {
    let status = this.route.snapshot.params['status'].split(',')[0];
    let userId = this.route.snapshot.params['status'].split(',')[1];
    if (status == "B2C-user") {
      this.agentInfoForm.controls.b2cUserId.setValue(userId);
      this.commonSevice.getData(environment.userServiceList + "/" + userId).subscribe(
        (res: any) => {
          this.agentServiceList = res;
          const checkArray: FormArray = this.agentInfoForm.get('checkArray') as FormArray;
          for (let i = 0; i < this.agentServiceList.length; i++) {
            for (let j = 0; j < this.serviceList.length; j++) {
              if (this.agentServiceList[i].serviceLevelId === this.serviceList[j].id) {
                this.serviceList[j].checked = true;
                checkArray.push(new FormControl(true));
                break;
              }
            }
          }
        });
    } else {
      this.commonSevice.getData(environment.agentServiceList + "/" + this.agentInfo.id).subscribe(
        (res: any) => {
          this.agentServiceList = res;
          const checkArray: FormArray = this.agentInfoForm.get('checkArray') as FormArray;
          for (let i = 0; i < this.agentServiceList.length; i++) {
            for (let j = 0; j < this.serviceList.length; j++) {
              if (this.agentServiceList[i].serviceLevelId === this.serviceList[j].id) {
                this.serviceList[j].checked = true;
                checkArray.push(new FormControl(true));
                break;
              }
            }
          }
        });
    }
  }

  ngOnDestroy() {
    this.paramsSubscription.unsubscribe();
  }
}
