export interface GroupFarePassenger {
    id: number;
    groupFareId: number;
    pnr: string;
    title: string;
    first: string;
    last: string;
    dateOfBirth: Date | null;
    passengerType: string;
    gender: string;
    email: string | null;
    phone: string;
    phoneCountryCode: string;
    cityName: string;
    documentType: string | null;
    documentNumber: string | null;
    expireDate: Date | null;
    frequentFlayerNumber: string | null;
    documentIssuingCountry: string | null;
    nationality: string;
    isRemoved: boolean;
    isLeadPax: boolean;
    agentId: number | null;
    passportCopy: string | null;
    visaCopy: string | null;
    isPassportS3: boolean | null;
    isVisaS3: boolean | null;
    isQuickPassenger: boolean;
  }