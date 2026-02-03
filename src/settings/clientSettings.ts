import { client } from './client';

export class ClientSettings {
  client: client = new client();

  getClientInfo() {
    const obj = this.getTripLoverInfo();
    // const obj = this.getTripLoverDubaiInfo();
    // const obj = this.getFirstTripInfo();
    // const obj = this.getTravelChampInfo();
    // const obj = this.getTakeOffInfo();
    // const obj = this.getTaketripInfo();

    obj.productionStatus = '';
    return obj;
  }

  private getFirstTripInfo() {
    const clientInfo: client = {
      logoName: 'assets/images/first_trip/firsttrip-logo.png',
      companyName: 'First Trip Ltd.',
      phonNo: '09613123123',
      email: 'support@firsttrip.com',
      address1: '39 Sharif Plaza, Kemal Ataturk',
      address2: 'Avenue, Banani, Dhaka 1213',
      address3: 'Bangladesh',
      productionStatus: '',
      faviconName: 'assets/images/first_trip/favicon.ico',
      title: 'First Trip - Admin',
      s3URL: 'https://fstuploaddocument.s3.ap-southeast-1.amazonaws.com/',
      clientCode: 'FST',
      s3LogoLink: 'https://fstuploaddocument.s3.ap-southeast-1.amazonaws.com/first_trip_logo.png',
      dateFormat: 'dd-MM-yyyy',
      timeFormat: 'HH:mm:ss',
      isApiBalance: true,
      responsiveVoiceApiKey: 't6H4RVNp',
      topUpVoiceNotification: true,
      failedNotificationSound: 2,
      successNotificationSound: 3,
      generalNotificationSound: 4,
      colorTheme: '112, 62, 151',
      logoutInMinuets: 30,
    };
    return clientInfo;
  }

  private getTravelChampInfo() {
    const clientInfo: client = {
      logoName: 'assets/images/travel_champ/travelchamp-logo.png',
      companyName: 'Travelchamp.',
      phonNo: '01322819380',
      email: 'info@travelchamp.com',
      address1: '39 Sharif Plaza, Kemal Ataturk',
      address2: 'Avenue, Banani, Dhaka 1213',
      address3: 'Bangladesh',
      productionStatus: '',
      faviconName: 'assets/images/travel_champ/favicon.ico',
      title: 'Travelchamp - Admin',
      s3URL: 'https://tcluploaddocument.s3.ap-southeast-1.amazonaws.com/',
      clientCode: 'FST',
      s3LogoLink: 'https://tcluploaddocument.s3.ap-southeast-1.amazonaws.com/logo/logo.png',
      dateFormat: 'dd-MM-yyyy ',
      timeFormat: 'HH:mm:ss',
      isApiBalance: true,
      responsiveVoiceApiKey: '1rwNAhhC',
      topUpVoiceNotification: true,
      failedNotificationSound: 2,
      successNotificationSound: 3,
      generalNotificationSound: 4,
      colorTheme: '6, 139, 159',
      logoutInMinuets: 30,
    };
    return clientInfo;
  }

  private getTripLoverInfo() {
    const clientInfo: client = {
      logoName: 'assets/images/triplover/triplover-logo.png',
      companyName: 'Triplover Limited.',
      phonNo: '+97143375728',
      email: 'support@triplover.com',
      address1: '39 Sharif Plaza, Kemal Ataturk',
      address2: 'Avenue, Banani, Dhaka 1213',
      address3: 'Bangladesh',
      productionStatus: '',
      faviconName: 'assets/images/triplover/favicon.ico',
      title: 'Triplover - Admin',
      s3URL: 'https://tlluploaddocument.s3.ap-southeast-1.amazonaws.com/',
      clientCode: 'TLL',
      s3LogoLink: 'https://fstuploaddocument.s3.ap-southeast-1.amazonaws.com/triplover-logo.jpg',
      dateFormat: 'dd-MM-yyyy ',
      timeFormat: 'HH:mm:ss',
      isApiBalance: false,
      responsiveVoiceApiKey: 'BTjjhNAi',
      topUpVoiceNotification: true,
      failedNotificationSound: 2,
      successNotificationSound: 3,
      generalNotificationSound: 4,
      colorTheme: '112, 62, 151',
      logoutInMinuets: 30,
    };
    clientInfo.productionStatus = '';
    return clientInfo;
  }

