/* eslint-disable @typescript-eslint/no-explicit-any */

import useSWR from "swr";
import { ENDPOINTS, getApiUrl } from "../config/api";
import { get } from "../utils/apiUtils";

export interface EmployeeTask {
  id: string;
  employee_name: string;
  role: string;
  contact: string;
  email: string;
  task_name: string;
  status: string;
  description: string;
  note: string;
}

export function useEmployeeTasks(
  params: { page?: number; pageSize?: number } = {}
) {
  const fetcher = (url: string) => get(url).then((res: any) => res.data);
  const { page = 1, pageSize = 5 } = params;
  const url =
    getApiUrl(ENDPOINTS.AGENCY.TASKS) + `?page=${page}&page_size=${pageSize}`;
  const { data, error, isLoading, mutate } = useSWR(url, fetcher);

  // The API now returns data: { tasks: [...], pagination: {...} }
  return {
    tasks: data?.data?.tasks || [],
    pagination: data?.data?.pagination || {},
    isLoading,
    isError: !!error,
    mutate,
  };
}
