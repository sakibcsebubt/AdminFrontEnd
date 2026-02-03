export class NotificationStaticNames {
  public static readonly TopupRequested = 1;
  public static readonly TopupApprooved = 2;
  public static readonly TopupRejected = 3;

  public static readonly BookingConfirmed = 4;
  public static readonly BookingFailed = 5;
  public static readonly BookingCancelled = 6;
  public static readonly BookingExpired = 7;
  public static readonly ManualBookingCreated = 8;
  public static readonly ManualBookingFailed = 9;

  public static readonly TicketConfirmed = 10;
  public static readonly TicketFailed = 11;
  public static readonly TicketCancelled = 12;
  public static readonly TicketVoid = 13;
  public static readonly ManualTicketCreated = 14;
  public static readonly ManualTicketFailed = 15;
  public static readonly TicketImported = 16;
  public static readonly TicketReIssued = 17;

  public static readonly SupportRaised = 18;
  public static readonly SupportReplied = 19;

  public static readonly ApiBalanceLow = 20;

  public static readonly CashBackAdded = 21;
  public static readonly CashBackNotAdded = 22;

  public static readonly Refund = 23;
  public static readonly Invoice = 24;
  public static readonly ReissueCharge = 25;
  public static readonly ReversePayment = 26;
  
  public static readonly SuspiciousActivity = 30;
  public static readonly ReconciliationMismatch = 34;
  public static readonly ReconciliationSupplierMismatch = 35;

  public static readonly NotificationCategoryAll = 'All';
  public static readonly NotificationCategorySupport = 'Support';
  public static readonly NotificationCategoryTransaction = 'Transaction';
  public static readonly NotificationCategoryBooking = 'Booking';
  public static readonly NotificationCategoryTicketing = 'Ticketing';
  public static readonly NotificationCategorySuspiciousActivity = 'SuspiciousActivity';
  public static readonly NotificationCategoryReconciliation = 'Reconciliation';

  // public static readonly
}
