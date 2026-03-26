/**
 * API Configuration
 * This file contains configuration for API endpoints and environment-specific settings
 */

// Determine the environment
const environment = import.meta.env.VITE_MODE;

// Configure base URLs from environment variables
const DEV_API_URL = import.meta.env.VITE_API_URL_DEV;
const PROD_API_URL = import.meta.env.VITE_API_URL_PROD;
const TEST_API_URL = import.meta.env.VITE_API_URL_TEST;

// Export the base URL based on the current environment
export const BASE_URL =
  environment === 'development'
    ? DEV_API_URL
    : environment === 'production'
    ? PROD_API_URL
    : environment === 'test'
    ? TEST_API_URL
    : DEV_API_URL; // Fallback to development URL if none match

// API Versions from environment variables
export const API_VERSION = import.meta.env.VITE_API_VERSION;

export const API_PREFIX = import.meta.env.VITE_API_PREFIX;

// Timeout configuration for API requests (in milliseconds)
export const DEFAULT_TIMEOUT =
  Number(import.meta.env.VITE_API_TIMEOUT) || 30000; // 30 seconds

// Endpoints
export const ENDPOINTS = {
  AUTH: {
    LOGIN: '/auth/login',
    REGISTER: '/auth/register',
    FORGOT_PASSWORD: '/auth/forget-password',
    RESET_PASSWORD: '/auth/resetpassword',
    VERIFY_OTP: '/auth/verify-user',
    VERIFY_RESET_OTP: '/auth/verify-otp', // New endpoint for reset password flow
    REFRESH_TOKEN: '/auth/token-refresh',
    LOGOUT: '/auth/logout', // Add logout endpoint
    RESEND_OTP: '/auth/resend-otp',
  },
  USER: {
    PROFILE: '/profile/view-profile',
    UPDATE_PROFILE: '/profile/edit-profile',
    CHANGE_PASSWORD: '/profile/change-password',
  },
  AGENCY: {
    ADD_USER: '/agency/add-user',
    LIST_MEMBERS: '/agency/get-users',
    LIST_CLIENTS: '/agency/client-list',
    DEL_MEMBERS: '/agency/delete-user',
    REMOVE_USER: '/agency/remove-user-from-agency',
    VIEW_USER: '/agency/view-user',
    ADD_DOCUMENT: '/agency/add-document',
    UPDATE_USER: '/agency/edit-user', // PATCH: edit-user/{user_id}
    TASKS: '/agency/task', // GET: fetch employee tasks
    ADD_TASK: '/agency/task', // POST: add a new task
    DELETE_TASK: '/agency/task', // POST: add a new task
    GLOBAL_CHECKLIST: '/agency/global-checklist', // GET: fetch global checklist
    JOB_POST: '/agency/job-post', // GET: fetch job postings with pagination
    EMPLOYEE: {
      LIST: '/agency/office-staff',
    },
    SCHEDULE: {
      LIST: '/agency/view-all-schedule',
      ADD: '/agency/add-schedule',
      EDIT: '/agency/edit-schedule',
      DETAILS: '/agency/view-schedule-detail',
      DELETE: '/agency/delete-schedule',
    },
    CAREGIVER: {
      LIST: '/agency/caregiver-list',
    },
    CLIENTS: {
      LIST: '/agency/client-list',
      ADD: '/agency/add-client',
      DETAILS: '/agency/view-client',
      EDIT: '/agency/edit-client',
      ALL: '/agency/clients', // Endpoint to get all clients
      DELETE: '/agency/delete-client', // Endpoint to delete a client
    },
    COURSES: {
      LIST: '/agency/course',
      ADD: '/agency/course',
      DETAILS: '/agency/course-video', // GET: course-video/{id}
      ADD_VIDEO: '/agency/course-video', // POST: add video to course
    },
    PAYROLL: '/agency/payroll', // GET: fetch payroll data with month parameter
  },
  FILE: {
    UPLOAD: '/core/upload-file',
  },
  // Add more endpoints as needed
};

// Default headers for API requests
export const DEFAULT_HEADERS = {
  'Content-Type': 'application/json',
};

/**
 * Utility function to get the full URL for an API endpoint
 * @param endpoint - The API endpoint path
 * @returns The complete URL with the base URL and endpoint
 */
export const getApiUrl = (endpoint: string): string => {
  // Remove leading slash if it exists to avoid double slashes
  const cleanEndpoint = endpoint.startsWith('/')
    ? endpoint.substring(1)
    : endpoint;
  return `${BASE_URL}/${API_PREFIX}/${API_VERSION}/${cleanEndpoint}`;
};

export default {
  BASE_URL,
  API_VERSION,
  DEFAULT_TIMEOUT,
  ENDPOINTS,
  DEFAULT_HEADERS,
  getApiUrl,
};
