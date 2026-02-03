import { ActivityLogDetail } from "./activity-log-detail.model";

export interface ActivityLog {
    operationDate: Date;
    activityLogDetails: ActivityLogDetail[];
}