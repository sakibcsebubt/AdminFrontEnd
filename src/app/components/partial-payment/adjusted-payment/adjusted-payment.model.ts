export class AdjustPaymentSearchModel {
    agentId: number;
    airlineCode: number;
    uniqueTransId: number;
    fromDate: string;
    toDate: string;

    constructor(agentId: number, airlineCode: number, uniqueTransId: number, fromDate: string, toDate: string)
    {
        this.agentId = agentId;
        this.airlineCode = airlineCode;
        this.uniqueTransId = uniqueTransId;
        this.fromDate = fromDate;
        this.toDate = toDate;
    }
}