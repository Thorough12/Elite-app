export interface FormResponse {
    sucess: boolean;
    message: string;
    data: ComplainceFormResp
  }

  export interface ComplainceFormResp {
    
      form_submission: FormSubmission[];
      pagination: Pagination;
    
  }

  export interface PostJobListResponse {
    sucess: boolean;
    message: string;
    data: PostJobListResp
  }


  export interface PostJobListResp {
      jobs: JobItem[];
      pagination: Pagination;
  }
  export interface JobLocation {
    lat: number;
    lon: number;
  }

  export interface JobItem {
    id: string;
    title: string;
    job_description: string;
    employment_type: string;
    posted_at: string; // ISO Date string
    street_address: string;
    city: string;
    state: string;
    zipcode: string;
    country: string;
    location: JobLocation;
    is_interest: boolean;
  }
  export interface Pagination {
    page: number;
    page_size: number;
    total_pages: number;
    total_items: number;
  }

  export interface FormSubmission {
    form_filled_data_id: string;
    form_field_id: string;
    form_title: string;
    user_id: string;
    full_name: string;
    contact: string;
    address: string;
    form_filled_data: FormFilledData;
    is_agreed: boolean;
    sign_url: string | null;
    date_of_agreement: string | null;
  }

  export interface FormField {
    value: string | number | boolean | null;
    label?: string;
    [key: string]: any;
  }

  export interface FormFilledData {
    "Client Information": Record<string, FormField>;
    "Referral Information": Record<string, FormField>;
    "Check Services Needed": {
      Medical: Record<string, FormField>;
      Companion: Record<string, FormField>;
      "Case Management": Record<string, FormField>;
      "Personal Assistance": Record<string, FormField>;
    };
  }
        