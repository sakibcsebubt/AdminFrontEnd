import { Component,HostListener, OnInit } from '@angular/core';
import { CommonService } from 'src/app/shared/service/common.service';
import { environment } from 'src/environments/environment';
import { FormBuilder, FormControl, FormGroup } from '@angular/forms';
import { NotificationService } from 'src/app/shared/service/notification.service';

@Component({
  selector: 'find-user',
  templateUrl: './find-user-get-by-email.component.html',
  styleUrls: ['./find-user-get-by-email.component.scss']
})
export class FindUserComponent implements OnInit {
  public userList = [];
  isCollapsed = false;

  public searchForm = new FormGroup({
    email: new FormControl(null),
  });

  constructor(
    private formBuilder: FormBuilder,
    private commonService: CommonService,
    private notificationService: NotificationService,
  ) {}

  createForm() {
    this.searchForm = this.formBuilder.group({
        email: [null],
    });
  }
searchCollapse() {
  this.isCollapsed = !this.isCollapsed;
  this.onResize();
}
@HostListener('window:resize', ['$event'])
onResize() {
        setTimeout(() => {
            const style = window.getComputedStyle(document.getElementById('main-page-body'));
            const searchElement = document.getElementById('search');
            const targetDiv = document.getElementById('auto-height');
            if (targetDiv) {
                targetDiv.style.maxHeight = searchElement ? `calc(100vh - ${style.marginTop} - ${searchElement.clientHeight}px - 30px)` :
                    `calc(100vh - ${style.marginTop} - 60px`;
            }
        }, .5);
}
  ngOnInit(): void {
    // this.getFindUserInfo();
  }

  getFindUserInfo() {
    this.userList = [];
    this.commonService.getData(environment.findUserInfoByEmail + `?email=${this.searchForm.controls.email.value}`).subscribe(
      (res: any) => {
        console.log(res)

        if (res.isSuccess === true) {
            this.userList = res.data;
        } else {
            this.userList = [];
            this.notificationService.showError(res.message, 'Fail');
        }
      });
  }

  get filteredUserList() {
    return this.userList?.filter(user => user.staffCreatedDate != null) || [];
  }
  get filteredAgentList() {
    return this.userList?.filter(user => user.agentName != null) || [];
  }
  get getTableMatchInfo() {
    return this.userList?.filter(user => user.tableMatch != null).map(user => user.tableMatch) ?? [];
  }


  clearForm(): void {
    this.searchForm.reset();
    this.userList = [];
  }
  toggleIsArchived(data: any) {
    console.log(data);
    if (!data.isUserArchive) return;
    data.isUserArchive = !data.isUserArchive;
    console.log(data?.email);
    this.updateUserArchiveStatus(data);
}

updateUserArchiveStatus(data: any) {

    this.commonService.getData(environment.toggleUserArchive+ `?email=${data.email}`).subscribe(
        (response) => {
            console.log('Status updated successfully', response);
            this.getFindUserInfo();
        },
        (error) => {
            console.error('Error updating status', error);
        }
    );
}

}
