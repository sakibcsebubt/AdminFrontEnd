import { Component, OnDestroy, OnInit } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { ClientSettings } from 'src/settings/clientSettings';
import { Subscription } from "rxjs";
import { CommonService } from "../../../shared/service/common.service";
import { environment } from "../../../../environments/environment";
import { NotificationService } from "../../../shared/service/notification.service";

@Component({
  selector: 'app-search-result',
  templateUrl: './search-result.component.html',
  styleUrls: ['./search-result.component.scss']
})

export class SearchResultComponent implements OnInit, OnDestroy {
  paramsSubscription: Subscription;
  client: ClientSettings = new ClientSettings();
  clientInfo: any;
  OpeningBalance =-1;
  isOpeningBalance=false
  data: any;
  partialPaymentInfo: any;
  searchValue = '';
  groupData = [];

  constructor(
    private route: ActivatedRoute,
    public commonService: CommonService,
    private notificationService: NotificationService
  ) {
    this.paramsSubscription = this.route.params.subscribe(() => {
      this.searchValue = this.route.snapshot.paramMap.get('data');
      this.search();
    });
    this.searchValue = this.route.snapshot.paramMap.get('data');
  }

  ngOnInit(): void {
    this.search();
    this.clientInfo = this.client.getClientInfo();
  }

  search() {
    this.searchValue = this.searchValue.trim();
    this.isOpeningBalance=false;
    if (this.searchValue !== '') { 
      this.commonService.getData(environment.globalSearch + '/' + this.searchValue).subscribe((res: any) => {
        if (res.status === 200) {
          this.data = res.data.searchResult;
          this.partialPaymentInfo = res.data.partialPaymentInfo;
          this.makeGroup(this.data, this.partialPaymentInfo);
        } else {
          this.commonService.MessageHandler(res);
          this.data = [];
          this.partialPaymentInfo = [];
          this.makeGroup(this.data, this.partialPaymentInfo);
        }
        console.log(res);
      },
        (error) => {
          console.log(error);
          this.notificationService.showError('Something Went Wrong', 'Error');
        });
    } else {
      this.notificationService.showInfo('Y eee. Something has successfully failed', 'Wise Man\'s Observation');
    }
  }

  makeGroup(data, partialPaymentInfo) {
    this.groupData = [];
    data.forEach(item => {
      const exists = this.groupData.find(x => x.groupName === item.bookingId);
      console.log(exists, 'makeGroup')
      if (exists === undefined) {
        const partialPayment = partialPaymentInfo.find(x => x.bookingId === item.bookingId);
        let obj: any = {
          groupName: item.bookingId,
          partialPayment: partialPayment,
          hasPartialPayment: partialPayment !== null && partialPayment !== undefined,
          agentLimit: undefined,
          showAgentLimit: false,
          data: [],
          ledger: [],
          showLedger: false
        }
        obj.data.push(item);
        this.groupData.push(obj);
      } else {
        exists.data.push(item);
      }
    })
  }

  customEvent(e, flag, data) {
    switch (flag) {
      case 3:
        if (data.status === 'Cancelled') {
          window.open('/reports/ticketdetails-cancel/' + data.uniqueTransID + '/' + data.status, '_blank');
        } else {
          window.open('/reports/ticketdetails/' + data.uniqueTransID + '/' + data.status, '_blank');
        }
        break;
    }
  }

  GetLedger(bookingId) {

    
    const target = this.groupData.find(z => z.groupName === bookingId);
    const pnr = target.data[0]?.pnr;
    

    if (target.showLedger === false) {
      
      target.showLedger = true;
      if (target.ledger.length === 0) {
            this.isOpeningBalance=true;
        this.commonService.postData(environment.getOpeningBalanceForSingleAgentOrPNR, {pnr: pnr, BookingId:bookingId}).subscribe(
        (res:any)=>{
          this.OpeningBalance=res.data; 
        });
        let url=environment.globalSearchLedger + '?BookingId=' + bookingId ;
        if(pnr?.length>0)url+='&Pnr=' + pnr;
        
        this.commonService.getData(url)
          .subscribe((res: any) => {
            if (res.isSuccess === true) {
              target.ledger = res.data;
            } else {
              target.ledger = [];
            }
          }, () => {
            this.notificationService.showError('Something Went Wrong', 'Error');
          })
      }
    } else {
      target.showLedger = false;
    }
  }

  GetHistory(bookingId) {
    const target = this.groupData.find(z => z.groupName === bookingId);
    const uniqueId = target.data[0]?.uniqueTransID
    window.open('/tickets/unique-id-history/' + bookingId + '/' + uniqueId, '_blank');
  }

  ngOnDestroy() {
    this.paramsSubscription.unsubscribe();
  }

  getAgentPartialPaymentLimit(agentId, groupName) {
    const target = this.groupData.find(z => z.groupName === groupName);
    if (target.agentLimit === undefined) {
      this.commonService.getData(environment.partialPaymentApplicationList + `?status=Approved&pageSize=1&currentPageNumber=1&agentId= ${agentId}`)
        .subscribe((res: any) => {
          if (res.isSuccess === true) {
            target.agentLimit = res.data.data;
            target.showAgentLimit = true;
            console.log('agent partial payment limit', target.agentLimit);
          } else {
            this.notificationService.showError('Something Went Wrong loading agent partial payment limit', 'Fail');
          }
        }, () => {
          this.notificationService.showError('Something Went Wrong loading agent partial payment limit', 'Error');
        })
    } else {
      target.showAgentLimit = !target.showAgentLimit;
    }
  }
}
