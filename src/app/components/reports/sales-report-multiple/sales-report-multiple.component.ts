import { HttpClient } from "@angular/common/http";
import { Component, OnInit } from "@angular/core";
import { ActivatedRoute, Router } from "@angular/router";

@Component({
    selector: 'app-sales-report-multiple',
    templateUrl: './sales-report-multiple.component.html',
    styleUrls: ['./sales-report-multiple.component.scss']
})

export class SalesReportMultipleComponent implements OnInit {
    selectedComponent: string = 'BOTH';

    constructor(private route: ActivatedRoute, private router: Router, private http: HttpClient) { }

    ngOnInit(): void {
        this.selectedComponent = 'BOTH';
        this.navigateToSalesReport(this.selectedComponent);
    }

    navigateToSalesReport(parameter: string) {
        
        if(parameter === "BOTH")
            {this.router.navigate(['/reports/sales-report-multiple', 'B2B']);}
        else
           { this.router.navigate(['/reports/sales-report-multiple', parameter]);}
        
        
    }
}