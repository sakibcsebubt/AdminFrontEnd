import {HttpClient} from '@angular/common/http';
import {Component, HostListener, OnDestroy, OnInit} from '@angular/core';
import {ActivatedRoute, Router} from '@angular/router';
import {CommonService} from 'src/app/shared/service/common.service';
import {environment} from 'src/environments/environment';
import {FormBuilder, FormGroup} from '@angular/forms';
import {NgbModal} from '@ng-bootstrap/ng-bootstrap';
import {DatePipe} from '@angular/common';
import {ClientSettings} from 'src/settings/clientSettings';
import {Subscription} from "rxjs";

@Component({
  selector: 'app-agent-imbalance-list',
  templateUrl: 'agent-imbalance-list.component.html',
  styleUrls: ['agent-imbalance-list.component.scss']
})
export class AgentImbalanceListComponent implements OnInit, OnDestroy {
  paramsSubscription: Subscription;

  public searchForm: FormGroup;
  public agentList = [];
  public agentImbalanceList = [];
  public toDate = '';
  public fromDate = '';
  searchValueChanged = false;
  pageNoChanged = false;
  pageNo = 1;
  pageSize = 30;
  totalRecords: number;
  isCollapsed = false;
  receiptType = '';
  clientInfo: any;
  client: ClientSettings = new ClientSettings();
  pageSizeList = [];
  public totalAmount: number = 0;
  public totalTopupAmountAdmin: number = 0;
  public totalImbalanceAmount: number = 0;
  public totalRemainingAmount: number = 0;
  agentImbalanceHistoryTotal;
  grandTotalApiCallFlag = true;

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

  constructor(private datePipe: DatePipe,
              private modalService: NgbModal,
              private route: ActivatedRoute,
              private http: HttpClient,
              private formBuilder: FormBuilder,
              private commonService: CommonService,
              private router: Router,
  ) {
    this.createForm();
    this.paramsSubscription = this.route.params.subscribe(() => {
      this.pageNo = 1;
      this.receiptType = this.route.snapshot.params.type;
      this.GetAgentImbalance();
    });
  }

  ngOnInit() {
    this.clientInfo = this.client.getClientInfo();
    this.SetDate(0);
    this.pageSizeList = this.commonService.GetItemPerPage();
    this.getAgentList();
    this.searchForm.valueChanges.subscribe(() => {
      this.searchValueChanged = true;
    });
    this.onResize();

    const searchValue = JSON.parse(localStorage.getItem('searchValue'));
    if (searchValue) {
      this.searchForm.patchValue({
        toDate: searchValue.toDate,
        fromDate: searchValue.fromDate
      });
      this.boundMethods();
      localStorage.removeItem('searchValue');
    } else {
      this.SetDate(0);
    }
    this.searchForm.valueChanges.subscribe(() => {
      this.searchValueChanged = true;
    });
    this.onResize();
    for (const controlElement in this.searchForm.controls) {
      if (controlElement === 'pageSize' || controlElement === 'pageNo') {
        continue;
      }
      this.searchForm.controls[controlElement].valueChanges.subscribe(() => {
        this.grandTotalApiCallFlag = true;
      });
    }
  }

  createForm() {
    this.searchForm = this.formBuilder.group({
      agentId: [null],
      fromDate: [null],
      toDate: [null],
      pageSize: [30],
      pageNo: [1],
    });
  }

  getAgentList() {
    this.commonService.getData(environment.agentListForImbalance).subscribe(
      (res: any) => {
        this.agentList = res.data;
      });
  }

  SetDate(day) {
    this.searchForm.patchValue({
      fromDate: this.datePipe.transform(new Date().setDate(new Date().getDate() - Number(day)), 'yyyy-MM-dd'),
      toDate: this.datePipe.transform(new Date(), 'yyyy-MM-dd')
    });
    this.GetAgentImbalance();
    this.boundMethods();
  }

