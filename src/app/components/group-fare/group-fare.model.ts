import { GroupFareFlightSegment } from "./group-fare-flight-segment.model";
import { GroupFareFlight } from "./group-fare-flight.model";

export interface GroupFare {
    groupFareFlight: GroupFareFlight;
    flightSegments: GroupFareFlightSegment[];
}