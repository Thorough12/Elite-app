import { ScheduleDay } from "./AppointmentSchedule";
import { pagination } from "./CommonTypes";

export interface MyEmergencyDetails {
    id: string;

    caregiver_id: string | null;
    caregiver_name: string | null;
    caregiver_userid: string | null;
    caregiver_photo: string | null;
    caregiver_phone: string | null;
    caregiver_rate_per_hour: number | null;
    caregiver_description: string | null;

    client_id: string;
    client_userid: string;
    client_name: string;
    client_photo: string;
    client_phone: string;
    client_description: string;
    client_gender: string;
    client_dob: string; // ISO date (e.g., "1948-01-01")

    residence_status: string;
    special_note: string | null;
    service_type: string;

    start_date: string; // ISO date
    end_date: string;   // ISO date

    address: string;
    state: string;
    city: string;
    zipcode: string;
    country: string;

    lat: number;
    lon: number;

    status: string;

    schedule_days: ScheduleDay[];
    schedule_days_total: number;

    page: number | null;
    page_size: number | null;

    created_at: string; // ISO datetime
    updated_at: string; // ISO datetime

    schedule_careplan: any[];
    notes: any[];

    is_schedule_today: boolean;
    is_checkin: boolean;
    checkin_id: string | null;
    checkin: any | null;
}


export interface MyEmergencyContent {
    emergency: [],
    pagination: pagination
}

export interface MyEmergencyResponse {
    sucess: boolean;
    message: string;
    data: MyEmergencyContent;
}