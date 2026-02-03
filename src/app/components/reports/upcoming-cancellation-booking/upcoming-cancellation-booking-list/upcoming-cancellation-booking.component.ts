import { DatePipe } from '@angular/common';
import { Component, HostListener, OnDestroy, OnInit } from '@angular/core';
import { FormBuilder, FormGroup } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { NgbCalendar, NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { CommonService } from 'src/app/shared/service/common.service';
import { NotificationService } from 'src/app/shared/service/notification.service';
import { environment } from 'src/environments/environment';
import { ClientSettings } from 'src/settings/clientSettings';
import { StatusChangeComponent } from "../../../modals/status-change/status-change.component";
import { ConfirmationService } from 'src/app/shared/service/confirmation.service';
import { Subscription } from "rxjs";
import { HttpEventType, HttpResponse } from '@angular/common/http';
import { DataValidationService } from 'src/app/shared/service/data-validation.service';

@Component({
  selector: 'app-upcoming-cancellation-booking',
  templateUrl: './upcoming-cancellation-booking.component.html',
  styleUrls: ['./upcoming-cancellation-booking.component.scss']
})

export class UpcomingCancellationBookingComponent implements OnInit {
  paramsSubscription: Subscription;

  @HostListener('document:keydown.enter')
  onDocumentKeydownEnter() {
    this.search();
  }

  client: ClientSettings = new ClientSettings();
  clientInfo: any;
  public reportForm: FormGroup;
  public reportList = [];
  
  pageNumber = 1;
  pageSize = 30;
  totalRecords: number;
  isPageLoading = false;
  isCollapsed = false;
  public currentItem;
  public currentBalance = 0;
  public adminPin = '';
  pageSizeList = [];
  searchValueChanged = false;
  pageNoChanged = false;
  actionPermission_list=[];
  countdowns: { [key: string]: string } = {}; // Stores countdowns for each row
  intervalId: any;

  constructor(private modalService: NgbModal,
    private calendar: NgbCalendar,
    private datePipe: DatePipe,
    private formBuilder: FormBuilder,
    private router: Router,
    private dateValidation: DataValidationService,
    private route: ActivatedRoute,
    private confirmationService: ConfirmationService,
    public commonService: CommonService,
    private notifyService: NotificationService) {
    this.clientInfo = this.client.getClientInfo();
    this.createForm();
  }

  
  createForm() {
    const currentDate = this.datePipe.transform(new Date(), 'yyyy-MM-dd');
    this.reportForm = this.formBuilder.group({

      pnr: null,
      uniqueTransId: null,
      pageSize: [30],
      pageNumber: [1]
    });

  }

  ngOnInit(): void {
    this.getMenuPermissionList();
    this.pageSizeList = this.commonService.GetItemPerPage();
   
    this.reportForm.valueChanges.subscribe(() => {
      this.searchValueChanged = true;
    });
    this.onResize();    
    this.isPageLoading = true;
    this.getUserAdminPin();    
    this. getReport() ;
    this.startCountdown();
  }


  clearForm() {
    this.reportForm.reset();
    this.reportForm.controls.pageSize.setValue(30);
  }

  search() {
    this.isPageLoading = false;
    this.getReport();
  }

  getReport() {

    console.log(this.reportForm.value)
    const pageNoToSend = this.searchValueChanged && !this.pageNoChanged ? 1 : this.reportForm.get('pageNumber').value ?? 1;
    const pageSizeToSend = this.searchValueChanged ? this.reportForm.get('pageSize').value ?? 30 : this.pageSize;
    this.reportForm.patchValue({
      pageNumber: pageNoToSend
    });
    //console.log(this.reportForm.value);
    this.commonService.postData(environment.upcomingCancellationList ,
      this.reportForm.value).subscribe(
        (res: any) => {
          console.log(res, 'Main Output ');
          this.reportList = res.data.data;
          if( this.reportList?.length>0)
          {   this.reportList.forEach((item) => {              
              item.scheduledAt= new Date(item.scheduledAt);    
          });
        }
          this.totalRecords = res.data.totalRecords;
          this.pageSize = res.data.pageSize;
          this.pageNumber = res.data.currentPageNumber;
          //console.log(this.reportList);
        });
    this.pageNoChanged = false;
    this.searchValueChanged = false;
  }
  pageChangeEvent(pageNumber: number) {
    
    this.reportForm.controls.pageNumber.setValue(pageNumber);
    this.pageNoChanged = true;
    this.getReport();
  }

  getUserAdminPin() {
    this.commonService.getData(environment.adminpinByUser).subscribe(
      (res: any) => {
        //console.log('admin pin', res);
        this.adminPin = res?.pin;
      },
      (error) => {
        //console.log(error);
      }
    );
  }
 
  DeleteUserEmail(data) {
    this.confirmationService
      .confirm(
        'md',
        'Are you sure?',
        'Want to Delete Scheduler with PNR : ' + data.pnr + ' and Booking id : ' + data.uniqueTransID
      )
      .then((confirmed) => {
        if (confirmed) {
          let peram={
            Key:data.key,
            PNR:data.pnr,
            ItemCodeRef:data.itemCodeRef,            
            UniqueTransID:data.uniqueTransID

          }
          this.commonService.postData(environment.upcomingCancellationDelete,peram).subscribe(
              (res: any) => {
                console.log(res);
                if(res.isSuccess){
                          this.getReport();
                          this.notifyService.showSuccess("Scheduler is deleted..","Successful");}
                        else{
                          this.notifyService.showWarning("Something went wrongS","Fail!");
                          this.getReport();
                        }
              
              },
              (error) => {
                console.log(error);
                this.notifyService.showWarning(
                  'Something went wrong',
                  'Fail!'
                );
              }
            );
        }
      })
      .catch(() => { });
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
        targetDiv.style.maxHeight = searchElement ? `calc(100vh - ${style.marginTop} - ${searchElement.clientHeight}px - 80px)` :
          `calc(100vh - ${style.marginTop} - 80px`;
      }
    }, .5);
  } 
  
  sync() {
    this.isPageLoading = false;
    this.confirmationService
    .confirm(
      'md',
      'Confirm Sync',
      'Sync will expire past confirmed bookings and add missing ones. Proceed?'
    )
    .then((confirmed) => {
      if (confirmed) {
    this.getSync();}});
  }

  getSync() {
    const obj = {
      CurrentDate: new Date().toISOString(),
      ApiIds: [1] // Sending ApiIds = 1
    };

    this.commonService.postData(environment.upcomingCancellationListSync, obj).subscribe(
      response => {
        console.log('Sync successful', response);
      },
      error => {
        console.error('Sync failed', error);
      }
    );
  }

  // ngOnDestroy() {
  //   this.paramsSubscription.unsubscribe();
  // } 
  getMenuPermissionList() {
    this.commonService.GetRoleWiseActionsPermission(this.router.url).subscribe(
      (res: any) => {
        this.actionPermission_list = res;
      },
      (error) => { 
        this.actionPermission_list = [];
      }
    );
  }
  customEvent( data) { 
        window.open('/reports/ticketdetails/' + data + '/' + 'Confirmed', '_blank');
  }
 

  startCountdown() {
    this.intervalId = setInterval(() => {
      if (!this.reportList) return;

      this.reportList.forEach((data: any) => {
        this.countdowns[data.uniqueTransID] = this.getRemainingTime(data.scheduledAt);
      });

    }, 1000);
  }

  getRemainingTime(scheduledAt: string): string {
    if (!scheduledAt) return 'Invalid Date';
  
    const scheduledDate = new Date(scheduledAt);
    const localDate = new Date(scheduledDate.getTime());
  
    const now = new Date();
  
    const diff = localDate.getTime() - now.getTime();
    console.log(localDate, now, diff);
   
    if (diff <= 0) return '00:00:00'; 
    
    const hours = Math.floor(diff / (1000 * 60 * 60));
    const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
    const seconds = Math.floor((diff % (1000 * 60)) / 1000);
  
    return `${this.pad(hours)}:${this.pad(minutes)}:${this.pad(seconds)}`;
  }
  

  pad(num: number): string {
    return num.toString().padStart(2, '0');
  }

}

