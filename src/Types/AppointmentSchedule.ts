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


  export interface AppointmentStateType {
    NEW_APPOINTMENT: Schedule[];
    UPCOMING_APPOINTMENT: Schedule[];
    ONGOING_APPOINTMENT: Schedule[];
}