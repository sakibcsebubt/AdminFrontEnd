export interface GroupFareFlight {
    id: number | null;
    flightDate: Date | null;
    price: number | null;
    noOfSeatAvailable: number;
    pnr: string | null;
    timeOutInSeconds: number | null;
    isEnabled: boolean;
    // lastPassengerInsertionTime: Date;
    lastPassengerInsertionTimeHours: Date;
    lastPassengerInsertionTimeMinutes: Date;
    prettyId: string;
    platingCarrier: string | null;
    actualTotalSeats: number | null;
    totalSeats: number;
}