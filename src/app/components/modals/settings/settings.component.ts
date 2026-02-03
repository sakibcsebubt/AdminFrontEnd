import {Component, Input, OnInit} from '@angular/core';
import {NgbActiveModal} from "@ng-bootstrap/ng-bootstrap";
import {FormBuilder, FormGroup, Validators} from "@angular/forms";
import {NotificationService} from "../../../shared/service/notification.service";
import {CommonService} from "../../../shared/service/common.service";
import {SignalrService} from "../../../shared/service/signalR.Service";
import {environment} from "../../../../environments/environment";
import {ConfirmationService} from "../../../shared/service/confirmation.service";

export interface NotificationSoundMap {
  id: number,
  name: string
}

@Component({
  selector: 'app-settings',
  templateUrl: './settings.component.html',
  styleUrls: ['./settings.component.scss']
})
export class SettingsComponent implements OnInit {
  @Input() title: string;
  soundMap: NotificationSoundMap[];
  public notificationSettingsForm: FormGroup;
  isSettingsDirty = false;

  constructor(
    private activeModal: NgbActiveModal,
    public signalRService: SignalrService,
    private formBuilder: FormBuilder,
    private notifyService: NotificationService,
    private commonService: CommonService,
    private confirmationService: ConfirmationService,
  ) {
  }

  ngOnInit(): void {
    this.PrepareSoundMap();
    this.createForm();
  }

  MarkAllNotificationAsRead() {
    this.commonService.putData(environment.makeAllNotificationRead, null)
      .subscribe((res: any) => {
        if (res.isSuccess === true) {
          this.notifyService.showInfo('Wah! All Your Problems Are Gone', 'Success');
          this.Zero();
        } else {
          this.notifyService.showError('Your Notifications Don\'t Want To Leave You Alone', 'Error');
        }
      }, () => {
        this.notifyService.showError('Something Went Wrong', 'Error');
      })
  }

  PrepareSoundMap() {
    this.soundMap = [
      {id: 1, name: 'Sound 1'},
      {id: 2, name: 'Sound 2'},
      {id: 3, name: 'Sound 3'},
      {id: 4, name: 'Sound 4'},
      {id: 5, name: 'Sound 5'},
      {id: 6, name: 'Sound 6'}
    ]
  }

  createForm() {
    this.notificationSettingsForm = this.formBuilder.group({
      playSound: [this.signalRService?.notificationSoundSetting?.playSound ?? true, Validators.required],
      failSoundCode: [this.signalRService?.notificationSoundSetting?.failSoundCode ?? null, Validators.required],
      successSoundCode: [this.signalRService?.notificationSoundSetting?.successSoundCode ?? null, Validators.required],
      generalSoundCode: [this.signalRService?.notificationSoundSetting?.generalSoundCode ?? null, Validators.required],
    });
    this.notificationSettingsForm.valueChanges.subscribe(() => {
      this.isSettingsDirty = this.commonService.ObjectCompare(this.signalRService.notificationSoundSetting, this.notificationSettingsForm.value) !== true;
    });
  }

  playSound(type: 1 | 2 | 3) {
    console.log(type);
    let source = null;
    if (type === 1) {
      source = this.notificationSettingsForm.controls.successSoundCode.value;
    } else if (type === 2) {
      source = this.notificationSettingsForm.controls.failSoundCode.value;
    } else if (type === 3) {
      source = this.notificationSettingsForm.controls.generalSoundCode.value;
    }
    if (source !== null && source !== undefined) {
      this.signalRService.play('../../../assets/sound/' + source.toString() + '.mp3');
    }
  }

  SaveNotificationSettings() {
    this.commonService.postData(environment.insertOrUpdateNotificationSettings, this.notificationSettingsForm.value)
      .subscribe((res: any) => {
        if (res.isSuccess === true) {
          this.notifyService.showInfo(res.message, 'Success');
          this.signalRService.getNotificationSoundSetting();
          this.isSettingsDirty = false;
        } else {
          this.notifyService.showError(res.message, 'Fail');
        }
      }, () => {
        this.notifyService.showError('Something Went Wrong', 'Error');
      })
  }

  public decline() {
    if (this.isSettingsDirty === false) {
      this.activeModal.close(false);
    } else {
      this.confirmationService.confirm('md', 'Unsaved Changes Detected',
        'You have unsaved changes for notification settings. Press Cancel if you want to save changes first',
        'Discard', 'Cancel')
        .then((confirmed) => {
          if (confirmed === true) {
            this.activeModal.close(false);
          }
        })
    }
  }

  Zero() {
    this.signalRService.NotificationCount = '0';
    this.signalRService.OriginalNotificationCount = 0;
    this.signalRService.supportNotificationCount = '0';
    this.signalRService.OriginalSupportNotificationCount = 0;
    this.signalRService.TransactionNotificationCount = '0';
    this.signalRService.OriginalTransactionNotificationCount = 0;
    this.signalRService.BookingNotificationCount = '0';
    this.signalRService.OriginalBookingNotificationCount = 0;
    this.signalRService.TicketingNotificationCount = '0';
    this.signalRService.OriginalTicketingNotificationCount = 0;
    this.signalRService.unreadNotifications = [];
    this.signalRService.pushNotificationData = [];
    this.signalRService.unreadNotificationsForPopup = [];
    this.signalRService.last20SupportNotification = [];
    this.signalRService.last20TransactionNotification = [];
    this.signalRService.last20BookingNotification = [];
    this.signalRService.last20TicketingNotification = [];

    this.signalRService.OriginalSuspiciousActivityNotificationCount = 0;
    this.signalRService.SuspiciousActivityNotificationCount = '0';
    this.signalRService.last20SuspiciousActivityNotification = [];
  }
}
