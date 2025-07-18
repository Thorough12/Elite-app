import { pagination } from "./CommonTypes"
import { FormSubmission, Pagination } from "./ComplainsFormType";

export interface NotificationSliceType {
    NOTIFICATION:NofificationDetails,
    NEW_NOTIFICATION:boolean,
    COMPLIANCE_FORM_LIST:{
        form_submission: FormSubmission[];
        pagination: Pagination;
      },
      COMPLIANCE_FORM_DETAILS:FormSubmission

}

export interface NofificationDetails {
    notifications:Notification[]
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
  }
  