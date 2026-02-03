import { HttpClient } from '@angular/common/http';
import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { ModalDismissReasons, NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { NgxSpinnerService } from 'ngx-spinner';
import { CommonService } from 'src/app/shared/service/common.service';
import { environment } from 'src/environments/environment';
import { doughnutData, pieData } from '../../shared/data/chart';
import { FormBuilder, FormGroup } from '@angular/forms';
import { DatePipe } from '@angular/common';

@Component({
  selector: 'app-dashboard',
  templateUrl: './dashboard.component.html',
  styleUrls: ['./dashboard.component.scss']
})
export class DashboardComponent implements OnInit {

  public isCollapsed = true;
  public reportForm: FormGroup;

  public pieData = pieData;
  public totalBookingCount = 0;
  public totalBookingCountB = '';
  public totalFailedBookingCount = 0;
  public totalFailedBookingCountB = '';
  public totalTicketOrderCount = 0;
  public totalTicketOrderCountB = '';
  public totalTicketCount = 0;
  public totalTicketCountB = '';
  public totalTicketSalesAmount = 0;
  public totalFlightSearch = 0;
  public totalFlightSearchB = '';
  public totalTicketSalesAmountB = '';
  public totalHeightTicketCount = 0;
  public totalTopUP = 0;
  public totalTopUPB = '';
  public totalCashback = 0;
  public totalCashbackB = '';
  public HeightTicketAirlines = [];
  public HeightTicketAgents = [];
  public HeightTicketSegments = [];
  public HighestSellingZones = [];
  public HighestTopupAgents = [];
  public HighestTicketedSegmetsApiwise = [];
  public chart1 = this.defaultJson();
  public chart2 = this.defaultJson();
  public chart3 = this.defaultJson();
  public chart4 = this.defaultJson();
  public chart5 = this.defaultJson();
  public chart6 = this.defaultJson();
  public closeResult: string;
  actionList = [];

  constructor(private modalService: NgbModal,
    private router: Router,
    private spinner: NgxSpinnerService,
    public http: HttpClient,
    public commonService: CommonService,
    private formBuilder: FormBuilder,
    private datePipe: DatePipe,
  ) {
    Object.assign(this, { doughnutData, pieData });
  }


  ngOnInit() {
    this.createForm();

    this.GetRoleWiseActionsPermission(this.router.url);
    this.search(1);

  }

  getTotalFligtSearchCount() {
    const data = {
      agentId: 0,
      fromDate: this.reportForm.get('fromDate').value,
      toDate: this.reportForm.get('toDate').value
    };
    this.commonService.postData(environment.TotalFligtSearchCount, data).subscribe(
      (res: any) => {
        this.totalFlightSearch = res??0.00.toFixed(2);//this.GetSomething(res);
        //this.totalFlightSearchB = this.GetSomething1(res);
      },
      (error) => {
        this.spinner.hide();
        console.log(error);
      }
    );
  }

  search(flag: 0 | 1) {
    if (flag === 0) {
      this.reportForm.patchValue({
        setDate: -1
      });
    }

    localStorage.setItem('searchValue1', JSON.stringify(this.reportForm.value));
    this.getTotalBookingCount();
    this.getTotalFailedBookingCount();
    this.getTotalTicketOrderCount();
    this.getTotalTicketCount();
    this.getTotalTicketSalesAmount();
    this.getTotalTopUp();
    this.GetChartData();
    this.getTotalCashBack();
    this.getTotalFligtSearchCount();
  }

  defaultJson() {
    return {
      type: 'Bar',
      data: {
        labels: [],
        series: [
          []
        ]
      },
      options: {
        height: 303,
        seriesBarDistance: 5,
        axisX: {
          showGrid: true,
          labelInterpolationFnc(value) {
            return value.slice(0, 100);
          }
        }
      },
      events: {
        created: (data) => {
        }
      }
    };
  }

  GetRoleWiseActionsPermission(url) {
    this.commonService.getData(environment.roleWiseActionsPermission + `?PageUrl=${url}`).subscribe(
      (res: any) => {
        this.actionList = res;
      },
      (error) => {
        console.log(error);
      }
    );
  }

  public chartClicked(content, chartType: any): void {
    if (chartType === 'airline') {
      this.openAirlines(content);
    }
    if (chartType === 'agent') {
      this.openAgents(content);
    }
    if (chartType === 'segment') {
      this.openSegments(content);
    }
    if (chartType === 'zone') {
      this.openZones(content);
    }
    if (chartType === 'topup') {
      this.openTopups(content);
    }
    if (chartType === 'supplier') {
      this.openSuppliers(content);
    }
  }

  createForm() {
    this.reportForm = this.formBuilder.group({
      fromDate: this.datePipe.transform(new Date(), 'yyyy-MM-dd'),
      toDate: this.datePipe.transform(new Date(), 'yyyy-MM-dd'),
      pageNo: 1,
      pageSize: 5,
      setDate: -1
    });

    const searchValue = JSON.parse(localStorage.getItem('searchValue1'));
    if (searchValue) {
      this.reportForm.patchValue({
        toDate: searchValue.toDate,
        fromDate: searchValue.fromDate
      });
      const dateToSet = searchValue.setDate;
      if (dateToSet >= 0) {
        this.SetDate(dateToSet);
      }
    } else {
      this.SetDate(0);
    }
  }

  getTotalBookingCount() {
    const data = {
      agentId: 0,
      fromDate: this.reportForm.get('fromDate').value,
      toDate: this.reportForm.get('toDate').value
    };
    this.commonService.postData(environment.dashboardTotalBooking, data).subscribe(
      (res: any) => {
        this.totalBookingCount = res??0.00.toFixed(2);//this.GetSomething(res);
       // this.totalBookingCountB = this.GetSomething1(res);
      },
      (error) => {
        this.spinner.hide();
        console.log(error);
      }
    );
  }
  getTotalFailedBookingCount() {
    const data = {
      fromDate: this.reportForm.get('fromDate').value,
      toDate: this.reportForm.get('toDate').value
    };
    this.commonService.postData(environment.dashboardTotalFailedBooking, data).subscribe(
      (res: any) => {
        this.totalFailedBookingCount =res??0.00.toFixed(2);// this.GetSomething(res);
        //this.totalFailedBookingCountB = this.GetSomething1(res);
      },
      (error) => {
        this.spinner.hide();
        console.log(error);
      }
    );
  }
  getTotalTicketOrderCount() {
    const data = {
      fromDate: this.reportForm.get('fromDate').value,
      toDate: this.reportForm.get('toDate').value
    };
    this.commonService.postData(environment.dashboardTotalTicketOrder, data).subscribe(
      (res: any) => {
        this.totalTicketOrderCount =res??0.00.toFixed(2);// this.GetSomething(res);
        //this.totalTicketOrderCountB = this.GetSomething1(res);
      },
      (error) => {
        this.spinner.hide();
        console.log(error);
      }
    );
  }

  getTotalTicketCount() {
    const data = {
      agentId: 0,
      fromDate: this.reportForm.get('fromDate').value,
      toDate: this.reportForm.get('toDate').value
    };
    this.commonService.postData(environment.dashboardTotalTotalTicket, data).subscribe(
      (res: any) => {
        this.totalTicketCount = res??0.00.toFixed(2);//this.GetSomething(res);
        //this.totalTicketCountB = this.GetSomething1(res);
      },
      (error) => {
        this.spinner.hide();
        console.log(error);
      }
    );
  }

  getTotalTicketSalesAmount() {
    const data = {
      agentId: 0,
      fromDate: this.reportForm.get('fromDate').value,
      toDate: this.reportForm.get('toDate').value
    };
    this.commonService.postData(environment.dashboardTotalSalesAmount, data).subscribe(
      (res: any) => {
        this.totalTicketSalesAmount = res??0.00.toFixed(2);//this.GetSomething(res);
        //this.totalTicketSalesAmountB = this.GetSomething1(res);
      },
      (error) => {
        this.spinner.hide();
        console.log(error);
      }
    );
  }

  onclickSearchCount() {
    localStorage.setItem('searchValue', JSON.stringify(this.reportForm.value));
    this.router.navigate(['/reports/b2bSearch-counthistory']);
  }

  onclickCashBackDetails() {
    localStorage.setItem('searchValue', JSON.stringify(this.reportForm.value));
    this.router.navigate(['/apis/cashback-list']);
  }

  GetChartData() {
    const data = {
      agentId: 0,
      fromDate: this.reportForm.get('fromDate').value,
      toDate: this.reportForm.get('toDate').value
    };

    this.commonService.postData(environment.airlineWiseSales + `?pageNumber=${1}&pageSize=${5}`, this.reportForm.value).subscribe(
      (res: any) => {
        this.HeightTicketAirlines = res.airlineSalesSummery.data.filter(x => x.salesDuringPeriod > 0);
        const labels = [];
        const series = [];
        this.HeightTicketAirlines.forEach(element => {
          labels.push(element.platingCarrier);
          series.push(element.salesDuringPeriod / 1000);
        });
        this.chart1 = {
          type: 'Bar',
          data: { labels, series: [series] },
          options: {
            height: 303,
            seriesBarDistance: 5,
            axisX: {
              showGrid: true,
              labelInterpolationFnc(value) {
                return value.slice(0, 5);
              }
            }
          },
          events: {
            created: () => {
            }
          }
        };

        this.totalHeightTicketCount = this.HeightTicketAirlines.length;

      },
      (error) => {
        this.spinner.hide();
        console.log(error);
      }
    );

    this.commonService.postData(environment.salessumreportList + `?pageNumber=${1}&pageSize=${25}`, this.reportForm.value).subscribe(
      (res: any) => {
        this.HeightTicketAgents = res.data;
        this.HeightTicketAgents.sort((a, b) => b.totalTicket - a.totalTicket);
        this.HeightTicketAgents = this.HeightTicketAgents.slice(0, 5);
        const clabels = [];
        const cseries = [];
        this.HeightTicketAgents.forEach(element => {
          console.log(element);
          clabels.push(element.agentCode);
          cseries.push(element.totalTicket);
        });
        this.chart2 = {
          type: 'Bar',
          data: {
            labels: clabels,
            series: [
              cseries
            ]
          },
          options: {
            height: 303,
            seriesBarDistance: 5,
            axisX: {
              showGrid: true,
              labelInterpolationFnc(value) {
                return value.slice(0, 100);
              }
            }
          },
          events: {
            created: () => {
            }
          }
        };

      },
      (error) => {
        this.spinner.hide();
        console.log(error);
      }
    );

    this.commonService.postData(environment.routeWiseSalesReport + `?pageNumber=${1}&pageSize=${5}`, this.reportForm.value).subscribe(
      (res: any) => {
        this.HeightTicketSegments = res.data.data.slice(0, 5);
        const labels = [];
        const series = [];
        this.HeightTicketSegments.forEach(element => {
          labels.push(element.routeName);
          series.push(element.grossSalesDuringPeriod / 1000);
        });
        this.chart3 = {
          type: 'Bar',
          data: {
            labels,
            series: [
              series
            ]
          },
          options: {
            height: 303,
            seriesBarDistance: 5,
            axisX: {
              showGrid: true,
              labelInterpolationFnc(value) {
                return value.slice(0, 100);
              }
            }
          },
          events: {
            created: () => {
            }
          }
        };

      },
      (error) => {
        this.spinner.hide();
        console.log(error);
      }
    );

    this.commonService.postData(environment.zonewiseTicketCount + `?pageNumber=${1}&pageSize=${5}`, this.reportForm.value)
      .subscribe(
        (res: any) => {
          this.HighestSellingZones = res.zoneWiseTicketCount.data.filter(x => x.grossSalesDuringPeriod > 0);
          this.HighestSellingZones.sort((a, b) => b.grossSalesDuringPeriod - a.grossSalesDuringPeriod);
          this.HighestSellingZones = this.HighestSellingZones.slice(0, 5);
          const labels = [];
          const series = [];
          this.HighestSellingZones.forEach(element => {
            labels.push(element.zoneName);
            series.push(element.grossSalesDuringPeriod / 1000);
          });
          this.chart4 = {
            type: 'Bar',
            data: {
              labels,
              series: [
                series
              ]
            },
            options: {
              height: 303,
              seriesBarDistance: 5,
              axisX: {
                showGrid: true,
                labelInterpolationFnc(value) {
                  return value.slice(0, 100);
                }
              }
            },
            events: {
              created: () => {
              }
            }
          };

        },
        (error) => {
          this.spinner.hide();
          console.log(error);
        }
      );

    this.commonService.postData(environment.adminLedgerSummary + `?pageNumber=${1}&pageSize=${5}`,
      this.reportForm.value).subscribe(
        (res: any) => {
          this.HighestTopupAgents = res.ledgerSummary.data.filter(x => x.creditAmount > 0);
          const labels = [];
          const series = [];
          this.HighestTopupAgents.forEach(element => {
            labels.push(element.agentCode);
            series.push(element.creditAmount / 1000000);
          });
          this.chart5 = {
            type: 'Bar',
            data: {
              labels,
              series: [
                series
              ]
            },
            options: {
              height: 303,
              seriesBarDistance: 5,
              axisX: {
                showGrid: true,
                labelInterpolationFnc(value) {
                  return value.slice(0, 100);
                }
              },
            },
            events: {
              created: () => {
              }
            }
          };
        },
        (error) => {
          this.spinner.hide();
          console.log(error);
        }
      );

    this.commonService.postData(environment.supplierWiseSales + `?pageNumber=${1}&pageSize=${5}`, this.reportForm.value)
      .subscribe(
        (res: any) => {
          this.HighestTicketedSegmetsApiwise = res.supplierSalesSummery.data.filter(x => x.salesDuringPeriod > 0);
          const labels = [];
          const series = [];
          this.HighestTicketedSegmetsApiwise.forEach(element => {
            labels.push(element.apiShortCode);
            series.push(element.salesDuringPeriod / 1000);
          });
          this.chart6 = {
            type: 'Bar',
            data: {
              labels,
              series: [
                series
              ]
            },
            options: {
              height: 303,
              seriesBarDistance: 5,
              axisX: {
                showGrid: true,
                labelInterpolationFnc(value) {
                  return value.slice(0, 100);
                }
              }
            },
            events: {
              created: () => {
              }
            }
          };
        },
        (error) => {
          this.spinner.hide();
          console.log(error);
        }
      );
  }

  getTotalTopUp() {
    const data = {
      agentId: 0,
      fromDate: this.reportForm.get('fromDate').value,
      toDate: this.reportForm.get('toDate').value
    };
    this.commonService.postData(environment.dashboardTotalTopUpAmount, data).subscribe(
      (res: any) => {
        this.totalTopUP = res.data??0.00.toFixed(2);//this.GetSomething(res);
       // this.totalTopUPB = this.GetSomething1(res);
      },
      (error) => {
        this.spinner.hide();
        console.log(error);
      }
    );
  }

  getTotalCashBack() {
    const data = {
      agentId: 0,
      fromDate: this.reportForm.get('fromDate').value,
      toDate: this.reportForm.get('toDate').value
    };
    this.commonService.postData(environment.dashboardTotalCashBack, data).subscribe(
      (res: any) => {
        this.totalCashback = res??0.00.toFixed(2);//this.GetSomething(res);
        //this.totalCashbackB = this.GetSomething1(res);
      },
      (error) => {
        this.spinner.hide();
        console.log(error);
      }
    );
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

  openAirlines(content) {

    this.modalService.open(content, { ariaLabelledBy: 'modal-basic-title' }).result.then((result) => {
      this.closeResult = `Closed with: ${result}`;
    }, (reason) => {
      this.closeResult = `Dismissed ${this.getDismissReason(reason)}`;
    });
  }

  openAgents(content) {

    this.modalService.open(content, { ariaLabelledBy: 'modal-basic-title' }).result.then((result) => {
      this.closeResult = `Closed with: ${result}`;
    }, (reason) => {
      this.closeResult = `Dismissed ${this.getDismissReason(reason)}`;
    });
  }

  openSegments(content) {

    this.modalService.open(content, { ariaLabelledBy: 'modal-basic-title' }).result.then((result) => {
      this.closeResult = `Closed with: ${result}`;
    }, (reason) => {
      this.closeResult = `Dismissed ${this.getDismissReason(reason)}`;
    });
  }

  openZones(content) {

    this.modalService.open(content, { ariaLabelledBy: 'modal-basic-title' }).result.then((result) => {
      this.closeResult = `Closed with: ${result}`;
    }, (reason) => {
      this.closeResult = `Dismissed ${this.getDismissReason(reason)}`;
    });
  }

  openTopups(content) {

    this.modalService.open(content, { ariaLabelledBy: 'modal-basic-title' }).result.then((result) => {
      this.closeResult = `Closed with: ${result}`;
    }, (reason) => {
      this.closeResult = `Dismissed ${this.getDismissReason(reason)}`;
    });
  }

  openSuppliers(content) {

    this.modalService.open(content, { ariaLabelledBy: 'modal-basic-title' }).result.then((result) => {
      this.closeResult = `Closed with: ${result}`;
    }, (reason) => {
      this.closeResult = `Dismissed ${this.getDismissReason(reason)}`;
    });
  }

  chartDetails(chartType, code) {
    localStorage.setItem('searchValue', JSON.stringify(this.reportForm.value));
    this.router.navigate(['/dashboard/chart-details/' + chartType + '/' + code]);
    this.modalService.dismissAll();
  }

  dashboardDetails(data) {
    localStorage.setItem('searchValue', JSON.stringify(this.reportForm.value));
    this.router.navigate(['/dashboard/date-wise-booking-report']);
  }

  dashboardTicketDetails(data) {
    localStorage.setItem('searchValue', JSON.stringify(this.reportForm.value));
    this.router.navigate(['/dashboard/date-wise-ticketing-report']);
  }

  dashboardSalesDetails(data) {
    localStorage.setItem('searchValue', JSON.stringify(this.reportForm.value));
    this.router.navigate(['/reports/sales-summary']);
  }

  dashboardTopupDetails(data) {
    localStorage.setItem('searchValue', JSON.stringify(this.reportForm.value));
    this.router.navigate(['/apis/agentbalance-list/' + data]);
  }
  dashboardFailedBookingDetails(data) {
    localStorage.setItem('dashboardFailedBookingsearchValue', JSON.stringify(this.reportForm.value));
    this.router.navigate(['/fail-report/booking/list/Failed']);
  }
  dashboardTicketOrderDetails(data) {
    localStorage.setItem('dashboardTicketOrderSearchValue', JSON.stringify(this.reportForm.value));
    this.router.navigate(['/fail-report/ticket/list/Ordered']);
  }


  clearForm() {
    const currentDate = new Date();
    this.reportForm.patchValue({
      fromDate: this.datePipe.transform(currentDate, 'yyyy-MM-dd'),
      toDate: this.datePipe.transform(currentDate, 'yyyy-MM-dd'),
      pageNo: 1,
      pageSize: 5
    });
    this.search(0);
  }

  SetDate(day) {
    this.reportForm.patchValue({
      fromDate: this.datePipe.transform(new Date().setDate(new Date().getDate() - Number(day)), 'yyyy-MM-dd'),
      toDate: this.datePipe.transform(new Date(), 'yyyy-MM-dd'),
      setDate: day
    });
    this.search(1);
  }

  SetSearchInfoToLocal(ref) {
    localStorage.setItem('searchValue', JSON.stringify(this.reportForm.value));
    switch (ref) {
      case 1:
        this.router.navigate(['/dashboard/chart-seemore/airline']);
        break;
      case 2:
        this.router.navigate(['/dashboard/chart-seemore/agent']);
        break;
      case 3:
        this.router.navigate(['/dashboard/chart-seemore/segment']);
        break;
      case 4:
        this.router.navigate(['/dashboard/chart-seemore/zone']);
        break;
      case 5:
        this.router.navigate(['/dashboard/chart-seemore/topup']);
        break;
      case 6:
        this.router.navigate(['/dashboard/chart-seemore/supplier']);
        break;
    }
  }

  GetSomething(a) {
    const val = this.commonService.manageShortNumberTransform(a).replace(',', '');
    if (isNaN(val.substring(val.length - 1, val.length))) {
      return Number(val.substring(0, val.length - 1));
    } else {
      return Number(val);
    }
  }

  GetSomething1(a) {
    const val = this.commonService.manageShortNumberTransform(a).replace(',', '');
    if (isNaN(val.substring(val.length - 1, val.length))) {
      return val.substring(val.length - 1, val.length);
    } else {
      return '';
    }
  }

  AirlineSalesReport() {
    localStorage.setItem('searchValue', JSON.stringify(this.reportForm.value));
    this.router.navigate(['/reports/airline-sales']);
  }

  RouteWiseSalesReport() {
    localStorage.setItem('searchValue', JSON.stringify(this.reportForm.value));
    this.router.navigate(['/reports/routewise-sales-summary']);
  }

  HighestSellingAgentReport() {
    console.log('ho');
    localStorage.setItem('searchValue', JSON.stringify(this.reportForm.value));
    this.router.navigate(['/reports/sales-summary']);
  }

  ZoneWiseSalesReport() {
    localStorage.setItem('searchValue', JSON.stringify(this.reportForm.value));
    this.router.navigate(['/reports/zonewise-ticket/summery']);
  }

  SupplierWiseReport() {
    localStorage.setItem('searchValue', JSON.stringify(this.reportForm.value));
    this.router.navigate(['/reports/supplier-sales']);
  }

  AgentWiseSalesReport() {
    localStorage.setItem('searchValue', JSON.stringify(this.reportForm.value));
    this.router.navigate(['/reports/admin-ledger']);
  }
}
