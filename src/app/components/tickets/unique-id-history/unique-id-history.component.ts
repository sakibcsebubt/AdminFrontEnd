import { Component, OnInit } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { CommonService } from 'src/app/shared/service/common.service';
import { NotificationService } from 'src/app/shared/service/notification.service';
import { environment } from 'src/environments/environment';
import { ClientSettings } from 'src/settings/clientSettings';

export interface groupedDataModel {
  groupId: number;
  data: any[];
  user: any;
}

@Component({
  selector: 'app-unique-id-history',
  templateUrl: 'unique-id-history.component.html',
  styleUrls: ['unique-id-history.component.scss']
})
export class UniqueIdHistoryComponent implements OnInit {

  client: ClientSettings = new ClientSettings();
  clientInfo: any;

  bookingId: any;
  searchingFor: any;
  data: any[] = [];
  users: any[] = [];
  groupedData: groupedDataModel[] = [];
  searching = false;
  currentlyCopping = [];

  constructor(
    private route: ActivatedRoute,
    public commonService: CommonService,
    private notificationService: NotificationService
  ) {
    this.bookingId = this.route.snapshot.paramMap.get('bookingId')
    this.searchingFor = this.route.snapshot.paramMap.get('uniqueId');
    if (this.bookingId !== null && this.bookingId !== undefined) {
      this.GetByBookingId();
    }
  }

  ngOnInit(): void {
    this.clientInfo = this.client.getClientInfo();
  }

  GetByBookingId() {
    this.data = [];
    this.groupedData = [];
    this.searching = true;
    this.commonService.getData(environment.globalSearchUniqueIdHistoryByBookingId + '?BookingId=' + this.bookingId)
      .subscribe((res: any) => {
        if (res.isSuccess === true) {
          this.data = res.data.history;
          this.users = res.data.users;
          this.makeDataGroup();
        }
        this.searching = false;
      }, () => {
        this.notificationService.showError('Something Went Wrong', 'Error');
        this.searching = false;
      })
  }

  search() {
    this.GetByBookingId();
  }

  makeDataGroup() {
    this.data.forEach((item: any) => {
      const target = this.groupedData.find(x => x.groupId === item.groupId);
      if (target === null || target === undefined) {
        const dataToInsert: groupedDataModel = {
          data: [],
          groupId: item.groupId,
          user: this.users.find(x => x.id === item.createdBy)
        }
        item.passengerTypeFull = this.commonService.getPassengerType(item.paxType, true, true);
        dataToInsert.data.push(item);
        this.groupedData.push(dataToInsert);
      } else {
        item.passengerTypeFull = this.commonService.getPassengerType(item.paxType, true, true);
        target?.data.push(item)
        try {
          target.data.sort((a, b) => (a.paxType ?? '')?.localeCompare(b.paxType ?? ''));
        } catch (e) { }
      }
    });
  }

  copyText(textToCopy: string, id: string) {
    const cc = this.currentlyCopping.find(x => x === id);
    let target = document.getElementById(id);
    target.style.width = target.offsetWidth.toString() + 'px';
    const originalValue = target.innerText;

    if (cc === undefined || cc === null) {
      this.currentlyCopping.push(id);
      if (navigator.clipboard) {
        navigator.clipboard.writeText(textToCopy).then(() => {
          target.innerText = 'Copied!';
        }).catch(() => {
          this.copyToClipboard(textToCopy, target);
        });
      } else {
        this.copyToClipboard(textToCopy, target);
      }

      setTimeout(() => {
        target.innerText = originalValue;
        target.style.width = '';
        this.currentlyCopping = this.currentlyCopping.filter(x => x !== id);
      }, 500)
    }
  }

  copyToClipboard(textToCopy: string, target: any) {
    const textArea = document.createElement('textarea');
    textArea.value = textToCopy;

    textArea.style.position = 'fixed';
    textArea.style.top = '50%';
    textArea.style.left = '50%';
    textArea.style.transform = 'translate(-50%, -50%)';
    textArea.style.opacity = '0';
    textArea.style.pointerEvents = 'none';

    document.body.appendChild(textArea);
    textArea.select();
    try {
      document.execCommand('copy');
      target.innerText = 'Copied!';
    } catch (error) {
      target.innerText = 'Error!';
    }
    document.body.removeChild(textArea);
  }
}
