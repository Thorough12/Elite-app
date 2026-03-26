import { pagination } from "./CommonTypes"
import { FormSubmission, JobItem, Pagination } from "./ComplainsFormType";

export interface NotificationSliceType {
    NOTIFICATION: NofificationDetails,
    NEW_NOTIFICATION: boolean,
    NEW_CHAT_MESSAGE: boolean,
    ACTIVE_CHAT_ID: string,
    COMPLIANCE_FORM_LIST: {
        form_submission: FormSubmission[];
        pagination: Pagination;
    },
    COMPLIANCE_FORM_DETAILS: FormSubmission,
    UPCOMING_ASSESSMENT_LIST: AssessmentItem[];
    POST_JOB_LIST: {
        jobs: JobItem[];
        pagination: Pagination;
    },
}

export interface AssessmentResponse {
    sucess: boolean;
    message: string;
    data: AssessmentItem[]
}

export interface AssessmentItem {
    date: string;
    form_id: string;
    form_response_id: string;
    title: string;
}

export interface NofificationDetails {
    notifications: Notification[]
    pagination: pagination
}

export interface NotificationResponse {
    sucess: boolean,
    message: string,
    data: NofificationDetails
}

export interface Notification {
    id: string;
    user: string;
    title: string;
    description: string;
    is_read: boolean;
    created_at: string; // ISO date string
    schedule_id?: string;
}
