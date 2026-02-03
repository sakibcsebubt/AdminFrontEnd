export class EmailTemplate {
    id:number;
    emailTypeId: number;
    name: string;
    code: string;
    subject:string;
    body:string;
    ccEmails:string;
    sender:string;
    isActive:string;
    isSecuritySensitive: string;
}