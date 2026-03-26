// Common user interface with shared properties
export interface BaseUser {
  id?: string;
  full_name?: string;
  name?: string;
  email?: string;
  profile_picture_url?: string;
  gender?: string;
}

// Staff/Employee interface
export interface Employee extends BaseUser {
  name?: string;
  role?: string;
  profile_picture_url?: string;
  profilePicture?: string;
  avatarUrl?: string;
  department?: string;
  id: string; // Ensure id is always present
}

// Patient/Member interface
export interface Patient extends BaseUser {
  client_name?: string;
  role?: string;
  profile_picture_url?: string;
  id: string; // Ensure id is always present
  user_id?: string; // Link to the user account
}
