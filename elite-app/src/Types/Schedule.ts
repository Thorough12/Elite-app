export type ScheduleDay = {
    start_time: string; // e.g., "14:00"
    end_time: string;   // e.g., "15:00"
  };
  
  export type ScheduleDaysMap = {
    monday?: ScheduleDay;
    tuesday?: ScheduleDay;
    wednesday?: ScheduleDay;
    thursday?: ScheduleDay;
    friday?: ScheduleDay;
    saturday?: ScheduleDay;
    sunday?: ScheduleDay;
  };
  
  export type RescheduleRequest = {
    start_date: string;           // "YYYY-MM-DD"
    end_date: string;             // "YYYY-MM-DD"
    schedule_days: ScheduleDaysMap;
    schedule_status: 'Reschedule' | 'Cancel' | string; // Can narrow more if needed
    reason: string;
  };
  