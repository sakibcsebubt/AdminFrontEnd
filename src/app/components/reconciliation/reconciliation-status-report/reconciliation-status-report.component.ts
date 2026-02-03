import { DatePipe } from '@angular/common';
import { Component, HostListener, OnInit } from '@angular/core';
import { FormBuilder, FormGroup } from '@angular/forms';
import { CommonService } from 'src/app/shared/service/common.service';
import { NotificationService } from 'src/app/shared/service/notification.service';
import { environment } from 'src/environments/environment';
import { ClientSettings } from 'src/settings/clientSettings';
import { DataValidationService } from 'src/app/shared/service/data-validation.service';
import { ModalDismissReasons, NgbModal } from '@ng-bootstrap/ng-bootstrap';

@Component({
  selector: 'reconciliation-status-report',
  templateUrl: './reconciliation-status-report.component.html',
  styleUrls: ['./reconciliation-status-report.component.scss'],
})
export class ReconciliationStatusReportComponent implements OnInit {
  client: ClientSettings = new ClientSettings();
  clientInfo: any;

  public reportForm: FormGroup;
  public supplierList: any[] = [];
  reconciliationType: number;
  outerCardList = [];

  isCollapsed = false;
  searchValueChanged = false;
  closeResult: string;
  chart: any;
  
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
          ? `calc(100vh - ${style.marginTop} - ${searchElement.clientHeight}px - 80px)`
          : `calc(100vh - ${style.marginTop} - 80px`;
      }
    }, 0.5);
  }

  constructor(
    private datePipe: DatePipe,
    private formBuilder: FormBuilder,
    private commonService: CommonService,
    private modalService: NgbModal,
    private dateValidation: DataValidationService,
    private notifyService: NotificationService
  ) {
    this.createForm();
    this.clientInfo = this.client.getClientInfo();
  }

  getApiList() {
    this.commonService.getData(environment.apiDrpodownList).subscribe(
      (res: any) => {
        this.supplierList = res;
      },
      (error) => {}
    );
  }

  createForm() {
    this.reportForm = this.formBuilder.group({
      supplierId: [null],
      issueDateFrom: [null],
      issueDateTo: [null],
      pageSize: [30],
      pageNo: [1],
      reconciliationType: [0],
    });
  }

  ngOnInit(): void {
    this.createForm();
    this.SetDate(1);
    this.getApiList();
    this.reportForm.valueChanges.subscribe(() => {
      this.searchValueChanged = true;
    });
    this.onResize();
    this.Search();
    this.reconciliationType = 0;
  }

  clearForm() {
    this.reportForm.reset();
    this.reportForm.controls.pageNo.setValue(1);
    this.reportForm.controls.pageSize.setValue(30);
    this.reportForm.controls.reconciliationType.setValue('0');
    this.SetDate(1);
    this.outerCardList = [];
    this.reconciliationType = 0;
  }

  Search() {
    //console.log('Report Search Data ', this.reportForm.value);
    const supplierId = this.reportForm.controls.supplierId.value ?? 0;
    const issueDateFrom = this.reportForm.controls.issueDateFrom.value ?? Date();
    const issueDateTo = this.reportForm.controls.issueDateTo.value ?? '';
    const reconciliationType = this.reportForm.controls.reconciliationType.value ?? 0;

    const dateDiff = this.dateValidation.DateDifference(issueDateFrom, issueDateTo)

    if(!dateDiff){
      this.dateValidation.InvalidDateError();
      return false;
    }
    else if(issueDateFrom > issueDateTo){
      this.notifyService.showInfo("FromDate can not be greater than ToDate", "Info");
      return false;
    }

    this.commonService
      .getData(
        environment.getDateWiseReconciliationStatus +
          `?supplierId=${supplierId}&issueDateFrom=${issueDateFrom}&issueDateTo=${issueDateTo}&reconciliationTypeId=${reconciliationType}`
      )
      .subscribe(
        (res: any) => {
          //console.log('Response Data ', res);
          this.outerCardList = [];
          if(res === null || res === undefined){
            this.notifyService.showError("Something Went Wrong!","No Data Found");
            return;
          }
          else if(res.isSuccess == true){
            this.outerCardList = res.data;
          }
          else{
            this.notifyService.showError("Something Went Wrong!", res.message);
            console.log(res.error);
          }
        },
        (error) => {
          this.notifyService.showError("Something Went Wrong!","No Data Found");
          console.log(error);
        }
      );
    this.searchValueChanged = false;
  }

  SetDate(day) {
    this.reportForm.patchValue({
      issueDateFrom: this.datePipe.transform(
        new Date().setDate(new Date().getDate() - Number(day)),
        'yyyy-MM-dd'
      ),
      issueDateTo: this.datePipe.transform(new Date().setDate(new Date().getDate()), 'yyyy-MM-dd')
    });
  }

  searchCollapse() {
    this.isCollapsed = !this.isCollapsed;
    this.onResize();
  }

  private getDismissReason(reason: any): string {
    if (reason === ModalDismissReasons.ESC) {
      return 'by pressing ESC';
    } else if (reason === ModalDismissReasons.BACKDROP_CLICK) {
      return 'by clicking on a backdrop';
    } else {
      return `with: ${reason}`;
    }
  }

  handleInnerCardClick(content: any, innerCard: any): void {
    this.prepareChartData(innerCard);
    this.modalService.open(content, { size: 'xl', ariaLabelledBy: 'modal-basic-title' }).result.then((result) => {
      this.closeResult = `Closed with: ${result}`;
    }, (reason) => {
      this.closeResult = `Dismissed ${this.getDismissReason(reason)}`;
    });
  }

  private prepareChartData(element: any) {
    var backgroundColors = ['#fdc500', '#003f88', '#788bff', '#bfd7ff', '#6d597a', '#14213d'];
    var countBackgroundColors = ['#fca311', '#023e8a'];

      var isReconciled = false;
      var labels = [];
      var series = [];
      var datasets = [];
      var countDatasets = [];
      var countLabels = [];
      var countSeries = [];

      if (element.issueReissueCount === 0 && element.refundVoidCount === 0) {
        isReconciled = false;
        labels = countLabels = ['Not Reconciled Yet'];
        series = countSeries = [100];
        datasets = countDatasets = [
          {
            label: 'Not Ok',
            data: series,
            backgroundColor: ['#d00000'],
            borderWidth: 1
          }
        ];
      }
      else {
        isReconciled = true;
        labels = [
          'BSP Total Sales',
          'BSP Total Refund',
          'Portal Total Sales',
          'Portal Total Refund',
          'Sales Profit/Loss',
          'Refund Profit/Loss',
        ];
        series = [
          element.bspTotalSellingAmount,
          element.portalTotalSellingAmount,
          element.bspTotalRefundAmount,
          element.portalTotalRefundAmount,
          element.issueReissueProfitLoss,
          element.refundVoidProfitLoss,
        ];
        datasets = [
          {
            label: 'Ok',
            data: series,
            backgroundColor: backgroundColors,
            borderWidth: 1
          }
        ];

        countLabels = [
          'Issue/Reissue Count',
          'Refund/Void Count'
        ];
        countSeries = [
          element.issueReissueCount,
          element.refundVoidCount
        ];
        countDatasets = [
          {
            label: 'Ok',
            data: countSeries,
            backgroundColor:
            countBackgroundColors,
            borderWidth: 1
          }
        ];
      }

      this.chart = {
        cartProparty: {
          supplierName: element.supplierName,
          ticketIssueDate: element.ticketIssueDate,
          isReconciled: isReconciled,
          issueReissueCount: element.issueReissueCount,
          refundVoidCount: element.refundVoidCount,
          bspTotalSellingAmount: element.bspTotalSellingAmount,
          bspTotalRefundAmount: element.bspTotalRefundAmount,
          portalTotalSellingAmount: element.portalTotalSellingAmount,
          portalTotalRefundAmount: element.portalTotalRefundAmount,
          issueReissueProfitLoss: element.issueReissueProfitLoss,
          refundVoidProfitLoss: element.refundVoidProfitLoss
        },
        type: 'pie',
        data: {
          labels,
          datasets: datasets
        },
        countData: {
          labels: countLabels,
          datasets: countDatasets
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          title: {
            display: true,
            text: 'Issue And Refund',
            fontSize: 11,
            fontColor: '#333',
            padding: 10,
          },
          legend: {
            display: true,
            position: 'right',
            align: 'center',
            labels: {
              fontSize: 10,
              fontColor: '#333',
              boxWidth: 10
            }
          }
        },
        countOptions: {
          responsive: true,
          maintainAspectRatio: false,
          title: {
            display: true,
            text: 'Issue And Refund Count',
            fontSize: 11,
            fontColor: '#333',
            padding: 10,
          },
          legend: {
            display: true,
            position: 'right',
            align: 'center',
            labels: {
              fontSize: 10,
              fontColor: '#333',
              boxWidth: 10
            }
          }
        }
      };
  }

  ngOnDestroy(): void {
    // localStorage.removeItem('searchValue');
  }
}
