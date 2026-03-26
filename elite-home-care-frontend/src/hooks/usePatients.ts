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
  insurance?: string;
  hospitalized_status?: string;
  patient_status?: string;
}

export function usePatients(params: UseCaregiversParams = {}) {
  const {
    page = 1,
    pageSize = 5,
    search,
    insurance,
    hospitalized_status,
    patient_status,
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
  if (city) queryParams.append("city", city);
  if (state) queryParams.append("state", state);
  if (country) queryParams.append("country", country);

  if (insurance) queryParams.append("insurance", insurance);
  if (hospitalized_status)
    queryParams.append("hospitalized_status", hospitalized_status);
  if (patient_status) queryParams.append("patient_status", patient_status);
  if (employment_status)
    queryParams.append("employment_status", employment_status);

  const url = `${getApiUrl(
    ENDPOINTS.AGENCY.LIST_CLIENTS
  )}?${queryParams.toString()}`;
  const { data, error, isLoading, mutate } = useSWR(url, fetcher);

  return {
    patients: data?.data?.clients || [],
    pagination: data?.data?.pagination || {},
    isLoading,
    isError: !!error,
    mutate,
  };
}
