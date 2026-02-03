import { Routes } from '@angular/router';

export const content: Routes = [
  {
    path: '',
    loadChildren: () => import('../../components/dashboard/dashboard.module').then(m => m.DashboardModule),
  },
  {
    path: 'dashboard',
    loadChildren: () => import('../../components/dashboard/dashboard.module').then(m => m.DashboardModule),
  },
  {
    path: 'menus',
    loadChildren: () => import('../../components/menus/menus.module').then(m => m.MenusModule),
  },
  {
    path: 'users',
    loadChildren: () => import('../../components/users/users.module').then(m => m.UsersModule),
  },
  {
    path: 'reports',
    loadChildren: () => import('../../components/reports/reports.module').then(m => m.ReportsModule),
  },
  {
    path: 'settings',
    loadChildren: () => import('../../components/setting/setting.module').then(m => m.SettingModule),
  },
  {
    path: 'apis',
    loadChildren: () => import('../../components/apimanagement/api-management.module').then(m => m.ApiManagementModule),
  },
  {
    path: 'package',
    loadChildren: () => import('../../components/packages/packages.module').then(m => m.PackagesModule),
  },
  {
    path: 'currencies',
    loadChildren: () => import('../../components/currencies/currencies.module').then(m => m.CurrenciesModule),
  },
  {
    path: 'accounts',
    loadChildren: () => import('../../components/accounts/accounts.module').then(m => m.AccountsModule),
  },
  {
    path: 'agent',
    loadChildren: () => import('../../components/agents/agents.module').then(m => m.AgentsModule),
  },
  {
    path: 'tickets',
    loadChildren: () => import('../../components/tickets/tickets.module').then(m => m.TicketsModule),
  },
  {
    path: 'push-notification',
    loadChildren: () => import('../../components/push-notification-list/push-notification.module').then(m => m.PushNotificationModule),
  },
  {
    path: 'activity-monitor',
    loadChildren: () => import('../../components/activity-monitoring/activity-monitoring.module').then(m => m.ActivityMonitoringModule),
  },
  {
    path: 'partial-payment',
    loadChildren: () => import('../../components/partial-payment/partial-payment.module').then(m => m.PartialPaymentModule),
  },
  {
    path: 'b2b-customization',
    loadChildren: () => import('../../components/b2b-customization/b2b-customization.module').then(m => m.B2BCustomizationModule),
  },
  {
    path: 'supplier',
    loadChildren: () => import('../../components/supplier/supplier.module').then(m => m.SupplierModule),
  },
  {
    path: 'fail-report',
    loadChildren: () => import('../../components/fail-report/fail-report.module').then(m => m.FailReportModule),
  },
  {
    path: 'invoice',
    loadChildren: () => import('../../components/invoice/invoice.module').then(m => m.InvoiceModule),
  },
  {
    path: 'agent/email-change',
    loadChildren: () => import('../../components/agent-email-change-helper/agent-email-change-helper.module').then(m => m.AgentEmailChangeHelperModule),
  },
  {
    path: 'suspicious-activity',
    loadChildren: () => import('../../components/suspicious-activity/suspicious-activity.module').then(m => m.SuspiciousActivityModule)
  },
  {
    path: 'flight-wise-markup-discount',
    loadChildren: () => import('../../components/flight-wise-markup-discount/flight-wise-markup-discount.module').then(m => m.FlightWiseMarkupDiscountModule)
  },
  {
    path:'global-setting',
    loadChildren:()=>import('../../components/setting/global-setting/global-setting.module').then(m=>m.GlobalSettingModule)
  },
  {
    path:'group-fare',
    loadChildren:()=>import('../../components/group-fare/group-fare.module').then(m=>m.GroupFareModule)
  },
  {
    path: 'global-setting',
    loadChildren: () => import('../../components/setting/global-setting/global-setting.module').then(m => m.GlobalSettingModule)
  },
  {
    path: 'country',
    loadChildren: () => import('../../components/country/country.module').then(m => m.CountryModule)
  },
  {
    path: 'b2b-file-upload-history',
    loadChildren: () => import('../../components/b2b-file-upload-history/b2b-file-upload-history.module').then(m => m.B2BFileUploadHistoryModule)
  },
  {
    path: 'airline-cabin-class-rbd',
    loadChildren: () => import('../../components/airline-cabin-class-rbd/airline-cabin-class-rbd.module').then(m => m.AirlineCabinClassRbdModule)
  },
  {
    path: 'activity',
    loadChildren: () => import('../../components/activity/activity.module').then(m => m.ActivityModule)
  },
  {
    path: 'email-supressed-destination',
    loadChildren: () => import('../../components/email-supressed-destination/email-supressed-destination.module').then(m => m.EmailSupressedDestinationModule)
  },
  {
    path: 'reconciliation',
    loadChildren: () => import('../../components/reconciliation/reconciliation.module').then(m => m.ReconciliationModule)
  },
  {
    path: 'notes',
    loadChildren: () => import('../../components/notes/note-list/note-list.module').then(m => m.NoteListModule)
  },
  {
    path: 'flight-exchange',
    loadChildren: () => import('../../components/flight-exchange/flight-exchange.module').then(m => m.FlightExchangeModule)
  },
  {
    path: 'flight-exchange-auto-manual-config',
    loadChildren: () => import('../../components/flight-exchange/flight-exchange-auto-manual-config/flight-exchange-auto-manual-config.module').then(m => m.FlightExchangeAutoManulConfigModule)
  },
  {
    path: 'flight-exchange-refund',
    loadChildren: () => import('../../components/flight-exchange-refund-report/flight-exchange-refund-report.module').then(m => m.FlightExchangeRefundReportModule)
  },
  {
    path: 'send-mails',
    loadChildren: () => import('../../components/send-mails/send-mails.module').then(m => m.SendMailsModule)
  }, 
  {
    path: 'flight-exchange-reissue',
    loadChildren: () => import('../../components/flight-exchange/reissue/flight-exchange-reissue.module').then(m => m.FlightExchangeReissueModule)
  },
  {
    path: 'upcoming-cancellation',
    loadChildren: () => import('../../components/reports/upcoming-cancellation-booking/upcoming-cancellation-booking.module').then(m => m.UpcomingCancellationBookingModule)
  },
  {
    path: 'flight-exchange-void',
    loadChildren: () => import('../../components/flight-exchange/void/flight-exchange-void.module').then(m => m.FlightExchangeModule)
  },
  {
    path: 'flight-exchange-void-report',
    loadChildren: () => import('../../components/Flight-exchange-void-report/flight-exchange-void-report.module').then(m => m.FlightExchangeVoidReportModule)
  },
  {
    path: 'user-search',
    loadChildren: () => import('../../components/find-user/find-user.module').then(m => m.FindUserModule)
  },
  {
    path: 'flight-exchange-void-log',
    loadChildren: () => import('../../components/void-auto-manual-log/void-auto-manual-log.module').then(m => m.VoidAutoManualLogModule)
  },
  {
    path: 'auto-manual-log',
    loadChildren: () => import('../../components/refund-auto-manual-log/auto-manual-log.module').then(m => m.AutoManualLogModule)
  }
];
