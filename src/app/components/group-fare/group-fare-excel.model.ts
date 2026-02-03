export interface GroupFareSampleExcel {
    id: number;
    excelFileName: string;
    uploadedBy: number | null;
    uploadDate: Date | null;
    remarks: string | null;
    isActive: boolean | null;
    isExcelS3: boolean | null;
    uploadedByName: string | null;
    uploadedByEmail: string | null;
}