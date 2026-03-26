/* eslint-disable @typescript-eslint/no-explicit-any */
import useSWR from "swr";
import { getApiUrl, ENDPOINTS } from "../config/api";
import { get } from "../utils/apiUtils";

const fetcher = (url: string) => get(url).then((res: any) => res.data);

export function useCaregiverProfile(userId: string) {
  const url = getApiUrl(ENDPOINTS.AGENCY.VIEW_USER) + `/${userId}`;
  const { data, error, isLoading, mutate } = useSWR(
    userId ? url : null,
    fetcher
  );

  return {
    data: data?.data,
    error,
    isLoading,
    user: data?.data?.user || {},
    profile: data?.data?.profile || {},
    personalDoc: data?.data?.personal_doc || {},
    healthDoc: data?.data?.health_doc || {},
    mutate,
  };
}
