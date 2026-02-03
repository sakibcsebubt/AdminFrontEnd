import {Injectable, HostListener, Inject} from '@angular/core';
import {BehaviorSubject, Observable, Subscriber} from 'rxjs';
import {WINDOW} from './windows.service';

// Menu
export interface Menu {
  path?: string;
  title?: string;
  icon?: string;
  type?: string;
  badgeType?: string;
  badgeValue?: string;
  active?: boolean;
  bookmark?: boolean;
  children?: Menu[];
  menuId: number;
  parentId: number;
}

@Injectable({
  providedIn: 'root'
})

export class NavService {

  public screenWidth: any;
  public collapseSidebar = false;

  constructor(@Inject(WINDOW) private window) {
    this.onResize();
    if (this.screenWidth < 991) {
      this.collapseSidebar = true;
    }
  }

  // Windows width
  @HostListener('window:resize', ['$event'])
  onResize(event?) {
    this.screenWidth = window.innerWidth;
  }

  // MENUITEMS: Menu[] = [
  // 	{
  // 		path: '/dashboard/default', title: 'Dashboard', icon: 'home', type: 'link', badgeType: 'primary', active: false
  // 	},
  // 	{
  // 		title: 'Employee Management', icon: 'align-left', type: 'sub', active: false, children: [
  // 			{ path: '/users/role-list', title: 'Emp Role', type: 'link' },
  // 			{ path: '/users/user-list/1', title: 'Employee', type: 'link' },
  // 			{ path: '/apis/adminpin-list', title: 'Admin Pin', type: 'link' },
  // 			{ path: 'javascript:void(0)', title: 'Agent Access', type: 'link' },
  // 		]
  // 	},
  // 	{
  // 		title: 'Supplier Management', icon: 'align-left', type: 'sub', active: false, children: [
  // 			{ path: '/apis/apitype-list', title: 'Supplier Type', type: 'link' },
  // 			{ path: '/apis/apiinfo-list', title: 'Supplier Info', type: 'link' },
  // 			{ path: '/apis/userapi-list', title: 'Supplier Associate', type: 'link' },
  // 			{ path: '/apis/apicomissionmatrix-list', title: 'GDS Comission Matrix', type: 'link' },
  // 			{ path: '/apis/apicredential-list', title: 'Supplier Credential', type: 'link' },
  // 		]
  // 	},
  // 	{
  // 		title: 'B2B Management', icon: 'align-left', type: 'sub', active: false, children: [
  // 			{ path: '/apis/category-list', title: 'Category', type: 'link' },
  // 			{ path: '/apis/zone-list', title: 'Zone', type: 'link' },
  // 			{ path: '/apis/accountmanager-list', title: 'Account Manager', type: 'link' },
  // 			{ path: '/apis/agentinfo-list/Requested', title: 'Requested Agent', type: 'link' },
  // 			{ path: '/apis/agentinfo-list/Approved', title: 'Approved Agent', type: 'link' },
  // 			{ path: '/apis/agentinfo-list/Rejected', title: 'Rejected Agent', type: 'link' },

  // 		]
  // 	},
  // 	{
  // 		title: 'Accounts Management', icon: 'align-left', type: 'sub', active: false, children: [
  // 			{
  // 				title: 'Topup', icon: 'align-left', type: 'sub', children: [
  // 					{ path: '/apis/agentbalance-list/0', title: 'View Request', type: 'link' },
  // 					{ path: '/apis/agentbalance-list/1', title: 'Approved List', type: 'link' },
  // 					{ path: '/apis/agentbalance-list/3', title: 'Rejected List', type: 'link' },
  // 					{ path: '/apis/agentbalance-list/6', title: 'All List', type: 'link' },
  // 				]
  // 			},

  // 			{
  // 				title: 'Receipt', icon: 'align-left', type: 'sub',children: [
  // 					{ path: '/apis/agentbalance-deposit', title: 'Make  Receipt', type: 'link' },
  // 					{ path: '/apis/agentbalance-list/2', title: 'View Receipt', type: 'link' },
  // 				]
  // 			},
  // 			{
  // 				title: 'Invoice', icon: 'align-left', type: 'sub',  children: [
  // 					{ path: '/accounts/invoice-entry', title: 'Make  Invoice', type: 'link' },
  // 					{ path: '/accounts/invoice-list/1', title: 'View Invoice', type: 'link' },
  // 				]
  // 			}
  // 		]
  // 	},
  // 	{
  // 		title: 'B2C Management', icon: 'align-left', type: 'sub', active: false, children: [
  // 			{ path: '/users/user-list/3', title: 'Users', type: 'link' },
  // 		]
  // 	},
  // 	{
  // 		title: 'Currency Management', icon: 'align-left', type: 'sub', active: false, children: [
  // 			{ path: '/currencies/currency-list', title: 'Currency', type: 'link' },
  // 			{ path: '/apis/currencyconversion-list', title: 'Currency Conversion', type: 'link' },
  // 		]
  // 	},
  // 	{
  // 		title: 'Markup Discount Setting', icon: 'align-left', type: 'sub', active: false, children: [
  // 			{ path: '/apis/defaultmarkup-list', title: 'Default Markup Discount', type: 'link' },
  // 			{ path: '/apis/dynamicmarkup-list', title: 'Dynamic Markup Discount', type: 'link' },
  // 		]
  // 	},