  private getTripLoverDubaiInfo() {
    const clientInfo: client = {
      logoName: 'assets/images/triplover_dubai/triplover-logo-dubai.png',
      companyName: 'Triplover Limited L.L.C.',
      phonNo: '+97143375728',
      email: 'support@triplover.ae',
      address1: 'Al Muhairi 113-127',
      address2: 'Al Dhagaya, Deira, Dubai',
      address3: 'United Arab Emirates',
      productionStatus: '',
      faviconName: 'assets/images/triplover_dubai/favicon.ico',
      title: 'Triplover L.L.C. - Admin',
      s3URL: 'https://tlluploaddocument.s3.ap-southeast-1.amazonaws.com/',
      clientCode: 'TLL',
      s3LogoLink: 'https://tlluploaddocument.s3.ap-southeast-1.amazonaws.com/638015263330053653test74152.png',
      dateFormat: 'dd-MM-yyyy ',
      timeFormat: 'HH:mm:ss',
      isApiBalance: false,
      responsiveVoiceApiKey: 'tOyA0usV',
      topUpVoiceNotification: false,
      failedNotificationSound: 1,
      successNotificationSound: 1,
      generalNotificationSound: 1,
      colorTheme: '112, 62, 151',
      logoutInMinuets: 30,
    };
    return clientInfo;
  }

  private getTakeOffInfo() {
    const clientInfo: client = {
      logoName: 'assets/images/takeoff/takeoff-logo.png',
      companyName: 'Takeoff Travels.',
      phonNo: '09613345345',
      email: 'support@takeofftravels.com',
      address1: '4th Floor, House #39, Kemal Ataturk',
      address2: 'Banani, Dhaka 1213',
      address3: 'Bangladesh',
      productionStatus: '',
      faviconName: 'assets/images/takeoff/favicon.ico',
      title: 'Takeoff - Admin',
      s3URL: 'https://totuploaddocument.s3.ap-southeast-1.amazonaws.com/',
      clientCode: 'TOT',
      s3LogoLink: 'https://totuploaddocument.s3.ap-southeast-1.amazonaws.com/first_trip_logo.png',
      dateFormat: 'dd-MM-yyyy',
      timeFormat: 'HH:mm:ss',
      isApiBalance: true,
      responsiveVoiceApiKey: 't6H4RVNp',
      topUpVoiceNotification: true,
      failedNotificationSound: 2,
      successNotificationSound: 3,
      generalNotificationSound: 4,
      colorTheme: '112, 62, 151',
      logoutInMinuets: 120,
    };
    return clientInfo;
  }

  private getTaketripInfo() {
    const clientInfo: client = {
      logoName: 'assets/images/taketrip/taketrip-logo.svg',
      companyName: 'Taketrip Travels.',
      phonNo: '09647556677',
      email: 'support@taketriptravels.com',
      address1: '3rd floor, Arif Plaza, 41, Kemal Ataturk Avenue',
      address2: 'Banani, Dhaka 1213',
      address3: 'Bangladesh',
      productionStatus: '',
      faviconName: 'assets/images/taketrip/favicon.ico',
      title: 'Taketrip - Admin',
      s3URL: 'https://ttluploaddocument.s3.ap-southeast-1.amazonaws.com/',
      clientCode: 'TTL',
      s3LogoLink: 'https://ttluploaddocument.s3.ap-southeast-1.amazonaws.com/first_trip_logo.png',
      dateFormat: 'dd-MM-yyyy',
      timeFormat: 'HH:mm:ss',
      isApiBalance: true,
      responsiveVoiceApiKey: 't6H4RVNp',
      topUpVoiceNotification: true,
      failedNotificationSound: 2,
      successNotificationSound: 3,
      generalNotificationSound: 4,
      colorTheme: '112, 62, 151',
      logoutInMinuets: 30,
    };
    return clientInfo;
  }
}
