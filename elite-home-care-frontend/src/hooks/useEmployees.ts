/* eslint-disable @typescript-eslint/no-explicit-any */

import useSWR from 'swr';
import { ENDPOINTS, getApiUrl } from '../config/api';
import { Employee, Patient } from '../types/users';
import { get } from '../utils/apiUtils';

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

export const fetcher = (url: string) => get(url).then((res: any) => res.data);

export function useEmployees(options?: { search?: string }) {
  const url = getApiUrl(ENDPOINTS.AGENCY.EMPLOYEE.LIST);
  const { data, error, isLoading, mutate } = useSWR(url, fetcher);

  const employeesData = data?.data || [];

  // Filter by search keyword if provided
  const filteredData = options?.search
    ? employeesData.filter((employee: Employee) => {
        const searchTerm = options.search?.toLowerCase() || '';
        const fullName = (
          employee.full_name ||
          employee.name ||
          ''
        ).toLowerCase();
        const email = (employee.email || '').toLowerCase();
        const role = (employee.role || '').toLowerCase();

        return (
          fullName.includes(searchTerm) ||
          email.includes(searchTerm) ||
          role.includes(searchTerm)
        );
      })
    : employeesData;

  // If filteredData is an empty object, return empty array
  const finalData =
    filteredData &&
    typeof filteredData === 'object' &&
    Object.keys(filteredData).length === 0 &&
    !Array.isArray(filteredData)
      ? []
      : filteredData;

  return {
    data: finalData,
    isLoading,
    isError: !!error,
    mutate,
  };
}

export function useCaregivers(options?: { search?: string }) {
  const fetcher = (url: string) => get(url).then((res: any) => res.data);
  const url = getApiUrl(ENDPOINTS.AGENCY.CAREGIVER.LIST);
  const { data, error, isLoading, mutate } = useSWR(url, fetcher);

  // Handle various data structures that might be returned
  let caregiversData = data?.data;

  // Handle the case where data is nested inside users property
  if (caregiversData?.users && Array.isArray(caregiversData.users)) {
    caregiversData = caregiversData.users;
  }

  // Ensure the data is always an array
  const caregiversArray = Array.isArray(caregiversData) ? caregiversData : [];

  // Filter by search keyword if provided
  const filteredData = options?.search
    ? caregiversArray.filter((caregiver: Employee) => {
        const searchTerm = options.search?.toLowerCase() || '';
        const fullName = (
          caregiver.full_name ||
          caregiver.name ||
          ''
        ).toLowerCase();
        const email = (caregiver.email || '').toLowerCase();
        const role = (caregiver.role || '').toLowerCase();

        return (
          fullName.includes(searchTerm) ||
          email.includes(searchTerm) ||
          role.includes(searchTerm)
        );
      })
    : caregiversArray;

  // If filteredData is an empty object, return empty array
  const finalData =
    filteredData &&
    typeof filteredData === 'object' &&
    Object.keys(filteredData).length === 0 &&
    !Array.isArray(filteredData)
      ? []
      : filteredData;

  return {
    data: finalData as Employee[],
    isLoading,
    isError: !!error,
    mutate,
  };
}

export function useMembers(options?: { search?: string }) {
  const fetcher = (url: string) => get(url).then((res: any) => res.data);
  const url = getApiUrl(ENDPOINTS.AGENCY.CLIENTS.ALL);
  const { data, error, isLoading, mutate } = useSWR(url, fetcher);

  // Handle various data structures that might be returned
  let membersData = data?.data;

  // Handle the case where data is nested inside users or clients property
  if (membersData?.users && Array.isArray(membersData.users)) {
    membersData = membersData.users;
  } else if (membersData?.clients && Array.isArray(membersData.clients)) {
    membersData = membersData.clients;
  }

  // Ensure the data is always an array
  const membersArray = Array.isArray(membersData) ? membersData : [];

  // Filter by search keyword if provided
  const filteredData = options?.search
    ? membersArray.filter((member: Patient) => {
        const searchTerm = options.search?.toLowerCase() || '';
        const fullName = (
          member.client_name ||
          member.name ||
          ''
        ).toLowerCase();
        const email = (member.email || '').toLowerCase();

        return fullName.includes(searchTerm) || email.includes(searchTerm);
      })
    : membersArray;

  // If filteredData is an empty object, return empty array
  const finalData =
    filteredData &&
    typeof filteredData === 'object' &&
    Object.keys(filteredData).length === 0 &&
    !Array.isArray(filteredData)
      ? []
      : filteredData;

  return {
    data: finalData as Patient[],
    isLoading,
    isError: !!error,
    mutate,
  };
}