  // 	{
  // 		title: 'Refund Management', icon: 'align-left', type: 'sub', active: false, children: [
  // 			{ path: '/reports/refundrequested', title: 'Refund Requested', type: 'link' },
  // 			{ path: '/reports/refundinprocess', title: 'Refund In Process', type: 'link' },
  // 			{ path: '/reports/refundadjusted', title: 'Refund Adjusted', type: 'link' },
  // 			{ path: '/reports/refund-charge', title: 'Refund Charges', type: 'link' },
  // 		]
  // 	},
  // 	{
  // 		title: 'Booking Management', icon: 'align-left', type: 'sub', active: false, children: [
  // 			{ path: '/reports/airbooking/All', title: 'Booking', type: 'link' },
  // 			{ path: '/reports/airbooking/Failed', title: 'Failed Booking', type: 'link' },
  // 			{ path: '/reports/airbooking/Cancel', title: 'Cancel Booking', type: 'link' },
  // 			{ path: '/apis/manualbooking-list', title: 'Manual booking', type: 'link' },
  // 		]
  // 	},
  // 	{
  // 		title: 'Ticket Management B2B', icon: 'align-left', type: 'sub', active: false, children: [

  // 			{ path: '/reports/airticketing/All', title: 'Ticketing', type: 'link' },
  // 			{ path: '/reports/airticketing/Failed', title: 'Failed Ticket', type: 'link' },
  // 			{ path: '/reports/airticketing/Cancel', title: 'Canceled Ticket', type: 'link' },
  // 			{ path: '/reports/ticketordered', title: 'Ticket Ordered', type: 'link' },
  // 			{ path: '/reports/airticketing/Manual', title: 'Manual Ticket', type:'link' }

  // 		]
  // 	},
  // 	{
  // 		title: 'Ticket Management B2C', icon: 'align-left', type: 'sub', active: false, children: [

  // 			{ path: '/reports/airticketing-b2c/All', title: 'Ticketing B2C', type: 'link' },
  // 			{ path: '/reports/airticketing-b2c/Failed', title: 'Failed Ticket', type: 'link' },
  // 			{ path: '/reports/airticketing-b2c/Cancel', title: 'Canceled Ticket', type: 'link' },

  // 		]
  // 	},

  // 	{
  // 		title: 'Supports', icon: 'align-left', type: 'sub', active: false, children: [
  // 			{ path: '/apis/support-list', title: 'Support', type: 'link' },
  // 		]
  // 	},
  // 	{
  // 		title: 'Notifications', icon: 'align-left', type: 'sub', active: false, children: [
  // 			{ path: '/apis/emailtemplate-list', title: 'Email Template', type: 'link' },
  // 			{ path: '/apis/notice-list', title: 'Notice', type: 'link' },
  // 		]
  // 	},


  // 	{
  // 		title: 'Settings', icon: 'align-left', type: 'sub', active: false, children: [
  // 			{ path: '/apis/airline-list', title: 'Airline', type: 'link' },
  // 			{ path: '/apis/airlineblock-list', title: 'Airline Block', type: 'link' },
  // 			{ path: '/apis/airlineallow-list', title: 'Airline Allow', type: 'link' },
  // 			{ path: '/apis/airport-list', title: 'Airport', type: 'link' },
  // 			{ path: '/apis/airportblock-list', title: 'Airport Block', type: 'link' },
  // 			{ path: '/apis/paymentgateway-list', title: 'Payment Gateway Management', type: 'link' },
  // 		]
  // 	},
  // 	{
  // 		title: 'Portal Management', icon: 'align-left', type: 'sub', active: false, children: [

  // 			{ path: '/apis/airlog-list', title: 'Air Log Search', type: 'link' },
  // 			{ path: '/apis/marquee-list', title: 'Marquee', type: 'link' },
  // 		]
  // 	},
  // 	{
  // 		title: 'Bank Management', icon: 'align-left', type: 'sub', active: false, children: [
  // 			{ path: '/apis/bankaccount-list', title: 'Bank Account', type: 'link' },
  // 			{ path: '/reports/accountladger', title: 'Account Ladger', type: 'link' },
  // 		]
  // 	},
  // 	{
  // 		title: 'Reports', icon: 'align-left', type: 'sub', active: false, children: [
  // 			{ path: '/reports/salesreport/All', title: 'Sales Report', type: 'link' },
  // 			{ path: '/reports/sales-report/B2B', title: 'Sales Report B2B', type: 'link' },
  // 		    { path: '/reports/sales-report/B2C', title: 'Sales Report B2C', type: 'link' },
  // 			{ path: '/reports/salesreportall', title: 'Sales Report All', type: 'link' }
  // 		]
  // 	},
  // 	{
  // 		title: 'Query Management', icon: 'align-left', type: 'sub', active: false, children: [
  // 			{ path: '/package/package-query', title: 'Package list', type: 'link' },
  // 			{ path: '/package/send-query', title: 'Send Query list', type: 'link' },

  // 		]
  // 	},
  // ]

  //items = new BehaviorSubject<Menu[]>(this.MENUITEMS);


}