  GetAgentImbalance() {
    this.fromDate = this.searchForm.controls.fromDate.value;
    this.toDate = this.searchForm.controls.toDate.value;
    const agentId = this.searchForm.controls.agentId.value ?? 0;

    const pageNoToSend = this.searchValueChanged && !this.pageNoChanged ? 1 : this.searchForm.get('pageNo').value ?? 1;
    const pageSizeToSend = this.searchValueChanged ? this.searchForm.get('pageSize').value ?? 30 : this.pageSize;

    this.searchForm.patchValue({
      pageNo: pageNoToSend
    });
    this.commonService.getData(environment.agentImbalanceHistory + `?agentId=${agentId}&pageNumber=${pageNoToSend}&pageSize=${pageSizeToSend}&fromDate=${this.fromDate}&toDate=${this.toDate}`).subscribe(
      (res: any) => {

        this.agentImbalanceList = res.data.data;
        this.totalRecords = res.data.totalRecords;
        this.pageSize = res.data.pageSize;
        this.pageNo = res.data.currentPageNumber;
        this.totalAmount = 0;
        this.totalTopupAmountAdmin = 0;
        this.totalImbalanceAmount = 0;
        this.totalRemainingAmount = 0;

        this.agentImbalanceList.forEach((item) => {
          this.totalAmount += item.amount;
          this.totalTopupAmountAdmin += item.topupAmountAdmin;
          this.totalImbalanceAmount += item.imbalanceAmount;
          this.totalRemainingAmount += item.remainingAmount;
        });
        console.log(this.agentImbalanceList);
      },
      (error) => {
        console.log(error);
      }
    );
    this.pageNoChanged = false;
    this.searchValueChanged = false;
  }

  pageChangeEvent(pageNo: number) {
    this.searchForm.patchValue({
      pageNo
    });
    this.pageNoChanged = true;
    this.GetAgentImbalance();
  }

  clearForm() {
    this.searchForm.reset();
    this.searchForm.controls.pageSize.setValue(30);
  }

  search() {
    this.GetAgentImbalance();
    this.boundMethods();
  }

  searchCollapse() {
    this.isCollapsed = !this.isCollapsed;
    this.onResize();
  }

  AddTransaction(agentId, id, remaining) {
    const objToSet = {
      id,
      agentId,
      agentName: this.agentList.find(x => x.id === id)?.name,
      remaining
    };
    localStorage.setItem('imbalanceTransEntry', JSON.stringify(objToSet));
    this.router.navigate(['apis/agent-imbalance-transaction-entry']);
  }

  getTotalReport() {
    this.fromDate = this.searchForm.controls.fromDate.value;
    this.toDate = this.searchForm.controls.toDate.value;
    const agentId = this.searchForm.controls.agentId.value ?? 0;

    const pageNoToSend = this.searchValueChanged && !this.pageNoChanged ? 1 : this.searchForm.get('pageNo').value ?? 1;
    const pageSizeToSend = this.searchValueChanged ? this.searchForm.get('pageSize').value ?? 30 : this.pageSize;

    this.searchForm.patchValue({
      pageNo: pageNoToSend
    });
    this.commonService.getData(environment.agentImbalanceHistoryTotal + `?agentId=${agentId}&fromDate=${this.fromDate}&toDate=${this.toDate}`).subscribe(
      (res: any) => {

        console.log('agentImbalanceHistoryTotal: ', res)
        this.agentImbalanceHistoryTotal = res.data;
        console.log(this.agentImbalanceList);
      },
      (error) => {
        console.log(error);
      }
    );
  }

  boundMethods() {
    this.searchForm.controls.pageNo.setValue(1);
    if (this.grandTotalApiCallFlag) {
      this.getTotalReport();
      this.grandTotalApiCallFlag = false;
    }
  }

  ngOnDestroy() {
    this.paramsSubscription.unsubscribe();
  }
}
