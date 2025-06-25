import { CarePlan, pagination } from "./CommonTypes";

export interface CareServices {
    careplans: CarePlan[],
    pagination: pagination
  }


  export interface CaregiverOthers {
    profile_id: string;
    unique_code: number;
    rating: number;
    current_experience: number;
    total_experience: number;
    licence_type: string | null;
    licence_number: string | null;
    rate_per_hour: number;
    hobbies: string | null;
    long_term_goal: string | null;
    emergency_contact_number: string | null;
    emergency_contact_name: string | null;
    total_services: number;
    date_of_hire: string | null;
    date_of_birth: string;
  }
  
  export interface CaregiverProfile {
    name: string;
    role: string;
    others: CaregiverOthers;
  }


  export interface CareGiverData {
    caregivers:CaregiverProfile[],
    pagination:pagination
  }