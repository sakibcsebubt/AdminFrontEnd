import { Component, HostListener, OnInit } from '@angular/core';
import { environment } from 'src/environments/environment';
import { Subscription } from 'rxjs';
import { FormBuilder, FormGroup } from '@angular/forms';
import { ClientSettings } from 'src/settings/clientSettings';
import { ActivatedRoute, Router } from '@angular/router';
import { DatePipe } from '@angular/common';
import { CommonService } from 'src/app/shared/service/common.service';

@Component({
  selector: 'app-irregular-agent-list',
  templateUrl: './irregular-agent-list.component.html',
  styleUrls: ['./irregular-agent-list.component.scss']
})
export class IrregularAgentListComponent implements OnInit {

  paramsSubscription: Subscription;
  exportTypeList = [];
  public searchForm: FormGroup;
  public agentinfo_list = [];
  public data = [];
  public roleId = 2;
  public searchValueChanged = false;
  pageNoChanged = false;
  pageNo = 1;
  pageSize = 30;
  totalRecords: number;
  isPageLoading = false;
  isCollapsed = false;
  public status = '';
  pageSizeList = [];
  public localURL = '';
  clientInfo: any;
  client: ClientSettings = new ClientSettings();
  public fileName = '';
  // public grantedClients: string[] = [
  //   // 'travelchamp',
  //   // //'triplover',
  //    'firsttrip'
  // ];
  hasAccess: boolean = false;
  zoneList = [];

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
          : `calc(100vh - ${style.marginTop} - 80px`;
      }
    }, 0.5);
  }

  constructor(
    private route: ActivatedRoute,
    private datePipe: DatePipe,
    private formBuilder: FormBuilder,
    public _commonService: CommonService,
    private router: Router,
  ) {
    this.createForm();
    this.paramsSubscription = this.route.params.subscribe(() => {
      this._commonService
        .GetRoleWiseActionsPermission(this.router.url)
        .subscribe(
          (res: any) => {

          },
          (error) => {
            console.log(error);

          }
        );
      this.status = "approved";
      this.getAgentList();
      this.getAgentinfoList();
      this.getZoneList();
      this.exportTypeList = this._commonService.GetExportType();
    });
  }

  createForm() {

    this.searchForm = this.formBuilder.group({
      agentId: [null],
      fromDate: [null],
      toDate: [null],
      pageSize: [30],
      pageNo: [1],
      zoneId: [null],
    });
  }

  ngOnInit() {
    this.clientInfo = this.client.getClientInfo();
    this.pageSizeList = this._commonService.GetItemPerPage();
    this.searchForm.valueChanges.subscribe(() => {
      this.searchValueChanged = true;
    });
    this.getAgentList();

    this.onResize();
  }

  search() {
    this.pageNo = 1;
    this.isPageLoading = false;
    this.getAgentinfoList();
  }
  getAgentinfoList() {
    this.agentinfo_list = [];
    this.totalRecords = 0;
    const agentId = this.searchForm.controls.agentId.value ?? '';
    const pageNoToSend =
      this.searchValueChanged && !this.pageNoChanged
        ? 1 : this.searchForm.get('pageNo').value ?? 1;
    const pageSizeToSend = this.searchValueChanged
      ? this.searchForm.get('pageSize').value ?? 30
      : this.pageSize;
    const zoneId = this.searchForm.controls.zoneId.value ?? '';

    this.searchForm.patchValue({
      pageNo: pageNoToSend,
    });
    let url = environment.InactiveAgentList + `?pageNumber=${pageNoToSend}&pageSize=${pageSizeToSend}`;
    console.log(agentId);
    if (agentId != null && agentId != undefined)
      url += `&agentId=${agentId}`;

    if (zoneId != null && zoneId != undefined)
      url += `&zoneId=${zoneId}`;

    this._commonService
      .getData(url)
      .subscribe(
        (res: any) => {
          this.agentinfo_list = res.data;
          this.totalRecords = res.totalRecords;
          this.pageSize = res.pageSize;
          this.pageNo = res.currentPageNumber;
          this.agentinfo_list.forEach((element) => {
            element.deliveryMethodToShow =
              element.otpDeliveryMethod === 1 ? 'Email' : 'SMS';
            element.isTicketIssue2FAActive = element.isTicketIssue2FAActive
              ? element.isTicketIssue2FAActive
              : false;
          });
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
      pageNo,
    });
    this.pageNoChanged = true;
    this.getAgentinfoList();
  }

  getAgentList() {
    this._commonService
      .getData(
        environment.agentinfoAutocompleteList +
        `?status=${this.status}&roleId=${this.roleId}`
      )
      .subscribe((res: any) => {
        this.data = res;
        console.log('agent list', res);
      });
  }

  clearForm() {
    this.searchForm.reset();
    this.searchForm.patchValue({
      pageSize: 30,
      creditType: 0,
    });
  }

  searchCollapse() {
    this.isCollapsed = !this.isCollapsed;
    this.onResize();
  }



  getZoneList() {
    this._commonService
      .getData(environment.getZoneList)
      .subscribe((res: any) => {
        if (res) {
          this.zoneList = res;
          this.zoneList.push({ id: -1, name: 'No Zone' });
        }
      });
  }
  fileDownloadExcel(filetype) {

    this.totalRecords = 0;
    const agentId = this.searchForm.controls.agentId.value ?? '';

    const zoneId = this.searchForm.controls.zoneId.value ?? '';

    let url = environment.Excel_InactiveAgentList + `?filetype=${filetype}`;
    console.log(agentId);

    if (agentId != null && agentId != undefined)
      url += `&agentId=${agentId}`;

    if (zoneId != null && zoneId != undefined)
      url += `&zoneId=${zoneId}`;
    this._commonService.nativeDownload(url);
  }
}
