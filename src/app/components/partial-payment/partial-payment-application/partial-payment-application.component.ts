import { CommonService } from 'src/app/shared/service/common.service';
import { NotificationService } from 'src/app/shared/service/notification.service';
import { environment } from 'src/environments/environment';
import { NgbModal } from "@ng-bootstrap/ng-bootstrap";
import { Component, HostListener, OnDestroy, OnInit } from "@angular/core";
import { ActivatedRoute, Router } from "@angular/router";
import { ClientSettings } from "../../../../settings/clientSettings";
import { Subscription } from "rxjs";
import {
  PartialPaymentApplicationApprovalComponent
} from "./partial-payment-application-approval/partial-payment-application-approval.component";
import {
  PartialPaymentApplicationHistoryComponent
} from "./partial-payment-application-history/partial-payment-application-history.component";

@Component({
  selector: 'app-partial-payment-application',
  templateUrl: 'partial-payment-application.component.html',
  styleUrls: ['partial-payment-application.component.scss']
})
export class PartialPaymentApplicationComponent implements OnInit, OnDestroy {
  paramsSubscription: Subscription;

  clientInfo: any;
  client: ClientSettings = new ClientSettings();
  list: any[] = [];
  pageSizeList = [];
  status: string;
  pageSize = 30;
  totalPageSize = 30;
  pageNo = 1;
  totalRecords = 0;
  agentList: any[] = [];
  selectedAgentIdForSearch = null;

  @HostListener('window:resize', ['$event'])
  onResize() {
    setTimeout(() => {
      const style = window.getComputedStyle(
        document.getElementById('main-page-body')
      );
      const searchElement = document.getElementById('search');
      const targetDiv = document.getElementById('auto-height');
      if (targetDiv) {
        targetDiv.style.maxHeight = searchElement
          ? `calc(100vh - ${style.marginTop} - ${searchElement.clientHeight}px - 110px)`
          : `calc(100vh - ${style.marginTop} - 180px`;
      }
    }, 0.5);
  }

  constructor(
    public commonService: CommonService,
    private notifyService: NotificationService,
    private modalService: NgbModal,
    private route: ActivatedRoute,
    private router: Router
  ) {
  }

  ngOnInit(): void {
    this.pageSizeList = this.commonService.GetItemPerPage();
    this.getAgentList();
    this.paramsSubscription = this.route.params.subscribe(() => {
      this.getList();
    });
    this.clientInfo = this.client.getClientInfo();
  }


  getList(pageNo = 1) {
    this.status = this.route.snapshot.paramMap.get('status');
    this.commonService.getData(environment.partialPaymentApplicationList + `?status=${this.status}&pageSize=${this.pageSize}&currentPageNumber=${pageNo}` + '&agentId=' + (this.selectedAgentIdForSearch??0))
      .subscribe((res: any) => {
        if (res.isSuccess === true) {
          this.list = res.data.data;
          this.totalRecords = res.data.totalRecords;
          this.pageNo = res.data.currentPageNumber;
          this.totalPageSize = res.data.pageSize
        } else {
          this.notifyService.showError('Something Went Wrong', 'Fail');
        }
      }, () => {
        this.notifyService.showError('Something Went Wrong', 'Error');
      })
  }

  pageChangeEvent(pageNo: number) {
    this.getList(pageNo);
  }

  approve(data, flag: 1 | 2) {
    const modalRef = this.modalService.open(PartialPaymentApplicationApprovalComponent, {
      size: 'lg',
      backdrop: 'static',
      scrollable: true
    });
    modalRef.componentInstance.btnOkText = flag === 1 ? 'Approve' : 'Reject';
    modalRef.componentInstance.btnCancelText = 'Abort';
    modalRef.componentInstance.approve = flag === 1;
    modalRef.componentInstance.data = data;

    modalRef.result.then(result => {
      if (result === true) {
        this.getList();
      }
    });
  }

  activate(data, flag: 1 | 2) {
    const modalRef = this.modalService.open(PartialPaymentApplicationApprovalComponent, {
      size: 'lg',
      backdrop: 'static',
      scrollable: true
    });
    modalRef.componentInstance.btnOkText = flag === 1 ? 'Activate' : 'De-Activate';
    modalRef.componentInstance.btnCancelText = 'Abort';
    modalRef.componentInstance.activate = flag === 1;
    modalRef.componentInstance.data = data;

    modalRef.result.then(result => {
      if (result === true) {
        this.getList();
      }
    });
  }

  update(data,) {
    const modalRef = this.modalService.open(PartialPaymentApplicationApprovalComponent, {
      size: 'lg',
      backdrop: 'static',
      scrollable: true
    });
    modalRef.componentInstance.btnOkText = 'Update';
    modalRef.componentInstance.btnCancelText = 'Abort';
    modalRef.componentInstance.update = true;
    modalRef.componentInstance.data = data;

    modalRef.result.then(result => {
      if (result === true) {
        this.getList();
      }
    });
  }

  openHistory(data) {
    const modalRef = this.modalService.open(PartialPaymentApplicationHistoryComponent, {
      size: 'xl',
      backdrop: 'static',
      scrollable: true
    });
    modalRef.componentInstance.userId = data.userId;

    modalRef.result.then(() => {
    });
  }

  getAgentList() {
    this.commonService.getData(environment.agentinfoDrpodownList)
      .subscribe((res: any) => {
        this.agentList = res;
      }, () => {
        this.notifyService.showError('Something Went Wrong', 'Error');
      })
  }

  goToDuePayment(agentId) {
    this.router.navigate(['/partial-payment/due-payment', 'All', agentId ?? 0, 3])
  }

  ngOnDestroy() {
    this.paramsSubscription.unsubscribe();
  }
  
}
