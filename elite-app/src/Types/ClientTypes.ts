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
    profile_picture:string
    services:{
      id:string
      logo:string
      name:string
    }[]
  }


  export interface CareGiverData {
    caregivers:CaregiverProfile[],
    pagination:pagination
  }

  export interface User {
    id: string;
    role: string;
    employee_status: string;
    employee_id: string;
    full_name: string;
    profile_picture: string;
    ssn: string | null;
    phone: string;
    email: string;
    address: string;
    state: string;
    city: string;
    zipcode: string;
    country: string;
    language: string;
    date_of_birth: string;
    gender: string;
    user_description:string
  }
  
  export interface Profile {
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
  
  export interface Course {
    course_id: string;
    course_name: string;
    course_description: string;
    banner_url: string;
    total_videos: number;
    total_duration: string;
  }
  
  export interface Certificate {
    id: string;
    course: Course;
    caregiver: string;
    certificate_url_pdf: string;
    certificate_url_image: string | null;
  }
  
  export interface CaregiverProfileDetails {
    user: User;
    profile: Profile;
    certificates: Certificate[];
  }

  export interface CaregiverDetailsResponse {
    sucess: boolean,
    message: string,
    data:CaregiverProfileDetails
  }
  