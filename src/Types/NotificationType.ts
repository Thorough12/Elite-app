import { pagination } from "./CommonTypes"

export interface NotificationSliceType {
    NOTIFICATION:NofificationDetails,
    NEW_NOTIFICATION:boolean,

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
  