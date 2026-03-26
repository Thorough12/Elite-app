import { Platform } from "react-native";

// export const BASE_URL = 'https://api-elite.weavers-web.com/api/v1';  // Test server
export const BASE_URL = 'https://api.eliteinhome.com/api/v1';           // Live server
export const AxiosTimeout = 5000;
export const google_key = Platform.OS == 'ios' ? 'AIzaSyD1fVHnIcf56pDeVkFcgWcri1_nFxvZZf0' : 'AIzaSyA7vlk2KUAjUt_COwxINOxqnddCc0CNdjo'

export const END_POINTS = {
  REGISTER: '/auth/register',
  VERIFY_USER: '/auth/verify-user',
  LOGIN: '/auth/login',
  LOGIN_SOCIAL: '/auth/login/social',
  LOGOUT: '/auth/logout',
  FORGOT_PASSWORD: '/auth/forget-password',
  GET_PROFILE: '/profile/view-profile',
  VERIFY_OTP: '/auth/verify-otp',
  RESET_PASS: '/auth/resetpassword',
  CHANGE_PASSWORD: '/profile/change-password',
  DELETE_ACCOUNT: '/profile/delete-account',
  REFRESH_TOKEN: '/auth/token-refresh',
  GET_USER: '/profile/view-profile',
  FILE_UPLOAD: '/core/upload-file',
  PROFILE_EDIT: '/profile/edit-profile',
  // for reset pass// http://127.0.0.1:8000/api/v1/auth/resetpassword


  RESCHEDULE_APPOINTMENT: '/agency/view-schedule/reschedule',
  ON_GOING_APPOINTMENT: '/agency/view-schedule/ongoing',
  PENDING_APPOINTMENT: '/agency/view-schedule/pending',
  UPCOMING_APPOINTMENT: '/agency/view-schedule/accept',
  REJECT_APPOINTMENT: '/agency/view-schedule/reject',
  FINISHED_APPOINTMENT: '/agency/view-schedule/finished',
  // EMERGENCY_APPOINTMENT: '/agency/view-schedule/emergency',
  OPEN_SHIFT: '/agency/view-open-shift',

  CHANGE_SCHEDULE: '/agency/change-schedule/',
  APPOINTMENT_DETAILS: '/agency/view-schedule-detail/',
  CHANGE_RESCHEDULE_STATUS: '/agency/change-residence-status',






  // Training Video API EndPoint
  ALL_COURSES: '/agency/courses-all',
  SEARCH_COURSES: '/agency/search-courses',
  GET_COURSE_DETAILS: '/agency/course-videos/course',
  START_VIDEO: '/agency/videos',// dont add slash here
  END_VIDEO: '/agency/videos',// dont add slash here
  CREATE_CERTIFICATE: '/agency/generate-certificate',
  GET_MY_CERTIFICATES: '/agency/certificates',
  GET_ONGOING_COURSES: '/agency/courses-ongoing',
  GET_POPULAR_COURSES: '/agency/courses-popular',
  GET_COURSE_CATEGORIES: '/agency/course-category-dropdown',




  //Client
  SERVICES: '/agency/care-plans',
  CAREGIVER: '/agency/caregivers',
  SCHEDULE_CAREGIVER: '/agency/view-schedule-caregivers',
  VIEW_CAREGIVER: '/agency/view-caregiver/',


  //MasterData
  GET_SERVICES: '/agency/service-list',

  //Send FCM
  SEND_FCM: '/core/fcm-token',

  //Notification
  GET_NOTIFICATION: '/core/notification',
  READ_NOTIFICATION: '/core/notification', // PATCH /core/notification/{notification_id}
  AGENT_USER: '/agency/user/',

  //For Assessment
  GET_UPCOMING_ASSESSMENT: '/agency/upcoming-assessment',

  //Emergency
  EMERGENCY_BOOKING: '/agency/add-emergency-schedule',

  //CheckIn
  CHECK_IN: '/agency/schedule/check-in',
  CHECK_OUT: '/agency/schedule/check-out/',

  MAKE_COMPLETE_CAREPLAN: '/agency/mark-careplan-completed/',
  SAVE_NOTE: '/agency/save-note',
  UPLOAD_VOICE_URL: '/core/upload-audio-recording',

  // for EVV
  CAREGIVER_EVV: '/agency/caregiver-evv',

  // for job list
  JOB_LIST: '/agency/job-list',
  JOB_APPLY: '/agency/job-apply',

  //Change language
  CHANGE_LANGUAGE: '/profile/change-language',

  //Send Notification
  SEND_NOTIFICATION: '/core/send-message',

  //Set emergency radious
  SET_RADIUS: '/agency/set-radius',

  //Social login register
  SOCIAL_REGISTER: '/auth/login/social/register',

  //Terms and condition
  TERMS_AND_CONDITION: '/core/terms-condition',

  //Privacy and policy
  PRIVACY_POLICY: '/core/privacy-policy',

  //Support
  HELP_SUPPORT: '/core/support',

  //My Emergency List
  MY_EMERGENCY: '/agency/view-emergency-schedule'
};


export const RESCHEDULE_STATUS = [
  { label: 'Hospitalized', value: 'Hospitalized' },
  { label: 'Home', value: 'Home' },
];

export const USER_TYPE = [
  { label: 'Patient', value: 'client' },
  { label: 'ForCaregiver', value: 'caregiver' },
];

export const ScheduleStatus = {
  ACCEPT: "Accept",
  REJECT: "Reject",
  RESCHEDULE: "Reschedule",
  PENDING: "Pending",
  ONGOING: "Ongoing",
  FINISHED: "Finished",
  MISSED: "Missed"
}

export const DeviceInfoType = {
  DEVICE_TYPE: 'device_type',
  DEVICE_ID: 'device_id',
  DEVICE_NAME: 'device_name'
}




