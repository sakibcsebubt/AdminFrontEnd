export interface ActivityLogDetail {
    id: number;
    operationBy: number;
    operationTime: Date;
    oPDetails: string;
    tableName: string;
    email: string;
    fullName: string;
}