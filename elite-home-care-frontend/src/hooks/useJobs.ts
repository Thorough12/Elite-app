/* eslint-disable @typescript-eslint/no-explicit-any */
import toast from 'react-hot-toast';
import useSWR from 'swr';
import { ENDPOINTS, getApiUrl } from '../config/api';
import { del, get, patch, post } from '../utils/apiUtils';

export const fetcher = (url: string) => {
  return get(url).then((res: any) => res.data);
};

export interface JobLocation {
  lat: number;
  lon: number;
}

export interface JobItem {
  id: string;
  title: string;
  job_description: string;
  employment_type: string;
  status: string;
  street_address: string;
  city: string;
  state: string;
  zipcode: string;
  country: string;
  location: JobLocation;
  salary_min: number;
  salary_max: number;
  salary_unit: string;
  benefits: string;
  posted_by: string;
  posted_at: string;
  application_deadline: string;
  contact_email: string;
  contact_phone: string;
  is_interest?:boolean
}

export interface JobPaginationInfo {
  page: number;
  page_size: number;
  total_pages: number;
  total_items: number;
}

export interface JobResponse {
  jobs: JobItem[];
  pagination: JobPaginationInfo;
}

export interface JobApiResponse {
  success: boolean;
  message: string;
  data: JobResponse;
}

export interface UseJobsParams {
  page?: number;
  page_size?: number;
  search?: string;
  employment_type?: string;
  status?: string;
  city?: string;
  state?: string;
}

export function useJobDetails(jobId: string) {
  const url = jobId ? `${getApiUrl(ENDPOINTS.AGENCY.JOB_POST)}/${jobId}` : null;
  const { data, error, isLoading, mutate } = useSWR(url, fetcher);

  return {
    job: data?.data || null,
    isLoading,
    isError: !!error,
    error,
    mutate,
  };
}

export function useJobs(params: UseJobsParams = {}) {
  const {
    page = 1,
    page_size = 5,
    search,
    employment_type,
    status,
    city,
    state,
  } = params;

  // Build query params dynamically
  const queryParams = new URLSearchParams();
  queryParams.append('page', String(page));
  queryParams.append('page_size', String(page_size));

  if (search) queryParams.append('search', search);
  if (employment_type) queryParams.append('employment_type', employment_type);
  if (status) queryParams.append('status', status);
  if (city) queryParams.append('city', city);
  if (state) queryParams.append('state', state);

  const url = `${getApiUrl(
    ENDPOINTS.AGENCY.JOB_POST
  )}?${queryParams.toString()}`;
  const { data, error, isLoading, mutate } = useSWR(url, fetcher);

  const addJob = async (jobData: Partial<JobItem>) => {
    try {
      const addUrl = getApiUrl(ENDPOINTS.AGENCY.JOB_POST);
      const response = await post(addUrl, jobData);

      if (response.isSuccess) {
        mutate();
        toast.success('Job posted successfully');
        return response.data;
      } else {
        toast.error('Failed to post job');
        return null;
      }
    } catch (error) {
      console.error('Error posting job:', error);
      toast.error('Failed to post job');
      return null;
    }
  };

  const deleteJob = async (jobId: string) => {
    try {
      const deleteUrl = getApiUrl(`${ENDPOINTS.AGENCY.JOB_POST}/${jobId}`);
      const response = await del(deleteUrl);

      if (response.isSuccess) {
        mutate();
        toast.success('Job deleted successfully');
        return true;
      } else {
        toast.error('Failed to delete job');
        return false;
      }
    } catch (error) {
      console.error('Error deleting job:', error);
      toast.error('Failed to delete job');
      return false;
    }
  };

  const editJob = async (jobId: string, jobData: Partial<JobItem>) => {
    try {
      const editUrl = getApiUrl(`${ENDPOINTS.AGENCY.JOB_POST}/${jobId}`);
      const response = await patch(editUrl, jobData);

      if (response.isSuccess) {
        mutate();
        return response.data;
      } else {
        return null;
      }
    } catch (error) {
      console.error('Error updating job:', error);
      toast.error('Failed to update job');
      return null;
    }
  };

  return {
    jobs: data?.data?.jobs || [],
    pagination: data?.data?.pagination || {
      page: 1,
      page_size: 5,
      total_pages: 0,
      total_items: 0,
    },
    isLoading,
    isError: !!error,
    error,
    mutate,
    addJob,
    deleteJob,
    editJob,
  };
}
