import { Component, OnDestroy, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { Subscription } from 'rxjs';
import { CommonService } from 'src/app/shared/service/common.service';
import { NotificationService } from 'src/app/shared/service/notification.service';
import { environment } from 'src/environments/environment';

@Component({
  selector: 'app-invoice',
  templateUrl: 'invoice.component.html',
  styleUrls: ['invoice.component.scss']
})
export class InvoiceViewComponent implements OnInit, OnDestroy {
  paramsSubscription: Subscription;

  tnxNo = '';
  tnxNoNew = '';
  invoiceData: any;
  users: any;

  constructor(
    private commonService: CommonService,
    private route: ActivatedRoute,
    private notificationService: NotificationService,
    private router: Router
  ) {
  }

  ngOnInit(): void {
    this.paramsSubscription = this.route.params.subscribe(() => {
      this.tnxNo = this.route.snapshot.params.tnxNo;
    });
    this.getInvoice();
  }

  getInvoice() {
    this.invoiceData = null;
    this.users = null;
    if (this.tnxNo !== null && this.tnxNo !== undefined && this.tnxNo !== '') {
      this.commonService.getData(environment.getInvoiceHistory + '?tnxNo=' + this.tnxNo)
        .subscribe((res: any) => {
          if (res.isSuccess === true) {
            this.invoiceData = res.data?.history;
            this.users = res.data?.users;
            this.invoiceData.forEach((element: any) => {
              var target = this.users.find((x: any) => x.id === element.createdBy);
              element.createdByName = target?.name ?? 'Not Found';
              element.createdByEmail = target?.email ?? 'Not Found';
              element.createdByRole = target?.role ?? 'Not Found';
            });
          } else {
            this.invoiceData = null;
            this.users = null;
            this.notificationService.showError(res.message, 'Fail');
          }
        }, () => {
          this.invoiceData = null;
          this.users = null;
          this.notificationService.showError('Something Went Wrong', 'Error');
        });
    }
  }

  searchInvoice() {
    if (this.tnxNoNew.trim() !== '' && this.tnxNoNew !== null && this.tnxNoNew !== undefined)
      this.router.navigate(['/invoice/view-invoice', this.tnxNoNew.trim()]);
    this.getInvoice();
  }


  print() {
    document.body.innerHTML = document.getElementById('ui-view-popup').innerHTML;
    window.print();
    location.reload();
  }

  ngOnDestroy() {
    this.paramsSubscription.unsubscribe();
  }
}
