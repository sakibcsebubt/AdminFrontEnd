import { Component, Input, OnInit } from '@angular/core';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
import { pluginService } from 'chart.js';

@Component({
  selector: 'app-report-summary-icon-details',
  templateUrl: './report-summary-icon-details.component.html',
  styleUrls: ['./report-summary-icon-details.component.scss']
})
export class ReportSummaryIconDetailsComponent implements OnInit {

  @Input() detailsData: any;
  public description: string = '';
  public rulesList: string[] = [];

  constructor(
    private activeModal: NgbActiveModal
  ) { }

  ngOnInit(): void {
    this.createDescription(this.detailsData);
  }

  createDescription(detailsData) {
    console.log("detailsData = ", detailsData)

    if (detailsData.columnTitle === 'Supplier Base Price') {
      if (detailsData.supplierCode === "AirArabia") {
        this.description = 'Base Fare'
        this.rulesList = ['Formula: ', 'Base= (Total Purchase Amount of Air Arabia) - (Sales Report Tax Amount)'];
      }
    }
    else if (detailsData.columnTitle === 'Supplier Taxes') {
      this.description = 'Supplier Taxes'
      this.rulesList = ['Formula: '];
    }
    else if (detailsData.columnTitle === 'AIT') {
      if (detailsData.supplierCode == 'NovoAir') {
        this.description = 'AIT'
        this.rulesList = ['Formula: ', 'VQ W/H Tax will be counted as AIT', 'AIT = ((Base + Tax) - Commission)*.30%', 'Total Tax=Surcharge + Tax + Fees'];
      }
    }
    else if (detailsData.columnTitle === 'Gross Fare') {
      this.description = 'The Gross Fare is the original price of the Ticket, before any commissions / discounts.';
      this.rulesList = ['Formula: ', 'Gross Fare = Base Fare + Taxes'];
    }
    else if (detailsData.columnTitle === 'Supplier Commission (%)') {
      this.description = 'Supplier Commission (%)'
      this.rulesList = ['Formula: '];
    }
    else if (detailsData.columnTitle === 'Supplier Commission') {
      this.description = 'Suppliers will provide commission rates to OTAs. The applicable commission will be calculated based on the ticket issue date.'
      this.rulesList = ['Formula: ', 'Commission = (Commission (%) / 100) * Base Fare'];
    }
    else if (detailsData === 'Supplier Penalty') {
      this.description = 'Supplier Take Penalty Amount For Re-Issue or Refund From OTA'
      this.rulesList = ['Formula: '];
    }
    else if (detailsData.columnTitle === 'Supplier Total Selling') {
      this.description = 'The Total Selling Price is generally considered the final price of the ticket that a OTA would pay to the supplier during ticket issue Or re-issue.'
      if (detailsData.supplierCode === 'USBangla' || detailsData.supplierCode === 'AirAstra' || detailsData.supplierCode === 'NovoAir' || detailsData.supplierCode === 'Sabre' || detailsData.supplierCode === 'Amadeus' || detailsData.supplierCode === 'UApiGalileo' || detailsData.supplierCode === 'Verteil' || detailsData.supplierCode === 'Jazeera' || detailsData.supplierCode === 'EKNDC') {
        this.rulesList = ['Formula: ', 'Total Selling Price =  (Base Fare + Taxes + AIT) - Commission', 'Total Re-Issued Price = (Base Fare + Taxes + AIT) - Commission + Penalty'];
      }
      else if (detailsData.supplierCode === "") {
        this.rulesList = ['Formula: ', 'Total Selling Price =  (Base Fare + Taxes + AIT) - Commission', 'Total Re-Issued Price = (Base Fare + Taxes + AIT) - Commission + Penalty'];
      }
    }
    else if (detailsData.columnTitle === 'Supplier Total Refund') {
      this.description = 'The Supplier total refund amount refers to the amount of money a OTA would receive back if they cancel their ticket or request a refund for any reason, subject to the airline’s refund policy.'
      this.rulesList = ['Formula: ', 'Supplier Total Refund = (Refundable Base + Refundable Tax - Discount - ReIssue Penalty)'];
    }
    else if (detailsData.columnTitle === 'Portal Discount (%)') {
      this.description = 'The discount rate (%) refers to the percentage reduction applied specifically to the base fare of the ticket.';
      this.rulesList = [];
    }
    else if (detailsData.columnTitle === 'Portal Discount') {
      this.description = 'The portal provides discounted rates to agencies. The applicable discount will be calculated based on the booking date..'
      this.rulesList = ['Formula: ', 'Discount = (Portal Discount (%) / 100 ) * Base Fare'];
    }
    else if (detailsData.columnTitle === 'MarkUp (%)') {
      this.description = 'MarkUp (%)'
      this.rulesList = ['Formula: '];
    }
    else if (detailsData.columnTitle === 'MarkUp') {
      this.description = 'The markup on an airline ticket refers to the additional amount added to the base fare (or Gross fare) by travel agents, airlines, or third-party suppliers, in order to cover operational costs and generate a profit.The markup policy for airline tickets can vary depending on the supplier'
      {
        if (detailsData.supplierCode === 'IndiGo' || detailsData.supplierCode === 'FitsAir' || detailsData.supplierCode === 'IX') {
          this.rulesList = ['Formula: ', 'MarkUp = (Markup (%) / 100 ) * Gross Fare'];
        }
        else {
          this.rulesList = ['Formula: ', 'MarkUp = (Markup (%) / 100 ) * Base Fare'];
        }
      }
    }
    else if (detailsData.columnTitle === 'Total Selling') {
      this.description = 'The Portal Total Selling Price of an airline ticket refers to the final price at which a ticket is sold to a Agencies/Customers through an online booking portal, travel agency, or a platform (e.g., airline website, third-party travel website, or OTA).'
      this.rulesList = ['Formula: ', 'Issue = Base + Tax- {Base * (Discount (%) / 100 )},', 'Re-Issue = Base + Tax - {Base * (Discount (%) / 100 )} + Penalty'];
    }
    else if (detailsData.columnTitle === 'Total Refund') {
      this.description = 'The Portal Total Refund Amount refers to the amount of money a Agencies/Customers would receive back if they cancel their Ticket or request a refund for any reason, subject to the airline’s refund policy.'
      this.rulesList = ['Formula: ', 'Total Refund = Base + Tax- { Base * (Discount (%) / 100)} - Penalty'];
    }
    else if (detailsData.columnTitle === 'Configurable Discount') {
      this.description = '"A "configurable discount" refers to a discount that is set up admin portal, based on predefined rules, whether they are default[Default Markup Discount] or dynamic[Dynamic Markup Discount].';
      this.rulesList = [];
    }
    else if (detailsData.columnTitle === 'Configurable Markup') {
      this.description = '"A "configurable markup" refers to markup that is set up admin portal, based on predefined rules, whether they are default[Default Markup Discount] or dynamic[Dynamic Markup Discount].';
      this.rulesList = [];
    }
    else if (detailsData.columnTitle === 'Agency Invoiceable Amount') {
      this.description = 'Invoiceable Amount to Agency for Issue and Re-Issue. The system should calculate the actual invoiceable amount based on the base fare, taxes, discount, markup, and other applicable fees.The B2B(Agent) Discount, Commission and Markup rate is applied based on the booking date.';
      if (detailsData.supplierCode === 'USBangla' || detailsData.supplierCode === 'AirAstra' || detailsData.supplierCode === 'NovoAir' || detailsData.supplierCode === 'Sabre' || detailsData.supplierCode === 'Amadeus' || detailsData.supplierCode === 'UApiGalileo' || detailsData.supplierCode === 'Verteil' || detailsData.supplierCode === 'Jazeera' || detailsData.supplierCode === 'EKNDC')
        this.rulesList = ['Formula: ', 'Issue = Base + Tax- {Base * (Discount (%) / 100)},', 'Re-Issue = Base + Tax - {Base * (Discount (%) / 100 )} + Penalty'];
      else if (detailsData.supplierCode === 'AirArabia')
        this.rulesList = ['Formula: ', 'Invoiceable Amount = Base + Tax + {Base * (Markup (%) / 100}'];
      else if (detailsData.supplierCode === 'IndiGo' || detailsData.supplierCode === 'FitsAir' || detailsData.supplierCode === 'IX')
        this.rulesList = ['Formula: ', 'Invoiceable Amount = Gross + {Gross * (Markup (%) / 100'];
      else
        this.rulesList = ['Formula: ', 'Issue = Base + Tax - {Base * (Discount (%) / 100)},', 'Re-Issue = Base + Tax - {Base * (Discount (%) / 100 )} + Penalty'];
    }
    else if (detailsData.columnTitle === 'Refundable Amount') {
      this.description = 'Refundable Amount to Agency.';
      if (detailsData.supplierCode === 'USBangla' || detailsData.supplierCode === 'AirAstra' || detailsData.supplierCode === 'NovoAir' || detailsData.supplierCode === 'Sabre' || detailsData.supplierCode === 'Amadeus' || detailsData.supplierCode === 'UApiGalileo' || detailsData.supplierCode === 'Verteil' || detailsData.supplierCode === 'Jazeera' || detailsData.supplierCode === 'EKNDC')
        this.rulesList = ['Formula: ', 'Refundable Amount =  Refunable Base + Refundable Tax + AIT  - Discount  - Penalty Charge'];
      else if (detailsData.supplierCode === 'AirArabia')
        this.rulesList = ['Formula: ', 'Refundable Amount = Base + Tax + {Base * (Markup (%) / 100)}'];
      else if (detailsData.supplierCode === 'IndiGo' || detailsData.supplierCode === 'FitsAir' || detailsData.supplierCode === 'IX')
        this.rulesList = ['Formula: ', 'Refundable Amount = Gross + { Gross * (Markup (%) / 100)}'];
      else
        this.rulesList = ['Formula: ', 'Refundable Amount =  Refunable Base + Refundable Tax + AIT - Discount - Penalty Charge'];
    }
    else if (detailsData.columnTitle === 'Gross Fare Difference') {
      this.description = 'Gross Fare Difference is the difference between portal total selling price and supplier ticket gross fare.'
      this.rulesList = ['Formula: ', 'Gross Fare Difference = (Portal Total Selling Price) - (Gross Fare)'];
    }
    else if (detailsData.columnTitle === 'Net Fare Difference') {
      this.description = 'Net Fare Difference is the difference between portal total selling price and supplier total ticket net price.'
      this.rulesList = ['Formula: ', 'Net Fare Difference = (Portal Total Selling Price) - (Supplier Total Selling Price)'];
    }
    else if (detailsData.columnTitle === 'Agency Payable Difference') {
      this.description = 'Agency Payable Difference is the difference between portal total selling price and agency invoiceable amount.'
      this.rulesList = ['Formula: ', 'Agency Payable Difference = (Portal Total Selling Price) - (Agency Invoiceable Amount)'];
    }
    else if (detailsData.columnTitle === 'Agency Refundable Difference') {
      this.description = 'Agency Refundable Difference is the difference between portal total refund amount and agency refundable amount.'
      this.rulesList = ['Formula: ', 'Agency Refundable Difference = (Portal Refund Amount) - (Agency Refundable Amount)'];
    }
    else if (detailsData.columnTitle === 'Profit/Loss') {
      this.description = 'Profit/Loss is the difference between portal total selling price and supplier total selling price, and  as well as the difference between portal total refund amount and supplier total refund amount.'
      this.rulesList = ['Formula: ', 'Profit/Loss(Selling Price) = (Portal Total Selling Price) - (Supplier Total Selling Price)', 'Profit/Loss (Refund Amount) = (Portal Total Refund Amount) - (Supplier Total Refund Amount)'];
    }
    else if (detailsData.columnTitle === 'Ledger Deducted Amount') {
      this.description = 'Ledger Deducted Amount is the amount that is deducted from the ledger corresponds to ticket amount.'
      this.rulesList = [];
    }
    else if (detailsData.columnTitle === 'Ledger Deductible Amount') {
      this.description = 'Deductible Amount equals the sum of the Deducted Amount and Partial Payment Due Amount.'
      this.rulesList = ['Formula: ', 'Deductible Amount = Deducted Amount + Partial Payment Due Amount'];
    }
    else if (detailsData.columnTitle === 'Ledger With Sales') {
      this.description = 'Findings Ledger With Sales is the Difference of Sales Amount and Deductible Amount.'
      this.rulesList = ['Formula: ', 'Findings Ledger With Sales = Sales Amount - Deductible Amount'];
    }
    else {
      this.description = '';
      this.rulesList = [];
    }
  }

  public decline() {
    this.activeModal.close(false);
  }
}
