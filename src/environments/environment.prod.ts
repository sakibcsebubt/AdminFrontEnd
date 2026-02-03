// LIVE
const baseURL = 'https://api.triplover.com/';//Server Triplover Live
// const baseURL = 'https://api.triplover.ae/';//Server Dubai Live
// const baseURL = 'https://api.firsttrip.com/';//Server Firsttrip Live
// const baseURL = 'https://api.travelchamp.com/';//Server Travelchamp Live
// const baseURL = 'https://api.takeoffbd.com/';//Server Take Off Live
// const baseURL = 'https://api-prod.taketrip.com/';//Server TakeTrip Live

// PRELIVE
// const baseURL = 'http://localhost:7236/';
//const baseURL = 'http://localhost:7236/';
// const baseURL = 'http://18.138.98.64:213/';//Firsttrip Prelive
// const baseURL = 'http://18.138.98.64:90/';//Firsttrip Prelive

// const baseURL='http://18.138.98.64:100/';//Triplover Prelive
// const baseURL='http://18.138.98.64:92/';//Triplover DUbai Prelivem
// const baseURL='http://13.229.80.34:81/';//Taketrip Prelive
// const baseURL = 'http://13.228.152.29:86/';//Travelchamp prelive
// const baseURL = 'https://dev-webapi.travelchamp.com/';//Travelchamp prelive
// const baseURL = 'http://13.212.148.146:81/';//TakeOff Prelive

// STAGING
// const baseURL = 'http://13.213.69.26:81/'; // FirstTrip Staging
// const baseURL = 'http://13.212.122.10:81/'; // TravelChamp Staging
// const baseURL = 'http://13.214.218.160:81/'; // TripLover Staging

//const baseURL='http://54.251.45.226/';//Server ReservationOTA Live
// const baseURL='http://54.169.53.117:81/';//Firsttrip QA Test
//const baseURL='http://13.228.152.29:81/';//Travelchamp QA Test
// const baseURL = 'http://13.228.152.29:86/';//Travelchamp QA Test Prelive
// const baseURL='http://54.169.53.117:86/';//Triplover QA Test
//const baseURL='http://54.169.53.117:92/';//Triplover Dev Test

