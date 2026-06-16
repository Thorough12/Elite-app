import { CarePlan, pagination } from "./CommonTypes";

export interface ScheduleDay {
  date: string;         // e.g. "2025-01-01"
  day: string;          // e.g. "Wednesday"
  start_time: string;   // e.g. "14:00:00"
  end_time: string;     // e.g. "15:00:00"
}

export interface Schedule {
  id: string;
  caregiver_name: string;
  client_name: string;
  service_type: string;
  start_date: string;
  end_date: string;
  status: string;
  schedule_days: ScheduleDay[];
  schedule_days_total: number;
  page: number | null;
  page_size: number | null;
  address: string;
  caregiver_photo: string;
  client_photo: string;
  client_description?: string;
  caregiver_description?: string;
  type?: "Recurring Schedule" | "Fixed Schedule";
}

export interface Pagination {
  page: number;
  page_size: number;
  total_pages: number;
  total_items: number;
}

export interface ScheduleData {
  schedules: Schedule[];
  pagination: Pagination;
}

export interface ScheduleResponse {
  sucess: boolean;
  message: string;
  data: ScheduleData;
}

export interface AttendanceEntryBasic {
  date: string;
  is_present: boolean;
}

export interface AttendanceEntryDetailed extends AttendanceEntryBasic {
  id: string;
  checkin: string;
  checkout: string;
  schedule_in_time: string | null;
  schedule_out_time: string | null;
  total_assigned_hour: number;
  total_hour: number;
  caregiver_name: string;
  member_name: string;
  is_late: boolean;
  late_count: number;
  missing_count: number;
}

export type AttendanceEntry = AttendanceEntryBasic | AttendanceEntryDetailed;

export interface CareplanEntry {
  id: string;
  careplan_id: string;
  careplan_name: string;
  schedule_id: string;
  is_completed: boolean;
  completed_at: string | null;
}
export interface EvvData {
  attendance: AttendanceEntry[];
  careplan: CareplanEntry[];
}

export interface EvvResponse {
  sucess: boolean;
  message: string;
  data: EvvData[];
}

export interface AppointmentStateType {
  NEW_APPOINTMENT: {
    schedules: Schedule[],
    pagination: pagination
  };
  UPCOMING_APPOINTMENT: {
    schedules: Schedule[],
    pagination: pagination
  };
  ONGOING_APPOINTMENT: {
    schedules: Schedule[],
    pagination: pagination
  };
  APPOINTMENT_DETAILS: ScheduleDetailsStateType;
  COMPLETED_APPOINTMENT: {
    schedules: Schedule[],
    pagination: pagination
  },
  EMERGENCY_APPOINTMENT: {
    schedules: Schedule[],
    pagination: pagination
  },
  OPEN_APPOINTMENT: {
    schedules: Schedule[],
    pagination: pagination
  },
  APPOINTMENT_ID: string;
  EVV_DATA: {
    evvListData: EvvData[],
    start_date: string,
    end_date: string
  }
}

export interface ScheduleDetails {
  id: string;
  caregiver_name: string;
  caregiver_photo: string | null;
  client_name: string;
  client_photo: string | null;
  residence_status: string;
  service_type: string;
  start_date: string;
  end_date: string;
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
  page: number;
  page_size: number;
  caregiver_phone: string;
  client_phone: string;
  caregiver_rate_per_hour: string;
  special_notes: string;
  schedule_careplan: CarePlan[]
  notes: VoiceNote[]
  type?: "Fixed Schedule" | "Recurring Schedule";
}

export interface ScheduleDetailsResponse {
  success: boolean;
  message: string;
  data: ScheduleDetailsStateType;
}

export interface ScheduleDetailsStateType {
  schedule: ScheduleDetails;
  care_plan: any[];
}
export interface VoiceNote {
  id: string;
  schedule_id: string;
  title: string;
  voice_note_text: string;
  voice_note_url: string | null;
}

export interface ApiCheckinResponse {
  checkin: string;
  checkin_id: string;
  is_logged_in: boolean;
  schedule_id: string;
}