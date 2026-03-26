/* eslint-disable @typescript-eslint/no-explicit-any */
import useSWR from "swr";
import { getApiUrl, ENDPOINTS } from "../config/api";
import { get } from "../utils/apiUtils";

export const fetcher = (url: string) => {
  return get(url).then((res: any) => res.data);
};

export interface UseCaregiversParams {
  page?: number;
  pageSize?: number;
  search?: string;
  email?: string;
  phone?: string;
  role?: number | number[];
  city?: string;
  state?: string;
  country?: string;
  employment_status?: string;
}

export function useCaregivers(params: UseCaregiversParams = {}) {
  const {
    page = 1,
    pageSize = 5,
    search,
    email,
    phone,
    role,
    city,
    state,
    country,
    employment_status,
  } = params;

  // Build query params dynamically
  const queryParams = new URLSearchParams();
  queryParams.append("page", String(page));
  queryParams.append("page_size", String(pageSize));
  if (search) queryParams.append("search", search);
  if (email) queryParams.append("email", email);
  if (phone) queryParams.append("phone", phone);
  if (city) queryParams.append("city", city);
  if (state) queryParams.append("state", state);
  if (country) queryParams.append("country", country);
  if (employment_status)
    queryParams.append("employment_status", employment_status);
  if (role !== undefined) {
    if (Array.isArray(role)) {
      role.forEach((r) => queryParams.append("role", String(r)));
    } else {
      queryParams.append("role", String(role));
    }
  }

  const url = `${getApiUrl(
    ENDPOINTS.AGENCY.LIST_MEMBERS
  )}?${queryParams.toString()}`;
  const { data, error, isLoading, mutate } = useSWR(url, fetcher);

  return {
    caregivers: data?.data || {},
    isLoading,
    isError: !!error,
    mutate,
  };
}
