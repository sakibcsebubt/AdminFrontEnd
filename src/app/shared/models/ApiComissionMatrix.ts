export class ApiComissionMatrix {
    id:number;
    apiID: number;
    carrierCode : string
    sourceAirports : string;
    sourceAirportComission : number;
    destinationAirports: string;
    destinationAirportComission: number;
    exceptComission: number;
    isActive: boolean;
    createdDate: Date;
    modifiedDate: Date;
    modifiedBy: number;
    isRemoved: boolean = false;
}