const baseApiURL = baseURL + 'api/';
export const environment = {
  production: false,
  baseUrl: baseURL,
  baseApiURL,
  register: baseApiURL + 'user/Register',
  login: baseApiURL + 'user/AdminLogin',
  otpLogin: baseApiURL + 'user/LoginWithOTP',
  logout: baseApiURL + 'user/Logout',
  refreshToken: baseApiURL + 'user/RefreshToken',
  dashboardTotalBooking: baseApiURL + 'Dashboard/TotalBooking',
  dashboardTotalFailedBooking: baseApiURL + 'Dashboard/TotalFailedBooking',
  dashboardTotalTicketOrder: baseApiURL + 'Dashboard/TotalTicketOrder',
  dashboardTotalSalesAmount: baseApiURL + 'Dashboard/TotalSales',
  dashboardTotalTotalTicket: baseApiURL + 'Dashboard/TotalTicket',
  dashboardTotalTopUp: baseApiURL + 'Dashboard/TotalTopUp',
  dashboardTotalTopUpAmount: baseApiURL + 'Dashboard/TotalTopUpAmount',
  dashboardTotalCashBack: baseApiURL + 'Dashboard/TotalCashBack',
  dashboardHighestTicktedAirlines:
    baseApiURL + 'Dashboard/HighestTicktedAirlines',
  dashboardHighestTicktedAgents: baseApiURL + 'Dashboard/HighestTicktedAgents',
  dashboardHighestTicktedSegments:
    baseApiURL + 'Dashboard/HighestTicktedSegments',
  dashboardHighestSellingZones: baseApiURL + 'Dashboard/HighestSellingZones',
  dashboardHighestTopupAgents: baseApiURL + 'Dashboard/HighestTopupAgents',
  dashboardHighestTicketedSegmetsApiwise:
    baseApiURL + 'Dashboard/HighestTicketedSegmentsApiwise',
  dashboardChartDetails: baseApiURL + 'Dashboard/ChartDetails',

  agentinfoDrpodownList: baseApiURL + 'dropdown/agents',
  subAgentinfoDrpodownList: baseApiURL + 'dropdown/subAgents',
  agentinfoAutocompleteList: baseApiURL + 'dropdown/agents-autocomplete',
  usersbyroleDrpodownList: baseApiURL + 'dropdown/usersbyrole',
  roleDropdownList: baseApiURL + 'dropdown/roles',
  journeyTypeList: baseApiURL + 'dropdown/JourneyTypes',
  departmentDropdownList: baseApiURL + 'dropdown/department',
  DepartmentData: baseApiURL + 'department',
  GetDepartmentHistory: baseApiURL + 'department/getDepartmentHistory',
  DeleteDepartmentData: baseApiURL + 'department/Delete',
  DeleteGroupData: baseApiURL + 'groups/Delete',
  departmentDropdownListforrolesearch:
    baseApiURL + 'role/DepartmentWiseRolelist',
  designationDropdownList: baseApiURL + 'dropdown/designation',
  DesignationData: baseApiURL + 'designation',
  DesignationHistory: baseApiURL + 'designation/getDesignationHistory',
  DeleteDesignationData: baseApiURL + 'designation/Delete',
  apitypeDropdownList: baseApiURL + 'dropdown/apitypes',
  userChangePassword: baseApiURL + 'User/ChangePassword',
  emailtypeDrpodownList: baseApiURL + 'dropdown/EmailTypes',
  zoneListByCountryDrpodownList: baseApiURL + 'dropdown/ZonesByCountry',
  countryDrpodownList: baseApiURL + 'dropdown/Countries',
  cityListByCountryDrpodownList: baseApiURL + 'dropdown/CitiesByCountry',
  apiinfoByApiTypeDrpodownList: baseApiURL + 'dropdown/ApiInfoesByApiType',
  accountmanagerDrpodownList: baseApiURL + 'dropdown/AccountManagers',
  accountmanagerByZoneDrpodownList:
    baseApiURL + 'dropdown/GetAccountManagersByZoneId',
  apiDrpodownList: baseApiURL + 'dropdown/Apis',
  apiDrpodownListV2: baseApiURL + 'dropdown/ApisV2',
  categoryDrpodownList: baseApiURL + 'dropdown/categories',
  airlineListDropdown: baseApiURL + 'dropdown/Airlines',
  userapiDropdown: baseApiURL + 'dropdown/userApi',
  userDropdown: baseApiURL + 'dropdown/users',
  getActiveUsersAgents: baseApiURL + 'dropdown/agents-and-staffs',
  userDropdownV2: baseApiURL + 'dropdown/users/',
  userDropdownbySupplierId: baseApiURL + 'dropdown/bySupplierId',
  b2cUserDropdown: baseApiURL + 'dropdown/b2c-users',
  b2bUserDropdown: baseApiURL + 'dropdown/b2b-users',
  apiUserDropdown: baseApiURL + 'dropdown/api-users',
  AirportsDropdown: baseApiURL + 'dropdown/Airports',
  AirportsByCountryDropdown: baseApiURL + 'dropdown/AirportsByCountries',
  supportSubjectsDropdown: baseApiURL + 'Dropdown/SupportSubjects',
  BankAccountDropdown: baseApiURL + 'Dropdown/bankaccounts',
  AgentBankAccountDropdown: baseApiURL + 'Dropdown/AgentBankAccountsByAgent',
  branchDropdown: baseApiURL + 'Dropdown/GetBranches',
  paymentgatewayDropdown: baseApiURL + 'Dropdown/paymentgateways',
  zoneDropdownList: baseApiURL + 'dropdown/zones',
  currencyDropdownList: baseApiURL + 'dropdown/currencies',
  logdatatypesDropdownList: baseApiURL + 'dropdown/logdatatypes',
  logtypesDropdownList: baseApiURL + 'dropdown/logtypes',
  apis_byuser_noassociatedDropdownList:
    baseApiURL + 'dropdown/apis-byuser-noassociated',
  apisWithoutAllOptionDeopdownList:
    baseApiURL + 'dropdown/ApisWithoutAllOption',
  purBalTypeDropList: baseApiURL + 'dropdown/purposetype',
  formOfPaymentTypeDropList: baseApiURL + 'dropdown/FromOfPayment',
  getPaymentStatusDropList: baseApiURL + 'dropdown/PaymentStatus',
  getZoneList: baseApiURL + 'dropdown/zones',
  getBookingTypeList: baseApiURL + 'dropdown/BookingTypes',

  getPartialPaymentDueDaysList:
    baseApiURL + 'PartialPayment/GetPartailPaymentDueDaysList',
  adjustDueAmount: baseApiURL + 'PartialPayment/DueAmountSettlement',
  createDueDaysConfig: baseApiURL + 'PartialPayment/AddPaymentDayconfig',
  datesettlementhistory: baseApiURL + 'PartialPayment/datesettlementhistory',
  ppdateconfigHistory: baseApiURL + 'PartialPayment/GetDateConfigHistory',

  roleList: baseApiURL + 'role',
  roleListforallpermission: baseApiURL + 'role/all-rolesforadmin',
  deleteRole: baseApiURL + 'role/delete',
  userList: baseApiURL + 'user',
  userInfoSendMail: baseApiURL + 'user/send-mail-user',
  allUsers: baseApiURL + 'user/GetAllUsers',
  allUsersWithRole: baseApiURL + 'user/GetAllUsersWithRole',
  deleteUser: baseApiURL + 'user/delete',
  userStatus: baseApiURL + 'user/status',
  setServiceUserinfo: baseApiURL + 'user/setservice',
  userServiceList: baseApiURL + 'user/UserServices',

  apitypeList: baseApiURL + 'apitype',
  apitypeHistory: baseApiURL + 'apitype/getApiTypeHistory',
  deleteApitype: baseApiURL + 'apitype/delete',
  airlineList: baseApiURL + 'airline',
  airlineListAll: baseApiURL + 'airline/GetAll',
  deleteAirline: baseApiURL + 'airline/delete',
  airportList: baseApiURL + 'airport',
  airportgetall: baseApiURL + 'airport/GetAll',
  deleteAirport: baseApiURL + 'airport/delete',
  b2bImportAirlineAdd: baseApiURL + 'airline/AddAirlineForB2BPnrImport',
  b2bImportAirlineList: baseApiURL + 'airline/GetAirlineForB2BPnrImport',
  toggleAirlineForB2BPnrImport:
    baseApiURL + 'airline/ToggleAirlineForB2BPnrImport',
  historyAllowedAirlineForB2BPnrImport:
    baseApiURL + 'airline/HistoryAllowedAirlineForB2BPnrImport',

  partialPaymentAirlineAdd: baseApiURL + 'airline/AddAirlineForPartialPayment',
  partialPaymentAirlineUpdate:
    baseApiURL + 'airline/UpdateAirlineForPartialPayment',
  PartialPaymentAirlineList: baseApiURL + 'airline/GetAirlineForPartialPayment',
  toggleAirlineForPartialPayment:
    baseApiURL + 'airline/ToggleAirlineFoPartialPayment',
  historyAllowedAirlineForPartialPayment:
    baseApiURL + 'airline/HistoryAllowedAirlineForPartialPayment',

  apiInfoList: baseApiURL + 'apiinfo',
  seconderyApiInfoList: baseApiURL + 'apiinfo/GetSeconderySupplierList',
  seconderyApiInfoAddOrEdit: baseApiURL + 'apiinfo/AddSeconderySupplier',
  seconderyApiInfoAddOrEditHistory:
    baseApiURL + 'apiinfo/SeconderySupplierAddEditHistory',
  toggleSeconderySupplierActiveState:
    baseApiURL + 'apiinfo/ToggleSeconderySupplierActiveState',
  deleteSeconderySupplier: baseApiURL + 'apiinfo/DeleteSeconderySupplier',
  apiInfoStatus: baseApiURL + 'apiinfo/status',

  deleteApiInfo: baseApiURL + 'apiinfo/delete',
  apicredentialList: baseApiURL + 'apiusercredential',
  deleteApicredential: baseApiURL + 'apiusercredential/delete',
  airlineBlockList: baseApiURL + 'airlineblock',
  addAirlineBlock: baseApiURL + 'airlineblock/AddAirlineBlock',
  existingAirlineBlock: baseApiURL + 'airlineblock/existingAirlineBlock',
  airlineblockGetAll: baseApiURL + 'airlineblock/GetAll',
  getAirlineAllowListHistory: baseApiURL + 'airlineblock/GetDateConfigHistory',
  deleteAirlineblock: baseApiURL + 'airlineblock/delete',
  airlineblockListByApi: baseApiURL + 'airlineblock/AirlineBlocks',
  airlineblockListByApiAndApiUser: baseApiURL + 'airlineblock/airline-block',
  allowAirlineblock: baseApiURL + 'airlineblock/AllowAirline',
  configAirlineblock: baseApiURL + 'airlineblock/UpdateVendorConfig',
  vendorConfigByAirline: baseApiURL + 'airlineblock/VendorConfigs',
  userapiList: baseApiURL + 'userapi',
  userapiListAll: baseApiURL + 'userapi/GetAll',
  userApiStatusChange: baseApiURL + 'userapi/status',
  userapiListBySupplierId: baseApiURL + 'userapi/suplier',
  userwisesuplierList: baseApiURL + 'apiInfo/userwise-suplier',
  deleteUserapi: baseApiURL + 'userapi/delete',
  agentInfoList: baseApiURL + 'agentinfo',
  agentInfoLedger: baseApiURL + 'agentinfo/uploadAgentLedger',
  deleteAgentinfo: baseApiURL + 'agentinfo/delete',
  changeStatusAgentinfo: baseApiURL + 'agentinfo/changestatus',
  changeHaultStatusAgentinfo: baseApiURL + 'agentinfo/changehaultstatus',
  checkHaultStatusAgentinfo: baseApiURL + 'agentinfo/checkHaultStatus',
  approveRejectAgentinfo: baseApiURL + 'agentinfo/ApproveReject',
  setChargeAgentinfo: baseApiURL + 'agentinfo/setcharge',
  updateChargeAgentinfo: baseApiURL + 'agentinfo/updatecharge',
  setServiceAgentinfo: baseApiURL + 'agentinfo/setservice',
  agentServiceList: baseApiURL + 'agentinfo/AgentServices',
  agentChargeList: baseApiURL + 'agentinfo/AgentCharges',
  serviceList: baseApiURL + 'agentinfo/services',
  agentinfoFile: baseApiURL + 'agentinfo/upload',
  getAgentCurrentBalanceById:
    baseApiURL + 'agentinfo/GetAgenCurrentbalancebyId',
  popupuploadFile: baseApiURL + 'PopUpMassage/popupUpload',
  addORupdatePopupdata: baseApiURL + 'PopUpMassage',
  addORupdateCashBack: baseApiURL + 'CashBack',
  changeStatusPopup: baseApiURL + 'PopUpMassage/changestatus',
  changeStatuscashback: baseApiURL + 'CashBack/changestatus',
  removecashback: baseApiURL + 'CashBack/Delete',
  removepopup: baseApiURL + 'PopUpMassage/Delete',
  agentInfo: baseApiURL + 'agentinfo',
  agentSettings: baseApiURL + 'agentinfo/GetAgentSettings',
  setAgentSettings: baseApiURL + 'agentinfo/SetAgentSettings',
  agentinfoPagedList: baseApiURL + 'agentinfo/GetAllAgent',
  agentStaffinfoPagedList:
    baseApiURL + 'agentinfo/GetAgentStaffListInfobyUserId',
  apiUserinfoPagedList: baseApiURL + 'agentinfo/api-users',
  agentListActive: baseApiURL + 'agentinfo/getactiveagents',
  agentListActiveTotal: baseApiURL + 'AgentInfo/getactiveagentstotal',
  agentListActiveExcelexport:
    baseApiURL + 'agentinfo/getactiveagentsexcelexport',
  agentinfoSendMail: baseApiURL + 'agentinfo/send-mail-approved-agent',
  agentSearchResultIndividual: baseApiURL + 'agentinfo/search-item',
  sendMailToAllAgent: baseApiURL + 'SendMailToAll/send-mail-all-agent',

  airlogList: baseApiURL + 'airlog',
  deleteAirlog: baseApiURL + 'airlog/delete',
  airlogSearchList: baseApiURL + 'airlog/search',
  categoryList: baseApiURL + 'category',
  categoryListHistory: baseApiURL + 'category/getCategoryHistory',
  deleteCategory: baseApiURL + 'category/delete',
  zoneList: baseApiURL + 'zone',
  zoneListHistory: baseApiURL + 'zone/getZoneHistory',
  deleteZone: baseApiURL + 'zone/delete',

  accountmanagerList: baseApiURL + 'accountmanager',
  accountmanagerListHistory:
    baseApiURL + 'accountmanager/getAccountManagerHistory',
  deleteAccountmanager: baseApiURL + 'accountmanager/delete',

  paymentgatewayList: baseApiURL + 'paymentgateway',
  paymentgatewayStatus: baseApiURL + 'paymentgateway/status',
  deletePaymentgateway: baseApiURL + 'paymentgateway/delete',
  gatewayChargesByAgent: baseApiURL + 'PaymentGateway/GatewayChargesByAgent',
  gatewayChargesByAgent_V2:
    baseApiURL + 'PaymentGateway/GatewayChargesByAgent_V2',

  airportblockList: baseApiURL + 'airportblock',
  deleteAirportblock: baseApiURL + 'airportblock/delete',
  noticeList: baseApiURL + 'notice',
  deleteNotice: baseApiURL + 'notice/delete',

  emailtemplateList: baseApiURL + 'emailtemplate',
  deleteEmailtemplate: baseApiURL + 'emailtemplate/delete',
  emailkeywordList: baseApiURL + 'emailtemplate/emailkeywords',

  currencyconversionList: baseApiURL + 'currencyconversion',
  baseCurrency: baseApiURL + 'currencyconversion/base-currency',
  deleteCurrencyconversion: baseApiURL + 'currencyconversion/delete',
  currencyconversionHistoryList: baseApiURL + 'currencyconversion/History',

  adminpinList: baseApiURL + 'adminpin',
  deleteAdminpin: baseApiURL + 'adminpin/delete',
  adminpinByUser: baseApiURL + 'adminpin/GetByUser',

  defaultmarkupList: baseApiURL + 'defaultmarkup',
  defaultmarkupGetAll: baseApiURL + 'defaultmarkup/GetAll',
  deleteDefaultmarkup: baseApiURL + 'defaultmarkup/delete',

  dynamicmarkupList: baseApiURL + 'dynamicmarkup/GetAll',
  dynamicmarkupEntry: baseApiURL + 'dynamicmarkup',
  deleteDynamicmarkup: baseApiURL + 'dynamicmarkup/delete',

  cancelTicket: baseApiURL + 'supportinfo/CancelTicket',
  closeSupport: baseApiURL + 'supportinfo/CloseSupport',
  lockSupport: baseApiURL + 'supportinfo/LockSupport',
  supportListByStatus: baseApiURL + 'supportinfo/SupportInfoesByStatus',
  supportHistory: baseApiURL + 'SupportHistory',
  getSupportHistoriesByAgentList:
    baseApiURL + 'SupportHistory/SupportHistoriesByAgent',
  getRemainingSupportHistoriesByAgentList:
    baseApiURL + 'SupportHistory/RemainingSupportHistoriesByAgent',
  historyFileUpload: baseApiURL + 'SupportHistory/Upload',
  excelExportSupportList:
    baseApiURL + 'SupportInfo/SupportHistoriesByAgent-Export',
  getSupportNoticeCountByAgent:
    baseApiURL + 'SupportHistory/SupportNoticeCountByAgent',
  getSupportNoticeByAgent: baseApiURL + 'SupportHistory/SupportNoticeByAgent',

  agentbalanceList: baseApiURL + 'agentbalance',
  agentbalanceListExportExcel: baseApiURL + 'agentbalance/exportexcel',
  agentbalanceListExportExcel_ft: baseApiURL + 'agentbalance/exportexcel_ft',
  checkReferenceAdminexist: baseApiURL + 'agentbalance/check-refadmin',
  cashBackExportExcel: baseApiURL + 'agentbalance/cashBackExportExcel',

  deleteAgentBalance: baseApiURL + 'AgentBalance/Remove',
  approveAgentBalance: baseApiURL + 'AgentBalance/Approve',
  getApproxCashBackAmount: baseApiURL + 'AgentBalance/GetApproxCashbackAmount',
  getApproxCashBackAmount_V2:
    baseApiURL + 'AgentBalance/GetApproxCashbackAmount_V2',

  bankaccountList: baseApiURL + 'BankAccount',
  deleteBankAccount: baseApiURL + 'BankAccount/delete',
  BankAccountStatusChang: baseApiURL + 'BankAccount/status',

  ladgerreportList: baseApiURL + 'AccountLadger/AgentAccountLadger',
  tlaccladgerreportList: baseApiURL + 'Dashboard/GetApiUserAccLedger',
  tlaccladgerTotalList: baseApiURL + 'Dashboard/GetApiUserAccLedgerGTotal',
  accladgerreportconsolList:
    baseApiURL + 'AccountLadger/AgentAccountLadgerConsolidated',
  marqueeList: baseApiURL + 'marquee',
  deleteMarquee: baseApiURL + 'marquee/delete',

  apiComissionMatrixList: baseApiURL + 'ApiComissionMatrix',
  addApiComissionMatrixList: baseApiURL + 'ApiComissionMatrix/Add',
  apiComissionMatrixAll: baseApiURL + 'ApiComissionMatrix/getAll',
  airlineallowStatus: baseApiURL + 'airlineblock/status',
  manualBooking: baseApiURL + 'BookAdmin/manual-book',
  manualBookingImport: baseApiURL + 'BookAdmin/manual-book-import',
  manualBookingTicket: baseApiURL + 'Ticket/ImportPnrTicket',
  getAgentById: baseApiURL + 'BookAdmin/agent',
  manualBookingfileUpload: baseApiURL + 'BookAdmin/upload',
  manualBookingFirstStep: baseApiURL + 'BookAdmin/manual-book-step1',
  changeLastTicketingTime: baseApiURL + 'BookAdmin/changelastticketingtime',
  manualBookingGetById: baseApiURL + 'BookAdmin',
  getByPassengerById: baseApiURL + 'BookAdmin/passenger',
  getPassengerLogHistory: baseApiURL + '',
  ifPnrAlreadyExists: baseApiURL + 'BookAdmin/ifpnralreadyexists',
  downloadFile: baseApiURL + 'BookAdmin/GetFile',
  manualBookingByImport: baseApiURL + 'pnr/ImportPnr',

  packageQueryList: baseApiURL + 'PackageQuery',
  sendQueryList: baseApiURL + 'VisaDetails',

  mailInvoice: baseApiURL + 'Email',
  mailIvouchar: baseApiURL + 'Email/mail-vouchar',

  currencyList: baseApiURL + 'currency',
  currencyListHistory: baseApiURL + 'currency/getCurrencyHistory',
  deleteCurrency: baseApiURL + 'currency/delete',

  invoiceList: baseApiURL + 'Invoice',
  invoiceListExcelDownload: baseApiURL + 'Invoice/invoice-exceldownload',
  invoiceListTotal: baseApiURL + 'Invoice/GetAllInvoiceTotal',
  getInvoice: baseApiURL + 'Invoice/invoice',
  deleteInvoice: baseApiURL + 'Invoice/delete/',

  airticketingreportList: baseApiURL + 'report/AirTicketing',
  sototicketingreportList: baseApiURL + 'report/GetSotoTicketingReport',
  sototicketGrandTotal: baseApiURL + 'report/GetSotoTicketingReportTotal',
  airticketingdirectreportList: baseApiURL + 'report/AirTicketingDirect',
  allAirticketingreportList: baseApiURL + 'report/AllAirTicketing',
  airticketingreportListApi: baseApiURL + 'report/airticketingapi',
  ticketmanagementapiticketingexcel:
    baseApiURL + 'report/ticketmanagementapiticketingexcel',
  airticketingreportListB2C: baseApiURL + 'report/AirTicketingb2c',
  passengerListByIds: baseApiURL + 'report/PassengerListByIds',
  airbookingreportList: baseApiURL + 'report/AirBooking',
  airbookingApiReportList: baseApiURL + 'report/AirBookingApi',
  airManualbookingreportList: baseApiURL + 'report/AirBooking-manual',
  ticketOrderProcessList: baseApiURL + 'report/TicketOrderProcess',
  ticketOrderDirectProcessList: baseApiURL + 'report/TicketOrderDirectProcess',
  orderedTicketList: baseApiURL + 'report/GetOrderedTickets',
  serviceCharge: baseApiURL + 'report/GetServiceCharge',
  invoiceReport: baseApiURL + 'report/invoice',
  airTicketingChangeStatus: baseApiURL + 'Report/ChangeStatus',
  airTicketingChangeStatusB2C: baseApiURL + 'Report/ChangeStatusB2C',
  airTicketingDetails: baseApiURL + 'report/AirTicketingDetails',
  airTicketingDetailsCancel: baseApiURL + 'report/AirTicketingDetails-cancel',
  previousTicketNumbersForReissuedTicket:
    baseApiURL + 'report/PrevoiusTicketNumber',
  agentReceipt: baseApiURL + 'report/receipt',
  ticketRefundProcess: baseApiURL + 'refundreport/TicketRefundProcess',
  refundInProcessTicketList:
    baseApiURL + 'refundreport/GetRefundInProcessTickets',
  refundRequestedTicketList:
    baseApiURL + 'refundreport/GetRefundRequestedTickets',
  refundAdjustedTicketList:
    baseApiURL + 'refundreport/GetRefundAdjustedTickets',
  refundAdjustedTicketList_ExcelExport:
    baseApiURL + 'refundreport/GetRefundAdjustedTickets_Excel',
  refundChargedTicketList: baseApiURL + 'refundreport/charges-tickets',
  creditNoteByUniqueTransId:
    baseApiURL + 'refundreport/GetCreditNoteByUniqueTransId',
  ticketRefundProcessB2C: baseApiURL + 'refundreport/RefundProcessB2C',

  salesreportListb2b: baseApiURL + 'salesreport/GetSalesReportb2b',
  excelExportSalesreportListb2b:
    baseApiURL + 'salesreport/exportSalesReportb2b',
  excelExportSalesreportListb2bv2:
    baseApiURL + 'salesreport/exportSalesReportb2bv2',
  salesreportdetailsV3List: baseApiURL + 'salesreport/GetSalesReportDetailsV3',
  issueReissueSalesReportList:
    baseApiURL + 'salesreport/Issue-ReIssue-SalesReport',
  salesreportList: baseApiURL + 'salesreport/GetSalesReport',
  salessumreportList: baseApiURL + 'salesreport/GetSalesSummaryReport',
  salessammaryListV2: baseApiURL + 'salesreport/GetSalesReportSummary',
  salesSummaryTotal: baseApiURL + 'salesreport/GetSalesSummaryTotal',
  salesSummaryTotalV2: baseApiURL + 'salesreport/GetSalesSummaryTotalV2',
  airlinesdetailssalesreportTotal:
    baseApiURL + 'report/admin-airline-sales-details-total',
  supplierdetailssalesreportTotal:
    baseApiURL + 'report/supplierwise-sales-details-total',
  salesreportTotal: baseApiURL + 'salesreport/GetSalesReportTotal',
  salesReportDetailsTotal:
    baseApiURL + 'salesreport/GetSalesReportDetailsTotalV3',
  issueReIssueSalesReportDetailsTotal:
    baseApiURL + 'salesreport/GetIssueReIssueSalesReportTotal',
  excelExportSalesreportList: baseApiURL + 'salesreport/exportsalesreportexcel',
  excelExportAirlineWiseSalesreportList:
    baseApiURL + 'salesreport/exportairlinewisesalesreporalltexcel',
  excelExportAirlineRouteSalesreportDetails:
    baseApiURL + 'report/exportairlineRoutesalesreportexcel',
  excelExportSalesreportallList:
    baseApiURL + 'salesreport/exportsalesreporalltexcel',
  excelExportSalesreporSummery:
    baseApiURL + 'salesreport/GetSalesSummaryReport-excel',
  excelExportSalesreporSummeryV2:
    baseApiURL + 'salesreport/GetSalesSummaryReportexcelV2',
  excelExportV3SalesReport:
    baseApiURL + 'salesreport/ExportExcelV3SalesDetails',
  excelExportIssueReissueSalesReport:
    baseApiURL + 'salesreport/ExportExcelIssueReissueSalesDetails',
  salesreportAll: baseApiURL + 'salesreport/salesReport-all',
  agentsbyChannel: baseApiURL + 'salesreport/channel-agents',
  agentsbreakdown: baseApiURL + 'salesreport/agents-breakdown',
  defaultMarkupByAgent: baseApiURL + 'DefaultMarkup/MarkupByAgent',
  defaultMarkupByUser: baseApiURL + 'DefaultMarkup/MarkupByUser',
  agentHistorySearch: baseApiURL + 'AgentHistory/GetAllCounts',
  subAgentHistorySearch: baseApiURL + 'AgentHistory/GetAllCountsSubAgents',
  agentHistoryDetails: baseApiURL + 'AgentHistory/HistoryDetails',
  flightSearchlogDetails: baseApiURL + 'AgentHistory/flight-searchlog',
  flightSearchlogDetails_v2: baseApiURL + 'AgentHistory/flight-searchlog_v2',
  salesreportPaxwise: baseApiURL + 'salesreport/SalesReportPaxwise',
  paxwiseDetailsV3: baseApiURL + 'salesreport/GetPaxwiseDetailsV3',
  paxwiseDetailsByIdV3: baseApiURL + 'salesreport/GetPaxwiseDetailsByIdV3',
  salesreportPaxwiseAll: baseApiURL + 'salesreport/SalesReportPaxwiseAll',
  adminUserById: baseApiURL + 'User',
  adminTopupHistory: baseApiURL + 'Report/admin-topup',
  adminReceiptHistory: baseApiURL + 'Report/admin-receipt-info',
  adminNavMenuList: baseApiURL + 'User/nav-service',
  adminRefundHistory: baseApiURL + 'Report/admin-refund',
  adminBookingHistory: baseApiURL + 'Report/admin-booking',
  adminDefaultMarkupHistory: baseApiURL + 'Report/admin-default-markup',
  adminDynamicMarkupHistory: baseApiURL + 'Report/admin-dynamic-markup',
  adminAirlineAllowBlockHistory: baseApiURL + 'Report/admin-allow-block',
  adminAirportAllowBlockHistory: baseApiURL + 'Report/airport-allow-block',
  adminCurrencyConHistory: baseApiURL + 'Report/admin-currency-history',
  adminInvoiceHistory: baseApiURL + 'Report/admin-invoice-history',

  airlineWiseSales: baseApiURL + 'Report/admin-airline-sales',
  airlineWiseSalesTotal: baseApiURL + 'Report/admin-airline-sales-total',
  airlineWiseSalesDetails: baseApiURL + 'Report/admin-airline-sales-details',
  supplierWiseSales: baseApiURL + 'Report/admin-supplier-sales',
  supplierWiseSalesTotal: baseApiURL + 'Report/admin-supplier-sales-total',
  bankWiseTopup: baseApiURL + 'Report/bankwise-topup',
  bankWiseTopupV2: baseApiURL + 'Report/bankwise-topupv2',
  bankWiseTopupTotal: baseApiURL + 'Report/bankwise-topup-total',
  bankWiseTopupGrandTotal: baseApiURL + 'Report/bankwise-topup-grandtotal',
  segmentsByTransactionId: baseApiURL + 'Report/SegmentsByTransactionId',
  adminLedgerSummary: baseApiURL + 'Report/admin-ledger-summary',
  agencyLadgerBalance: baseApiURL + 'Report/agency-ledger-balance',
  agencyLadgerBalanceHistory:
    baseApiURL + 'Report/agency-ledger-balance-history',
  agentWiseLadgerBalance: baseApiURL + 'Reconciliation/agency-ledger-balance',
  agentWiseLadgerBalanceLog:
    baseApiURL + 'Reconciliation/agency-ledger-balance-history',
  adminLedgerDetails: baseApiURL + 'Report/admin-ledger-details',
  adminLedgerSummaryTotal: baseApiURL + 'Report/admin-ledger-summary-total',
  adminLedgerDetailsTotal: baseApiURL + 'Report/admin-ledger-details-total',

  roleWiseMenulist: baseApiURL + 'RoleMenuAction/GetByRoleId',
  roleMenuAction: baseApiURL + 'RoleMenuAction',
  getAllMenus: baseApiURL + 'RolesMenus/GetAllMenus',
  getAllMenuPermissions: baseApiURL + 'RoleMenuAction/GetAllMenuPermissions',

  smsTemplateList: baseApiURL + 'SmsTemplate',
  deleteSmstemplate: baseApiURL + 'SmsTemplate/Delete',
  supplierWiseSalesDetails: baseApiURL + 'Report/supplierwise-sales-details',
  bankWiseDetails: baseApiURL + 'Report/bankwise-topup-details',
  bankWiseDetailsV2: baseApiURL + 'Report/bankwise-topup-detailsv2',
  bankWiseDetailsTotal: baseApiURL + 'Report/bankwise-topup-details-total',
  bankWiseDetailsGrandTotal:
    baseApiURL + 'Report/bankwise-topup-detailsv2-grandTotal',
  inactiveAgentInfo: baseApiURL + 'InactiveAgentReport/inactive-agents',
  inactiveAgentInfoLast3Month:
    baseApiURL + 'InactiveAgentReport/inactive-agents-last3M',
  inactiveAgentInfoLast2Month:
    baseApiURL + 'InactiveAgentReport/inactive-agents-last2M',
  manualImportIssueTicket:
    baseApiURL + 'ManualTicketReport/manual-issue-ticket',
  manualImportIssueTicketTotal:
    baseApiURL + 'ManualTicketReport/manual-issue-ticket-total',
  flownPnrTicket: baseApiURL + 'Report/flown-pnr',
  flownPnrTicketTotal: baseApiURL + 'Report/flown-pnr-total',
  flownPNRexcelExport: baseApiURL + 'Report/flown-pnr-exportexcel',
  unticketedPnrSummery:
    baseApiURL + 'TicketReletedReport/getunticketedpnrreportsummery',
  zonewiseTicketCount:
    baseApiURL + 'TicketReletedReport/getzonewiseticketcount',
  zonewiseTicketCountTotal:
    baseApiURL + 'TicketReletedReport/getzonewiseticketcounttotal',
  zonewiseTicketDetails:
    baseApiURL + 'TicketReletedReport/getzonewiseticketdetails',
  zonewiseTicketDetailsTotal:
    baseApiURL + 'TicketReletedReport/getzonewiseticketdetailstotal',
  zonewiseTicketDetailsExcel:
    baseApiURL + 'TicketReletedReport/get-zonewise-ticket-details-export-excel',
  excelZonewiseTicket: baseApiURL + 'TicketReletedReport/excel-export-zonewise',
  flightTypeWiseTicketSummery:
    baseApiURL + 'TicketReletedReport/getflighttypewiseticketsummery',
  flightTypeWiseTicketSummeryTotal:
    baseApiURL + 'TicketReletedReport/getflighttypewiseticketsummerytotal',
  flightTypeWiseTicketSummeryExcel:
    baseApiURL + 'TicketReletedReport/excel-export-flight-type-wise',
  flightTypeWiseTicketDetails:
    baseApiURL + 'TicketReletedReport/getflighttypewiseticketdetails',
  flightTypeWiseTicketDetailsTotal:
    baseApiURL + 'TicketReletedReport/getflighttypewiseticketdetailsTotal',
  flightTypeWiseTicketDetailsExcel:
    baseApiURL + 'TicketReletedReport/flighttypewise-ticket-details-excel',
  salesReportExcelExport: baseApiURL + 'SalesReport/exportSalesReport',
  salesChannelExcelExport: baseApiURL + 'SalesReport/channel-sales-summary',
  agentSaleSummeryExcelExport:
    baseApiURL + 'SalesReport/AgentWise-sales-summary',
  adminLadgerSummeryExcelExport:
    baseApiURL + 'Report/admin-ledger-summeryexcelexport',
  adminLadgerSummeryExcelExport_v2:
    baseApiURL + 'Report/admin-ledger-summary-excel',
  manualBookingExcelExport:
    baseApiURL + 'ManualTicketReport/manual-issue-ticket-export',
  inactiveAgentExcelExport:
    baseApiURL + 'InactiveAgentReport/excel-export-inactive-agents',
  bankWiseTopUPExcelExport: baseApiURL + 'Report/excel-export-bankwise-topup',
  bankWiseTopUPExcelExportV2:
    baseApiURL + 'Report/excel-export-bankwise-topupv2',
  bankWiseTopUDetailsPExcelExport:
    baseApiURL + 'Report/export-excel-topup-details',
  bankWiseTopUDetailsPExcelExportV2:
    baseApiURL + 'Report/export-excel-topup-detailsv2',
  dateWiseBooking: baseApiURL + 'Report/datewisebooking',

  allActiveagentExcelExport: baseApiURL + 'Report/active-agent-excelexport',
  agentWiseAdminLedgerExcelExport:
    baseApiURL + 'Report/agentwise-ledger-summeryexcelexport',
  allairlinesalesReportExcelExport:
    baseApiURL + 'Report/Allairline-sales-excelexport',
  airlineWisesalesReportExcelExport:
    baseApiURL + 'Report/airlineWise-sales-excelexport',
  accountledherReportExcelExport:
    baseApiURL + 'AccountLadger/excelExportaccountledger',
  tlaccledgerRptExcelExport: baseApiURL + 'Dashboard/GetApiUserAccLedgerExcel',
  allsuppliersalesReportExcelExport:
    baseApiURL + 'Report/allsupplier-sales-excelexport',
  supplierWisesalesReportExcelExport:
    baseApiURL + 'Report/supplierwise-sales-excelexport',
  getAgentByCode: baseApiURL + 'AgentInfo/GetByCode',
  reIssueTicket: baseApiURL + 'Reissue/ticketreissue',
  airticketingreissuetList: baseApiURL + 'reissue/AirTicketing',
  airticketingreissuetApiList: baseApiURL + 'reissue/AirTicketingApi',

  // SignalR
  notification: baseApiURL + 'notification',
  notificationnegotiation: baseURL + 'notification',
  notificationCount: baseApiURL + 'notification/getnotificationcount',
  top20LatestNotification:
    baseApiURL + 'notification/GetTop20LatestNotification',
  notificationList: baseApiURL + 'notification/NotificationList',
  makeNotificationRead: baseApiURL + 'notification/marknotificationasread',
  makeAllNotificationRead: baseApiURL + 'notification/MarkAllAsRead',
  insertOrUpdateNotificationSettings:
    baseApiURL + 'notification/NotificationSetting',
  insertOrUpdateNotificationPermission:
    baseApiURL + 'notification/NotificationPermission',
  b2bActivityNegotiation: baseURL + 'b2bactivity',
  pokeServerForB2bActivity: baseApiURL + 'notification/getb2bagentactivity',
  agentLoginActivity: baseApiURL + 'notification/getb2bagentloginactivity',
  b2bSupportChat: baseApiURL + 'b2bsupport',
  ///////

  agentbalanceHistory: baseApiURL + 'agentbalance/agent-balance-history',
  setAgentAction: baseApiURL + 'AgentInfo/AgentAction',
  excellExportagentbalanceHistory: baseApiURL + 'agentbalance/excel-export',
  getMenuList: baseApiURL + 'Menus/PaginatedMenus',
  getMenuActionList: baseApiURL + 'RoleMenuAction/GetMenuWiseActionList',
  getChildMenus: baseApiURL + 'Menus/GetChildMenus',
  createMenuList: baseApiURL + 'Menus',
  createMenuAction: baseApiURL + 'RoleMenuAction/AddMenuActions',
  updateMenuList: baseApiURL + 'Menus/Update',
  menuStatusChange: baseApiURL + 'Menus/ChangeStatus',
  createActionList: baseApiURL + 'Action',
  getActionListHistory: baseApiURL + 'Action/GetActionHistory',
  // roleMenuPerissionList: baseApiURL + 'Menus/JsonMenus',
  roleMenuPerissionList: baseApiURL + 'RoleMenuAction/EditRolePermission',
  //
  roleMenuPermissionAdd: baseApiURL + 'RoleMenuAction',
  roleWiseMenuList: baseApiURL + 'RoleMenuAction/GetSidebarByRoleId',
  roleWiseActionsPermission:
    baseApiURL + 'RoleMenuAction/GetMenuwisePermissions',
  singleMenuWiseActions: baseApiURL + 'RoleMenuAction/GetSingleMenuActions',
  IsAuthorizePermissions: baseApiURL + 'RoleMenuAction/GetAuthorizePermissions',
  // GetAllMenuPermissions
  destinationWiseSalesReport:
    baseApiURL + 'Report/destinationwise-airline-sales',
  destinationWiseSalesReportTotal:
    baseApiURL + 'Report/destinationwise-airline-sales-total',
  destinationWiseSalesDetails:
    baseApiURL + 'Report/destinationwise-airline-sales-details',
  destinationWiseSalesDetailsTotal:
    baseApiURL + 'Report/destinationwise-airline-sales-details-total',
  AirlilneRouteWiseSalesExcelReport:
    baseApiURL + 'Report/AirlilneRouteWiseSalesExcelReport',
  popupMassagesList: baseApiURL + 'PopUpMassage/GetAllPopUpMassage',
  cashBackConfigList: baseApiURL + 'CashBack/GetAllCashBackList',
  globalSearchFromAdmin: baseApiURL + 'TicketReletedReport/AirTicketingSearch',
  globalSearchLedger: baseApiURL + 'TicketReletedReport/LedgerForGlobalSearch',
  globalSearchUniqueIdHistoryByBookingId:
    baseApiURL + 'TicketReletedReport/UniqueIdHistoryByBookingId',
  unticketedPnrExcelExport:
    baseApiURL + 'TicketReletedReport/unticketedpnrsummery-excel-export',
  groupData: baseApiURL + 'Groups',
  groupHistory: baseApiURL + 'Groups/getGroupHistory',
  userCatergoryList: baseApiURL + 'PopUpMassage/UserCatergoryList',

  createAgentHoldBalance: baseApiURL + 'AgentBalance/AgentBalanceHold',
  getAgentHoldBalance: baseApiURL + 'AgentBalance/GetAgentBalanceHold',
  getAgentActionList: baseApiURL + 'AgentInfo/GetAgentAction',
  getHaltAgentList: baseApiURL + 'AgentInfo/GetHaltAgent',
  unlockAgentHoldBalance: baseApiURL + 'AgentBalance/MergeHoldBalance',
  historyAgentHoldBalance:
    baseApiURL + 'AgentBalance/GetAgentBalanceHoldHistory',
  historyAgentRestriction: baseApiURL + 'AgentInfo/GetAgentRestrictionHistory',
  agentImbalanceHistory: baseApiURL + 'AgentBalance/agent-imbalance-history',
  agentImbalanceHistoryTotal:
    baseApiURL + 'AgentBalance/agent-imbalance-history-total',
  agentListForImbalance: baseApiURL + 'AgentBalance/getagentlistforimbalance',
  agentImbalanceTransHistory:
    baseApiURL + 'AgentBalance/getagentimbalancetranshistory',
  addImbalanceTransaction: baseApiURL + 'AgentBalance/addagentimbalancetrans',
  getApiUserBalance: baseApiURL + 'Dashboard/GetApiUserBalance',
  orderUnpay: baseApiURL + 'AgentBalance/OrderUnpay',
  agentAccountLedgerGrandTotal:
    baseApiURL + 'AccountLadger/AgentAccountLadgerTotal',
  routeWiseSalesReport: baseApiURL + 'Report/routewise-airline-sales',
  routeWiseSalesReportTotal:
    baseApiURL + 'Report/routewise-airline-sales-total',
  routeWiseSalesDetails: baseApiURL + 'Report/routewise-airline-sales-details',
  routeWiseSalesDetailsTotal:
    baseApiURL + 'Report/routewise-airline-sales-details-total',
  excelExportRouteSalesreport:
    baseApiURL + 'report/exportRoutesalesreportexcel',
  excelExportRouteSalesreportDetails:
    baseApiURL + 'Report/RouteWiseSalesDetailsExcelReport',

  // agentAccountLedgerGrandTotal: baseApiURL + 'AccountLadger/AgentAccountLadgerTotal',
  purposeTypeDrpodownList: baseApiURL + 'dropdown/purposetype',
  adminStatusLogHistory: baseApiURL + 'Report/adminLog-ticket',
  adminBookingStatusLogHistory: baseApiURL + 'Report/adminLog-booking',
  adminTopupStatusLogHistory: baseApiURL + 'AgentBalance/topup-log',
  defaultMarkupStatusLogHistory: baseApiURL + 'DefaultMarkup/markup-statuslog',
  dynamicMarkupStatusLogHistory:
    baseApiURL + 'DynamicMarkup/dynamicmarkup-loghistory',
  Cashbackhistory: baseApiURL + 'CashBack/Cashbackhistory',
  agentInfoStatusLogHistory: baseApiURL + 'agentinfo/agentinfo-log',
  subAgentInfoStatusLogHistory: baseApiURL + 'agentinfo/subagentinfo-log',
  getSubAgentsByAgentId: baseApiURL + 'User/GetSubAgentsByAgentId',
  refundStatusLogHistory: baseApiURL + 'refundreport/refundlog-history',
  globalSearch: baseApiURL + 'TicketReletedReport/globalsearch',
  apiInfoStatusLogHistory: baseApiURL + 'ApiInfo/apiinfo-loghistory',
  supplierStatusLogHistory: baseApiURL + 'UserApi/supplierassociate-loghistory',
  roleMenuActionPermissionLogHistory:
    baseApiURL + 'RoleMenuAction/rolemenu-loghistory',
  userStatusLogHistory: baseApiURL + 'User/userstatus-loghistory',
  adminPinStatusLogHistory: baseApiURL + 'AdminPin/adminpin-loghistory',
  apiComMatrixLogHistory:
    baseApiURL + 'ApiComissionMatrix/apicomission-loghistory',
  airlineLogHistory: baseApiURL + 'Airline/airline-loghistory',
  airlineBlockLogHistory: baseApiURL + 'AirlineBlock/airlineblock-loghistory',
  airportLogHistory: baseApiURL + 'Airport/airport-loghistory',
  airportBlockLogHistory: baseApiURL + 'AirportBlock/airportblock-loghistory',
  airportBlocKHistory: baseApiURL + 'AirportBlock/getAirportBlockHistory',
  pgwLogHistory: baseApiURL + 'PaymentGateway/pgw-loghistory',
  bankAccountStatusLogHistory: baseApiURL + 'BankAccount/bankacc-loghistory',
  menuStatusLogHistory: baseApiURL + 'Menus/menu-loghistory',
  apiUserCredentialStatusLogHistory:
    baseApiURL + 'apiusercredential/apiuserCredential-loghistory',
  templeteStatusLogHistory: baseApiURL + 'emailtemplate/templete-logHistory',
  agentbalanceHistoryTotal:
    baseApiURL + 'agentbalance/agent-balance-history-total',
  agentbalanceListTotal: baseApiURL + 'AgentBalance/GetAllTotal',

  allowedAirlinesForSupplier:
    baseApiURL + 'Dropdown/AllowedAirlinesForSupplier',
  originDestinationForAirlineBlock:
    baseApiURL + 'AirlineBlock/originDestinationForAirlineBlock',
  TotalFligtSearchCount: baseApiURL + 'dashboard/TotalSearchFlight',
  agentbalanceList_FT: baseApiURL + 'agentbalance/GetAll_FT',
  agentbalanceListTotal_FT: baseApiURL + 'agentBalance/GetAllTotal_FT',
  cashbackTotal: baseApiURL + 'agentBalance/cashbackTotal',
  cashbackList: baseApiURL + 'AgentBalance/cashback',
  b2bSearchCount: baseApiURL + 'AgentHistory/HistoryDetailsSummary',
  b2bSearchCountExport: baseApiURL + 'AgentHistory/HistoryDetailsSummaryExport',
  refundList: baseApiURL + 'Report/refund-report',

  salesreportListb2bV2: baseApiURL + 'salesreport/GetSalesReportb2b-v2',
  grandTotalb2bV2: baseApiURL + 'salesreport/grand-total-b2bsalsV2',
  b2bbookingratioData: baseApiURL + 'AgentHistory/TotalRatio',
  agentwisesearchDetailsData: baseApiURL + 'AgentHistory/AgentwiseDetails',
  agentwisesearchDetailsDataExport:
    baseApiURL + 'AgentHistory/HistoryDetailsExport',

  refundTotalList: baseApiURL + 'Report/refund-reportTotal',
  refundreportexportexcel: baseApiURL + 'Report/refundreportexportexcel',
  reissueList: baseApiURL + 'Report/getReissueReport',
  reissueTotalList: baseApiURL + 'Report/getReissueReportTotal',
  reissueReportExportExcel: baseApiURL + 'Report/reissuereportexportexcel',
  ticketingReportExportExcel: baseApiURL + 'Report/AirTicketing-excel',
  ticketingB2BExportExcel: baseApiURL + 'Report/AirTicketingB2B-excel',
  SotoTicketingB2BExportExcel: baseApiURL + 'Report/AirSotoTicketingB2B-excel',
  pushNotificationConfigList:
    baseApiURL + 'notification/PushNotificationConfig',
  pushNotificationTogglePermission:
    baseApiURL + 'notification/TogglePermission',
  adminpasswordChange: baseApiURL + 'User/ResetPassword',
  ticketInvoiceList: baseApiURL + 'Invoice/TicketInvoice',
  agentPasswordResetList: baseApiURL + 'User/B2BUserListForPasswordReset',
  resetB2BPassword: baseApiURL + 'User/ResetPasswordV2',
  resetAccountName: baseApiURL + 'User/AccountNameReset',

  last20Notification: baseApiURL + 'notification/Get20Notification',
  removeableObjectListForTopup:
    baseApiURL + 'AgentBalance/RemoveableObjectList',
  adminAsB2BLogin: baseApiURL + 'User/AdminAsB2BLogin',
  getPNRTransactionHistory:
    baseApiURL + 'AgentBalance/CheckValidityByPNRandTicketNumber',
  partialRefund: baseApiURL + 'PartialRefund',
  canceledSegmentList: baseApiURL + 'PartialRefund/GetCancelSegmentList',
  splitPnr: baseApiURL + 'SplitPNR/SplitPNR',
  segmentRefundReport: baseApiURL + 'Report/SegmentRefundReport',
  segmentRefundReportExcel: baseApiURL + 'Report/SegmentRefundReportExcel',
  codeShareBlock: baseApiURL + 'CodeShareBlock',
  codeShareBlockUpdate: baseApiURL + 'CodeShareBlock/update',
  codeShareBlockList: baseApiURL + 'CodeShareBlock/getPaginated',
  codeShareBlockListDelete: baseApiURL + 'CodeShareBlock/delete',

  info2FA: baseApiURL + '_2FA/Get2FAInfo',
  requestEmailVerification: baseApiURL + '_2FA/RequestEmailVerification',
  getEmailVerificationOTP: baseApiURL + '_2FA/ReuestForEmailVerificationOtp',
  verifyEmail: baseApiURL + '_2FA/VerifyEmail',
  toggle2FA: baseApiURL + '_2FA/Toggle2FA',
  toggle2FAFromAdmin: baseApiURL + '_2FA/Toggle2FAFromAdmin',
  toggle2FAEL: baseApiURL + '_2FA/Toggle2FAEL',
  history2Fa: baseApiURL + '_2FA/History2FA',
  haltStatusLogHistory: baseApiURL + 'AgentInfo/HaltStatusLogs',
  subAgentPermissionLogHistory: baseApiURL + 'B2BStaff/SubAgentPermissionLogs',

  locationRequiredUserLogHistory:
    baseApiURL + 'LatLong/HistoryLocationRequiredForUser',
  locationRequiredGlobalSettingLogHistory:
    baseApiURL + 'LatLong/HistoryOFGlobalLocationRequired',
  otpUserLogHistory: baseApiURL + 'TicketIssueOtp/HistoryOfUserOTPSet',
  otpGlobalSettingLogHistory:
    baseApiURL + 'TicketIssueOtp/HistoryOFGlobalOTPRequiredLog',
  otpChangeMethodForUserLogHistory:
    baseApiURL + 'TicketIssueOtp/HistoryOfUserOTPDeliveryMethodChange',
  ticketIssueOtpMethodForUserLogHistory:
    baseApiURL + 'TicketIssueOtp/HistoryOfUserTicketIssueOTPMethodChange',

  partialPaymentApplicationList:
    baseApiURL + 'PartialPayment/GetPartialPaymentApplications',
  allowPaymentApplicationList:
    baseApiURL + 'PartialPayment/AllowPartialPayment',
  rejectPaymentApplicationList:
    baseApiURL + 'PartialPayment/RejectPartialPayment',
  togglePartialPayment: baseApiURL + 'PartialPayment/TogglePartialPayment',
  partialPaymentApplicationHistory:
    baseApiURL + 'PartialPayment/GetPartialPaymentApplicationHistory',
  updateAgentLimit: baseApiURL + 'PartialPayment/UpdateAgentLimit',
  partialPaymentDashboardInfo:
    baseApiURL + 'PartialPayment/GetPartialPaymentDashboardInfo',
  partialPaymentDueAmount: baseApiURL + 'PartialPayment/GetPartialPaymentDue',
  allPartialPayment: baseApiURL + 'PartialPayment/GetAllPartialPayment',
  extendPartialPaymentDate: baseApiURL + 'PartialPayment/ExtendPaymentDate',
  addPartialNotificationConfig:
    baseApiURL + 'PartialPayment/AddPartialNotificationConfig',
  getPartialNotificationConfig:
    baseApiURL + 'PartialPayment/GetPartialNotificationConfig',
  deletePartialNotificationConfig:
    baseApiURL + 'PartialPayment/DeletePartialNotificationConfig',
  getPartialPaymentPaid: baseApiURL + 'PartialPayment/GetPartialPaymentPaid',
  getPartialPaymentDueSummery:
    baseApiURL + 'PartialPayment/GetPartialPaymentDueSummery',
  getPartialinfobyUniquetransId:
    baseApiURL + 'PartialPayment/GetPartialPaymentInformation',
  partialPaymentHistory: baseApiURL + 'PartialPayment/PartialPaymentHistory',

  b2bTicketImportSetting: baseApiURL + 'B2BTicketImportSettings/GetSettings',
  b2bTicketImportSettingAddServiceCharge:
    baseApiURL + 'B2BTicketImportSettings/AddServiceCharge',
  b2bTicketImportSettingAddCommission:
    baseApiURL + 'B2BTicketImportSettings/AddCommission',
  b2bTicketImportSettingHistory: baseApiURL + 'B2BTicketImportSettings/History',

  getAllRefundableAirlineConfig:
    baseApiURL + 'Airline/GetAirlineForRefundableAirlines',
  addRefundableAirlineConfig: baseApiURL + 'Airline/AddAirlineForRefundable',
  refundableAirlineConfigHistory:
    baseApiURL + 'Airline/RefundableAirlineHistory',
  updateRefundableAirlineConfig:
    baseApiURL + 'Airline/UpdateAirlineForRefundable',
  adjustedPaymentListExportFile:
    baseApiURL + 'PartialPayment/ExportAdjustedPaymentListFile',
  duePaymentListExportFile:
    baseApiURL + 'PartialPayment/ExportDuePaymentListFile',
  allPartialPaymentListExportFile:
    baseApiURL + 'PartialPayment/ExportPartialPaymentListFile',

  duePaymentSummaryListExportFile:
    baseApiURL + 'PartialPayment/ExportDuePaymentSummaryListFile',
  countryName: baseApiURL + 'Country',
  changeEmployeeOTPDeliveryMethod:
    baseApiURL + 'User/ChangeEmployeeOTPDeliveryMethod',
  setForcePasswordChange: baseApiURL + 'User/SetForcePasswordChange',

  ticketFailReport: baseApiURL + 'report/TicketFailureReport',
  rePriceFailReport: baseApiURL + 'report/RePriceFailureReport',
  bookingFailReport: baseApiURL + 'report/BookingFailureReport',

  addTopicB2BCustomization: baseApiURL + 'B2BCustomizationTopic/AddTopic',
  updateTopicB2BCustomization: baseApiURL + 'B2BCustomizationTopic/UpdateTopic',
  deleteTopicB2BCustomization: baseApiURL + 'B2BCustomizationTopic/DeleteTopic',
  getTopicListB2BCustomization:
    baseApiURL + 'B2BCustomizationTopic/GetTopicList',
  getTopicLogHistoryById: baseApiURL + 'B2BCustomizationTopic/TopicLogHistory',
  changeTopicStatus: baseApiURL + 'B2BCustomizationTopic/ChangeIsActiveStatus',

  getCategoryLogHistoryById:
    baseApiURL + 'B2BCustomizationCategory/CategoryLogHistory',
  getPassengerLogHistoryById: baseApiURL + 'GroupFare/PassengerLogHistory',

  changeCategoryStatus:
    baseApiURL + 'B2BCustomizationCategory/ChangeIsPublishedStatus',

  getCommisionMatrixLogHistory:
    baseApiURL + 'ApiComissionMatrix/ComissionLogHistory',

  addItemB2BCustomization: baseApiURL + 'B2BCustomizationItem/AddItem',
  updateItemB2BCustomization: baseApiURL + 'B2BCustomizationItem/UpdateItem',
  deleteItemB2BCustomization: baseApiURL + 'B2BCustomizationItem/DeleteItem',
  getItemListB2BCustomization: baseApiURL + 'B2BCustomizationItem/GetItemList',
  rearrangeItemsB2BCustomization:
    baseApiURL + 'B2BCustomizationItem/RearrangeItems',
  getItemLogHistoryById: baseApiURL + 'B2BCustomizationItem/ItemLogHistory',
  changeItemStatus: baseApiURL + 'B2BCustomizationItem/ChangeIsRemovedStatus',

  getInvoiceHistory: baseApiURL + 'TicketReletedReport/GetTnxHistoryByTnxNo',

  ticketIssue2FAGetGlobalConfig:
    baseApiURL + 'TicketIssueOtp/GetGlobalSettings',
  ticketIssue2FASetGlobalConfig:
    baseApiURL + 'TicketIssueOtp/SetGlobalSettings',
  ticketIssue2FAGetUserConfig: baseApiURL + 'TicketIssueOtp/GetSettings',
  ticketIssue2FASetUserConfig: baseApiURL + 'TicketIssueOtp/SetSettings',

  setForcePasswordChangeLogHistory:
    baseApiURL + 'User/PasswordChangeLogHistory',
  resetB2BEmail: baseApiURL + 'User/ResetEmail',
  getUserByEmail: baseApiURL + 'User/getUserByEmail',
  resetB2BEmailLogHistory: baseApiURL + 'User/EmailChangeLogHistory',
  resetAccountNameLogHistory: baseApiURL + 'User/resetAccountNameLogHistory',

  getPartialPaymentDenialLogs:
    baseApiURL + 'PartialPayment/PartialPaymentDenialLogHistory',
  airBooking_API_ExportExcell: baseApiURL + 'report/AirBookingApiExportExcell',
  airBookingB2B_ExcellExport: baseApiURL + 'report/AirBooking_B2B_ExcelExport',
  haltAgent_ExcellExport: baseApiURL + 'report/HaltAgent-excel',
  bookingFailReportExcel: baseApiURL + 'report/GetBookingFailureReportsExport',
  ticketFailReportExcel: baseApiURL + 'report/GetTicketFailureReportsExport',
  addTicketFailureComment: baseApiURL + 'report/AddTicketFailureComment',
  getTicketFailureComment: baseApiURL + 'report/GetTicketFailureComment',
  getSuspiciousActivityList:
    baseApiURL + 'PasswordRecovery/getSuspiciousActivityList',
  getSuspiciousActivityList_OTP:
    baseApiURL + 'PasswordRecovery/getSuspiciousActivity_ListTryWithOTP',
  AdminInfoDropdownList: baseApiURL + 'dropdown/AdminInfoDropdownList',

  addCategoryB2BCustomization:
    baseApiURL + 'B2BCustomizationCategory/AddCategory',
  updateCategoryB2BCustomization:
    baseApiURL + 'B2BCustomizationCategory/UpdateCategory',
  deleteCategoryB2BCustomization:
    baseApiURL + 'B2BCustomizationCategory/DeleteCategory',
  getCategoryListByLanguage:
    baseApiURL + 'B2BCustomizationCategory/GetCategoryListByLanguage',
  getPaginatedCategoryList:
    baseApiURL + 'B2BCustomizationCategory/GetPaginatedCategoryList',

  getCountryList: baseApiURL + 'country/getCountryList',
  getDropDownCountryList: baseApiURL + 'country/getDropDownCountryList',
  createCountry: baseApiURL + 'country/createCountry',
  updateCountry: baseApiURL + 'country/updateCountry',
  deleteCountry: baseApiURL + 'country/deleteCountry',
  dropdownCityListbyCountryId:
    baseApiURL + 'country/DropdownCityListbyCountryId',
  getCityList: baseApiURL + 'country/getCityList',
  addCity: baseApiURL + 'country/AddCity',
  updateCity: baseApiURL + 'country/updateCity',
  deleteCity: baseApiURL + 'country/deleteCity',
  getCountryLogHistory: baseApiURL + 'country/getCountryLogHistory',
  getCityLogHistory: baseApiURL + 'country/cityLogHistory',
  knowBeforeYouGo: baseApiURL + 'KnowBeforeYouGoInfo',
  knowBeforeYouGoList: baseApiURL + 'KnowBeforeYouGoInfo/GetAll',
  deleteKnowBeforeYouGo: baseApiURL + 'KnowBeforeYouGoInfo/delete',
  KnowBeforeYouGoListHistory:
    baseApiURL + 'KnowBeforeYouGoInfo/GetKnowBeforeYouGoHistory',

  latLongGetGlobalConfig: baseApiURL + 'LatLong/GetGlobalSettings',
  latLongSetGlobalConfig: baseApiURL + 'LatLong/SetGlobalSettings',
  latLongGetUserConfig: baseApiURL + 'LatLong/GetSettings',
  latLongSetUserConfig: baseApiURL + 'LatLong/SetSettings',

  duplicatePassengerList: baseApiURL + 'report/GetDuplicatePassengerNameList',
  duplicatePassengerListExcel:
    baseApiURL + 'report/GetDuplicatePassengerNameListExcel',
  passengerDocumentList: baseApiURL + 'report/GetPassengerDocumentInfo',

  getActivePaymentGateway:
    baseApiURL + 'PaymentGateway/GetActivePaymentGateway',
  paymentGatewayStatusV2: baseApiURL + 'paymentgateway/statusV2',
  paymentGatewayUpdateV2:
    baseApiURL + 'paymentgateway/UpdatePaymentGatewayData',
  getPaymentGatewayV2Log: baseApiURL + 'paymentgateway/getpaymentgatewayv2logs',

  getTicketVoidRequestList: baseApiURL + 'TicketInfo/GetVoidTicketRequests',
  getTicketReissueRequestList:
    baseApiURL + 'TicketInfo/GetReissuedTicketRequests',

  CustomagentinfoDrpodownList_SalseReportAPI:
    baseApiURL + 'dropdown/agentsForSalseReportApi',
  getOpeningBalanceForSingleAgentOrPNR:
    baseApiURL + 'TicketReletedReport/get-opening-balance',
  allTaxes: baseApiURL + 'TaxType/all',
  allTaxesImport: baseApiURL + 'TaxType/allimport',
  shiftAgentsToAnotherManager:
    baseApiURL + 'AgentInfo/ShiftAgentsToAnotherManager',
  getLastTicketingTime: baseApiURL + 'pnr',
  updateLastTicketingTime:
    baseApiURL + 'BookAdmin/UpdateLastTicketTimeByUniqueId',

  addFlightNumberWiseMarkupComission:
    baseApiURL + 'DynamicMarkup/AddFlightNumberWiseMarkupComission',
  updateFlightNumberWiseMarkupComission:
    baseApiURL + 'DynamicMarkup/UpdateFlightNumberWiseMarkupComission',
  deketeFlightNumberWiseMarkupComissionConfig:
    baseApiURL + 'DynamicMarkup/DeketeFlightNumberWiseMarkupComissionConfig',
  flightNumberWiseMarkupComissionConfigList:
    baseApiURL + 'DynamicMarkup/GetFlightNumberWiseMarkupComissionConfigList',
  flightNumberWiseMarkupComissionConfigHistoryList:
    baseApiURL +
    'DynamicMarkup/GetFlightNumberWiseMarkupComissionConfigHistoryList',
  agentinfoListExcelDownload:
    baseApiURL + 'agentinfo/AgentoInfo_AllStatus_Excel_Download',

  GroupFareList: baseApiURL + 'GroupFare/get-flights',
  CreateGroupFare: baseApiURL + 'GroupFare/add-flight',
  UpdateGroupFare: baseApiURL + 'GroupFare/update-flight',
  DeleteGroupFare: baseApiURL + 'GroupFare/delete-flight',
  GetGroupFarePassengers: baseApiURL + 'GroupFare/get-flightPassengerInfo',
  CreateGroupFarePassengers: baseApiURL + 'GroupFare/add-flightPassengerInfo',
  UpdateGroupFarePassengers:
    baseApiURL + 'GroupFare/update-flightPassengerInfo',
  DeleteGroupFarePassengers:
    baseApiURL + 'GroupFare/delete-flightPassengerInfo',
  GetGroupFareFlightLog: baseApiURL + 'GroupFare/get-group-fare-flight-log',
  GetIsDomesticPassenger: baseApiURL + 'GroupFare/isGroupFareDomesticPassenger',
  TicketrefundCharge_ExcelExport:
    baseApiURL + 'refundreport/GetTicketRefundCharge_Excel',
  TicketrefundInProcess_ExcelExport:
    baseApiURL + 'refundreport/GetTicketRefundInProcess_Excel',
  TicketrefundRequested_ExcelExport:
    baseApiURL + 'refundreport/GetTicketRefundRequest_Excel',
  airBookingB2B_Manual_ExcellExport:
    baseApiURL + 'report/AirBooking_B2B_Manual_ExcelExport',
  InactiveAgentList: baseApiURL + 'agentinfo/GetInactiveAgent',
  Excel_InactiveAgentList: baseApiURL + 'agentinfo/Excel_InactiveAgent',
  flight_searchlog_v2_excel:
    baseApiURL + 'AgentHistory/flight_searchlog_v2_excel',
  fileUploadForB2BUser:
    baseApiURL + 'User/UploadB2BRegistrationFileForProfileEdit',
  fileUploadForB2BUserHistory:
    baseApiURL + 'User/B2BRegistrationFileUploadHistory',

  airline_cabin_class_rbd_entry:
    baseApiURL + 'CabinClass/AddAirlineCabinClassRbd',
  airline_cabin_class_rbd_getAllAsFile: baseApiURL + 'CabinClass/GetAllAsFile',
  airline_cabin_class_rbd_getAll: baseApiURL + 'CabinClass/GetAll',
  airline_cabin_class_rbd_delete:
    baseApiURL + 'CabinClass/DeleteAirlineCabinClassRbd',
  airline_cabin_class_rbd_history: baseApiURL + 'CabinClass/GetHistory',

  getApiWisePassengerList: baseApiURL + 'Report/api-wise-passenger-report',
  getApiWisePassengerExcel:
    baseApiURL + 'Report/api-wise-passenger-report-excel',

  uploadGroupFarePassengerFile: baseApiURL + 'GroupFare/upload-passenger-file',

  getActivityLogs: baseApiURL + 'ActivityLog/get-activity-logs',

  GetFlightTypebyOAirportAndDAirport:
    baseApiURL + 'Airport/GetFlightTypebyOAirportAndDAirport',
  ImportPnr_GetPartialPaymentInfo_For_Agent:
    baseApiURL + 'PartialPayment/ImportPnr_GetPartialPaymentInfo_For_Agent',

  GetGroupFareSampleExcelInfo: baseApiURL + 'GroupFare/get-sample-excel-file',
  InsertGroupFareSampleExcelInfo:
    baseApiURL + 'GroupFare/add-sample-excel-file',
  UploadGroupFareSampleExcelFile:
    baseApiURL + 'GroupFare/upload-sample-excel-file',

  GetGroupFareFlightById: baseApiURL + 'GroupFare/get-flight',

  saveWhiteListIp: baseApiURL + 'WhiteListedIp/Add',
  toggleUserIpWhiteListSetting: baseApiURL + 'WhiteListedIp/ToggleWhiteList',
  getWhiteListIpByUserId: baseApiURL + 'WhiteListedIp/GetByUserId',
  deleteWhiteListIp: baseApiURL + 'WhiteListedIp/DeleteIp',

  groupFareHoldSeats: baseApiURL + 'GroupFare/reserve-seats',
  groupFareBookings: baseApiURL + 'GroupFare/get-bookings',
  groupFareBookingExcel: baseApiURL + 'GroupFare/get-booking-excel',
  updateGroupFareBooking: baseApiURL + 'GroupFare/update-booking',
  uploadGroupFarePassengerExcel:
    baseApiURL + 'GroupFare/upload-passenger-excel',

  activityLogUserDropdown: baseApiURL + 'dropdown/activity-log-users',
  getListSuppressedDestinations:
    baseApiURL + 'SuppressedDestinationsEmail/GetListSuppressedDestinations',
  deleteFromSuppressedDestinations:
    baseApiURL +
    'SuppressedDestinationsEmail/DeleteFromListSuppressedDestinations',
  deleteUserMailFromSuppressedDestinations:
    baseApiURL +
    'SuppressedDestinationsEmail/DeleteUserEmailFromListSuppressedDestinations',
  reconciliationFileUpload: baseApiURL + 'Reconciliation/UploadFile',
  reconciliationFileExtractStep1:
    baseApiURL + 'Reconciliation/ReconciliationFileExtract_Step1',
  uploadReconciliationFileExtractStep1:
    baseApiURL + 'Reconciliation/Upload_ReconciliationFileExtract_Step1',
  checkPortalMismatchData:
    baseApiURL + 'Reconciliation/PortalMisMatchedTicketStore',
  checkSupplierMismatchData:
    baseApiURL + 'Reconciliation/SupplierMisMatchedTicketStore',
  viewPortalMismatchData:
    baseApiURL + 'Reconciliation/ViewPortalMisMatchedTicketStore',
  viewSupplierMismatchData:
    baseApiURL + 'Reconciliation/ViewSupplierMisMatchedTicketStore',
  resolveMismatchData: baseApiURL + 'Reconciliation/ResolveMisMatchedTicket',
  resolveSupplierMismatchData:
    baseApiURL + 'Reconciliation/ResolveSupplierMisMatchedTicket',
  reconciliateMissingData:
    baseApiURL + 'Reconciliation/ReconciliateMissingData',
  reconciliationConfirm: baseApiURL + 'Reconciliation/ReconciliationConfirm',
  getReconciliationConfirmData:
    baseApiURL + 'Reconciliation/GetReconciliationConfirmData',

  getReconciliationConfirmDataExport:
    baseApiURL + 'Reconciliation/GetReconciliationConfirmData-Export',

  getDateWiseReconciliationStatus:
    baseApiURL + 'Reconciliation/GetDateWiseReconciliationStatus',

  reconciliationExtractedFileExport:
    baseApiURL + 'Reconciliation/ExtractedFileExport',
  reconciliationMarkupLogHistory:
    baseApiURL + 'Reconciliation/GetSuspiciousReconciliationLog',
  verify2FADisableOTP: baseApiURL + '_2fa/VerifyDisable2FA',
  user2FaInfo: baseApiURL + '_2FA/GetUser2FAInfoById',

  getOtpLockedTickets: baseApiURL + 'TicketOTP/getOtpLockedTickets',
  unlockOtpLockedTicket: baseApiURL + 'TicketOTP/unlockOtpLockedTicket',
  getTicketOtpUnlockHistory: baseApiURL + 'TicketOTP/ticketOtpUnlockHistory',
  getAuthorizedEmailsForUnlockTicketOtp:
    baseApiURL + 'TicketOTP/authorizedForUnlockTicketOtp',
  getTicketOtpInfoById: baseApiURL + 'TicketOTP/ticketOtpInfoById',
  unlockUser2FAInfoById: baseApiURL + '_2FA/unlockUser2FAInfoById',
  getUser2FaLockHistory: baseApiURL + '_2FA/user2FaLockHistory',
  noteList: baseApiURL + 'DynamicNote/GetAllPaginatedDynamicNotes',
  noteEntry: baseApiURL + 'DynamicNote',
  deleteNote: baseApiURL + 'DynamicNote/delete',
  updateNote: baseApiURL + 'DynamicNote',
  updateTicketInfo: baseApiURL + 'Report/UpdateTicketInfo',
  getTicketUpdateHistoryByBookingIdAndReissueNo:
    baseApiURL + 'Report/GetTicketUpdateHistoryByBookingIdAndReissueNo',

  groupfarePartialPaymentEligibilityCheck:
    baseApiURL + 'GroupFare/check-partial-payment-eligibility',

  adminPinCheck: baseApiURL + 'AdminPin/check-admin-pin',

  activityAirportByCountryOptimized:
    baseApiURL + 'dropdown/AirportsByCountriesOptimized',
  flightExchangeRuleEntry: baseApiURL + 'FlightExchange/AddRule',
  flightExchangeRuleList: baseApiURL + 'FlightExchange/GetAllRule',
  flightExchangeRuleToggle:
    baseApiURL + 'FlightExchange/ToggleFlightExchangeRule',
  flightExchangeRulesDelete:
    baseApiURL + 'FlightExchange/DeleteFlightExchangeRule',
  flightExchangeRulesHistory: baseApiURL + 'FlightExchange/GetHistory',
  flightExchangeRefundRequestList:
    baseApiURL + 'FlightExchange/GetAllRefundRequest',
  flightExchangeRefundRequestReject:
    baseApiURL + 'FlightExchange/RejectRefundRequest',
  flightExchangeGetRefundQuotationBasicInfo:
    baseApiURL + 'FlightExchange/GetBasicInfoFroQuotation',
  flightExchangeSaveRefundQuotation:
    baseApiURL + 'FlightExchange/SaveRefundQuotation',
  flightExchangeGetAllQuotation: baseApiURL + 'FlightExchange/GetAllQuotation',
  flightExchangeGetBasicDataForRefundRequest:
    baseApiURL + 'FlightExchange/GetBasicInfoFroRefundRequest',
  flightExchangeGetDataForQuotationView:
    baseApiURL + 'FlightExchange/GetDataForQuotationView',
  flightExchangeMakeQuotationRefunded:
    baseApiURL + 'FlightExchange/MakeQuotationRefunded',
  flightExchangeAdjustQuotationRefund:
    baseApiURL + 'FlightExchange/AdjustQuotationRefund',
  flightExchangeAutoManualEntry:
    baseApiURL +
    'FlightExchangeAutoManualConfig/AddFlightExchangeAutoManualConfig',
  flightExchangeAutoManualGetall:
    baseApiURL + 'FlightExchangeAutoManualConfig/GetAllAutoManualConfig',
  flightExchangeAutoManualGetHistory:
    baseApiURL + 'FlightExchangeAutoManualConfig/GetHistory',
  flightExchangeAutoManualDeleteById:
    baseApiURL +
    'FlightExchangeAutoManualConfig/DeleteFlightExchangeAutoManualConfig',
  flightExchangeRejectQuotation:
    baseApiURL + 'FlightExchange/RejectRefundQuotation',
  flightExchangeAutoManualToggle:
    baseApiURL +
    'FlightExchangeAutoManualConfig/ToggleFlightExchangeAutoManualConfig',
  flightExchangeRuleById: baseApiURL + 'FlightExchange/GetExchangeRuleByid',
  flightExchangeQuotationHistoryByTicketId:
    baseApiURL + 'FlightExchangeAutoManualConfig/GetHistoryByTicketid',
  flightExchangeRefundReport: baseApiURL + 'FlightExchange/GetAutoRefundReport',
  flightExchangeRefundReportDownload:
    baseApiURL + 'FlightExchange/AutoRefundReportsExport',
  flightExchangeReissueQuotationGetAll:
    baseApiURL + 'FlightExchangeReissue/GetAllReissueQuotation',
  flightExchangeGetBasicDataForVoidRequest:
    baseApiURL + 'FlightExchangeVoid/GetBasicInfoForVoidRequest',
  flightExchangeVoidRequestList:
    baseApiURL + 'FlightExchangeVoid/GetAllVoidRequest',
  flightExchangeVoidRequestReject:
    baseApiURL + 'FlightExchangeVoid/RejectVoidRequest',
  flightExchangeGetAllVoidQuotation:
    baseApiURL + 'FlightExchangeVoid/GetAllQuotation',
  flightExchangeGetVoidQuotationBasicInfo:
    baseApiURL + 'FlightExchangeVoid/GetBasicInfoForVoidQuotation',
  flightExchangeSaveVoidQuotation:
    baseApiURL + 'FlightExchangeVoid/SaveVoidQuotation',
  flightExchangeRejectVoidQuotation:
    baseApiURL + 'FlightExchangeVoid/RejectVoidQuotation',
  flightExchangeVoidGetDataForQuotationView:
    baseApiURL + 'FlightExchangeVoid/GetDataForQuotationView',
  flightExchangeMakeQuotationVoided:
    baseApiURL + 'FlightExchangeVoid/MakeQuotationVoided',
  flightExchangeAdjustQuotationVoid:
    baseApiURL + 'FlightExchangeVoid/AdjustQuotationVoid',
  flightExchangeVoidReport:
    baseApiURL + 'FlightExchangeVoid/GetAutoVoidReportData',
  flightExchangeVoidReportDownload:
    baseApiURL + 'FlightExchangeVoid/AutoVoidReportsExport',
  topupRequestStatusChange:
    baseApiURL + 'AgentBalance/ChangeTopUpRequestStatus',
  TopUpRequestLogHistory: baseApiURL + 'AgentBalance/TopUpRequestLogHistory',
  approveAgentBalance_V2: baseApiURL + 'AgentBalance/Approve_v2',
  approveStep1AgentBalance: baseApiURL + 'AgentBalance/TopUpStep1Approval',
  agentbalanceList_V2: baseApiURL + 'AgentBalance/GetTopUpRequestList',
  agentbalanceList_Online_Deposit:
    baseApiURL + 'AgentBalance/GetOnlineTopUpRequest',
  agentbalanceList_Reconciliation:
    baseApiURL + 'AgentBalance/GetReconciliationTopUpRequestList',
  reconciliation_topup_details:
    baseApiURL + 'AgentBalance/GetReconciliationTopUpMismatchDetails',
  agentbalanceListExport_V2:
    baseApiURL + 'AgentBalance/GetTopUpRequestListExport',
  flightExchangeReissueRequestList:
    baseApiURL + 'FlightExchangeReissue/GetAllReissueRequest',
  flightExchangeReissueRequestReject:
    baseApiURL + 'FlightExchangeReissue/RejectReissueRequest',
  flightExchangeReissueQuotationHistoryByTicketId:
    baseApiURL + 'FlightExchangeAutoManualConfig/GetHistoryByTicketid',
  flightExchangeGetReissueQuotationBasicInfo:
    baseApiURL + 'FlightExchangeReissue/GetBasicInfoForReissueQuotation',
  flightExchangeGetBasicInfoForTicketReissue:
    baseApiURL + 'FlightExchangeReissue/GetBasicInfoForTicketReissue',
  flightExchangeTicketReissueEntry:
    baseApiURL + 'FlightExchangeReissue/TicketReissueEntry',
  flightExchangeSaveReissueQuotation:
    baseApiURL + 'FlightExchangeReissue/SaveReissueQuotation',
  flightExchangeRejectReissueQuotation:
    baseApiURL + 'FlightExchangeReissue/ReissueQuotationRejectByAdmin',
  flightExchangeGetDataForReissueQuotationView:
    baseApiURL + 'FlightExchangeReissue/GetDataForReissueQuotationView',

  flightExchangeGetReissueQuotationPriceDifference:
    baseApiURL + 'FlightExchangeReissue/GetPriceDifference',
  onlineDepositListExport:
    baseApiURL + 'AgentBalance/GetOnlineTopUpRequestListExport',
  topupRequestApproval: baseApiURL + 'AgentBalance/GetTopUpRequestApprovalList',
  topupRequestApprovalExport:
    baseApiURL + 'AgentBalance/ExportTopUpRequestApprovalList',

  flightExchangeReissueReport:
    baseApiURL + 'FlightExchangeReissue/GetReissueReport',
  flightExchangeReissueReportDownload:
    baseApiURL + 'FlightExchangeReissue/ReissueReportsExport',

  findUserInfoByEmail: baseApiURL + 'user/find-user',
  upcomingCancellationList: baseApiURL + 'BookingCancellation/GetList',
  upcomingCancellationLogList: baseApiURL + 'BookingCancellation/GetActionLogs',
  upcomingCancellationDelete: baseApiURL + 'BookingCancellation/Delete',
  upcomingCancellationListSync:
    baseApiURL + 'BookingCancellation/Sync-With-BCS',
  voidAutoManualLog:
    baseApiURL + 'FlightExchangeVoid/GetAllVoidAutoManualReasonLog',
  autoManualLogList:
    baseApiURL + 'FlightExchange/GetAllRefundAutoManualReasonLog',
  getGroupFareBookingWisePassengerExcel:
    baseApiURL + 'GroupFare/get-booking-wise-passenger-excel',
  getGroupFareFlightWisePassengerExcel:
    baseApiURL + 'GroupFare/get-flight-wise-passenger-excel',

  getReconciliationPnrDetails:
    baseApiURL + 'Reconciliation/GetReconciliationPnrDetails',
  reconciliationAutoResolveByPnr:
    baseApiURL + 'Reconciliation/AutoResolveByPnr',
  resolvePortalReconciliationFindingsListById:
    baseApiURL + 'Reconciliation/ResolvePortalFindingsListById',
  manualResolveTicket: baseApiURL + 'Reconciliation/ManualResolveTicket',
  manualResolveRefund: baseApiURL + 'Reconciliation/ManualResolveRefund',
  checkReconciliationStep1:
    baseApiURL + 'Reconciliation/CheckReconciliationStep1',
  allowForReconciliation: baseApiURL + 'Reconciliation/AllowForReconciliation',
  toggleUserArchive: baseApiURL + 'user/toggle-user-archive',
  ResolveMissingBSPTickets: baseApiURL + 'Reconciliation/ResolveMissingBSPTicketsAsync',
  UploadAuditReconciliationReport: baseApiURL + 'Reconciliation/UploadAuditReconciliationReport',
  auditComparisonWithRecon: baseApiURL + 'Reconciliation/CompareAuditAndReconciliationReports',
  findingBSPMTicketData: baseApiURL + 'Reconciliation/ViewFindingBSPMTicketData',
  AuditComparisonWithReconDownload: baseApiURL + 'Reconciliation/AuditConparisonFileExport'
};
