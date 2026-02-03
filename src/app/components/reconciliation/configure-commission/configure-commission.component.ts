import { DatePipe } from "@angular/common";
import { Component, OnInit } from "@angular/core";
import { FormBuilder, FormGroup } from "@angular/forms";
import { NgbModal } from "@ng-bootstrap/ng-bootstrap";
import { CommonService } from "src/app/shared/service/common.service";
import { NotificationService } from "src/app/shared/service/notification.service";
import { environment } from "src/environments/environment";
import { ConfigureCommissionModalComponent } from "./configure-commission-modal/configure-commission-modal.component";

@Component({
    selector: 'app-configure-commission',
    templateUrl: 'configure-commission.component.html',
    styleUrls: ['configure-commission.component.scss'],
})

export class ConfigureCommissionDiscountMarkupComponent implements OnInit {
    public searchForm: FormGroup;
    isCollapsed: boolean = false;
    supplierList: any[] = [];
    public supplierId: number = null;
    public supplierName: string = '';
    public supplierCode: string = '';

    pageNo: number = 1;
    pageSize: number = 30;
    totalRecords: number;
    commissionList: any[] = [];

    exportTypeList = [];

    pageSizeList = [
        { id: 10, name: 10 },
        { id: 30, name: 30 },
        { id: 50, name: 50 },
        { id: 100, name: 100 }
    ];

    constructor(
        public commonService: CommonService,
        private datePipe: DatePipe,
        private notifyService: NotificationService,
        private formBuilder: FormBuilder,
        private modalService: NgbModal
    ) { }

    ngOnInit(): void {
        this.getSupplierList();
        this.createForm();
        this.setDate(1);
        this.submit();
        this.exportTypeList = this.commonService.GetExportType();
    }

    createForm() {
        this.searchForm = this.formBuilder.group({
            supplierId: [null],
            issueDateFrom: [null],
            issueDateTo: [null],
            pageSize: [30],
            pageNo: [1],
            reconciliationType: [0]
        });
    }

    submitFormCollapse() {
        this.isCollapsed = !this.isCollapsed;
    }

    clear() {
        this.searchForm.reset();
        this.searchForm.controls.pageNo.setValue(1);
        this.searchForm.controls.pageSize.setValue(30);
        this.setDate(1);
    }

    submit() {

    }

    getSupplierList() {
        this.commonService.getData(environment.apiDrpodownList).subscribe(
            (response: any) => {
                this.supplierList = response;
            },
            () => {
                this.notifyService.showError('Something Went Wrong', 'Error');
            }
        );
    }

    onSupplierChange() {
        let supplier = this.supplierList.find((s) => s.id === this.supplierId);
        if (supplier) {
            this.supplierName = supplier.name?.trim();
            this.supplierCode = supplier.code?.trim();
        }
    }

    setDate(day) {
        this.searchForm.patchValue({
            issueDateFrom: this.datePipe.transform(new Date().setDate(new Date().getDate() - Number(day)), 'yyyy-MM-dd'),
            issueDateTo: this.datePipe.transform(new Date().setDate(new Date().getDate()), 'yyyy-MM-dd')
        });
    }

    add() { 
        const modalRef = this.modalService.open(ConfigureCommissionModalComponent, {
            size: 'xl',
            backdrop: 'static',
            scrollable: true
          });
      
          modalRef.result.then(() => {});
    }

    pageChangeEvent(pageNo: number) {
        this.pageNo = pageNo;
    }

    exportSearch(event) {
        if (event === undefined) {
          return false;
        }
      }
}