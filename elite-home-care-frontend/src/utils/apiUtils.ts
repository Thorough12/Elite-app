/* eslint-disable @typescript-eslint/no-explicit-any */
import axios, { AxiosRequestConfig, AxiosResponse } from 'axios';
import toast from 'react-hot-toast';
import useAuthStore from '../stores/useAuthStore';

// API base URL
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || '/api';

interface ApiResponse<T> {
  data: T | null;
  error: string | null;
  isSuccess: boolean;
}

// Helper function to check if a URL is for an auth endpoint
const isAuthEndpoint = (url: string | undefined): boolean => {
  if (!url) return false;
  return url.includes('auth');
};

export const axiosInstance = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  withCredentials: true,
});

// Add request interceptor
axiosInstance.interceptors.request.use(
  (config: any) => {
    // Try to get auth data from both storage locations
    const sessionData = sessionStorage.getItem('elite-home-auth-storage');
    const localData = localStorage.getItem('elite-home-auth-storage');

    // Use localStorage if rememberMe is true and user exists, otherwise use sessionStorage
    let authData;
    try {
      if (localData) {
        const parsedLocalData = JSON.parse(localData);
        if (
          parsedLocalData?.state?.rememberMe === true &&
          parsedLocalData?.state?.user?.email
        ) {
          console.log('Using localStorage auth data (remember me enabled)');
          authData = parsedLocalData;
        }
      }
      // If not using localStorage, check sessionStorage for user
      if (!authData && sessionData) {
        const parsedSessionData = JSON.parse(sessionData);
        if (parsedSessionData?.state?.user?.email) {
          console.log('Using sessionStorage auth data (current session)');
          authData = parsedSessionData;
        }
      }
    } catch (error) {
      console.error('Error processing auth data for request:', error);
    }

    return config;
  },
  error => {
    return Promise.reject(error);
  }
);

// Updated response interceptor to include toast success and error handling
axiosInstance.interceptors.response.use(
  (response: AxiosResponse) => {
    // Check if the request is for an auth-related endpoint
    const isForAuthEndpoint = isAuthEndpoint(response.config.url);

    // Show success toast for non-GET and non-HEAD requests, excluding auth endpoints
    if (
      response.config.method !== 'get' &&
      response.config.method !== 'head' &&
      !isForAuthEndpoint
    ) {
      toast.success(response?.data?.message || 'Request successful');
    }
    return response;
  },
  async error => {
    const { response, config } = error;

    if (response) {
      const errorMessage =
        response.data?.message ||
        response.data?.error ||
        `Error: ${response.status} ${response.statusText}`;

      toast.error(errorMessage);

      // Check if the request is for an auth-related endpoint
      const isForAuthEndpoint = isAuthEndpoint(config.url);

      // Immediately logout and redirect to login on 401/403 for non-auth endpoints
      if (
        (response.status === 401 || response.status === 403) &&
        !isForAuthEndpoint
      ) {
        const authStore = useAuthStore.getState();
        authStore.logout();
        // Optionally, force redirect to login page
        if (window.location.pathname !== '/auth/login') {
          window.location.href = '/auth/login';
        }
        return Promise.reject(error);
      }
    } else {
      toast.error('An unexpected error occurred.');
    }

    return Promise.reject(error);
  }
);

export async function apiRequest<T = any>(
  url: string,
  options: AxiosRequestConfig = {}
): Promise<ApiResponse<T>> {
  try {
    const response = await axiosInstance({
      url,
      ...options,
    });

    return {
      isSuccess: true,
      error: null,
      data: response.data,
    };
  } catch (error: any) {
    return {
      isSuccess: false,
      error: error.message,
      data: null,
    };
  }
}

export function get<T = any>(
  url: string,
  options: Omit<AxiosRequestConfig, 'method'> = {}
) {
  return apiRequest<T>(url, { ...options, method: 'GET' });
}

export function post<T = any>(
  url: string,
  body: any,
  options: Omit<AxiosRequestConfig, 'method'> = {}
) {
  return apiRequest<T>(url, { ...options, method: 'POST', data: body });
}

export function put<T = any>(
  url: string,
  body: any,
  options: Omit<AxiosRequestConfig, 'method'> = {}
) {
  return apiRequest<T>(url, { ...options, method: 'PUT', data: body });
}

export function del<T = any>(
  url: string,
  options: Omit<AxiosRequestConfig, 'method'> = {}
) {
  return apiRequest<T>(url, { ...options, method: 'DELETE' });
}

export function patch<T = any>(
  url: string,
  body: any,
  options: Omit<AxiosRequestConfig, 'method'> = {}
) {
  return apiRequest<T>(url, { ...options, method: 'PATCH', data: body });
}

export const getMonthNumber = (month: string): number => {
  const months = [
    'january',
    'february',
    'march',
    'april',
    'may',
    'june',
    'july',
    'august',
    'september',
    'october',
    'november',
    'december',
  ];
  const no = months.indexOf(month.toLowerCase()) + 1;
  return no;
};


export const getMonthFromNumber = (number: string): number => {
  const months = [
    'january',
    'february',
    'march',
    'april',
    'may',
    'june',
    'july',
    'august',
    'september',
    'october',
    'november',
    'december',
  ];
  const no = months.indexOf(number.toLowerCase());
  return no;
};