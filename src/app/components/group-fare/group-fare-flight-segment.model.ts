export interface GroupFareFlightSegment {
    id: number | null;
    groupFareId: number | null;
    airLineCode: string;
    flightType: string | null;
    transitTime: string | null;
    baggage: string | null;
    meal: boolean | null;
    baggageInfo: string | null;
    departure: Date;
    arrival: Date;
    origin: string | null;
    destination: string | null;
    travelTime: string;
    isRemoved: boolean;
    journeyType: string | null;
    groupName: string;
    serialNo: number;
}