/* eslint-disable @typescript-eslint/no-explicit-any */

import useSWR from "swr";
import { ENDPOINTS, getApiUrl } from "../config/api";
import { get } from "../utils/apiUtils";
import { convertUTCToLocal, adjustDate } from "../utils/timezoneUtils";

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

/**
 * Convert UTC schedule times to local timezone
 * @param schedule - Raw schedule data from API with UTC times
 * @returns Schedule data with times converted to local timezone
 */
const convertScheduleUTCToLocal = (schedule: any) => {
  if (!schedule || !schedule.schedule_days) {
    return schedule;
  }

  const convertedSchedule = { ...schedule };
  // Handle API response format: schedule_days as array of objects
  if (Array.isArray(schedule.schedule_days)) {
    convertedSchedule.schedule_days = schedule.schedule_days.map((dayObj: any) => {
      if (dayObj?.start_time && dayObj?.end_time) {
        const startConversion = convertUTCToLocal(
          String(dayObj.start_time).substring(0, 5),
          dayObj.date || schedule.start_date
        );
        const endConversion = convertUTCToLocal(
          String(dayObj.end_time).substring(0, 5),
          dayObj.date || schedule.start_date
        );

        return {
          ...dayObj,
          start_time: startConversion.localTime,
          end_time: endConversion.localTime,
        };
      }

      return dayObj;
    });

    return convertedSchedule;
  }

  // Handle legacy format: schedule_days as object keyed by day
  if (typeof schedule.schedule_days === 'object') {
    const convertedScheduleDays: {
      [key: string]: { start_time: string; end_time: string };
    } = {};

    // Track date adjustments
    let maxDateAdjustment = 0;

    Object.entries(schedule.schedule_days).forEach(
      ([day, times]: [string, any]) => {
        if (times && times.start_time && times.end_time) {
          // Convert start time from UTC to local
          const startConversion = convertUTCToLocal(
            String(times.start_time).substring(0, 5),
            schedule.start_date
          );

          // Convert end time from UTC to local
          const endConversion = convertUTCToLocal(
            String(times.end_time).substring(0, 5),
            schedule.start_date
          );

          convertedScheduleDays[day] = {
            start_time: startConversion.localTime,
            end_time: endConversion.localTime,
          };

          // Track the maximum date adjustment
          if (
            Math.abs(startConversion.dateAdjustment) >
            Math.abs(maxDateAdjustment)
          ) {
            maxDateAdjustment = startConversion.dateAdjustment;
          }
        }
      }
    );

    convertedSchedule.schedule_days = convertedScheduleDays;

    // Adjust dates if necessary
    if (maxDateAdjustment !== 0) {
      convertedSchedule.start_date = adjustDate(
        schedule.start_date,
        maxDateAdjustment
      );
      if (schedule.end_date) {
        convertedSchedule.end_date = adjustDate(
          schedule.end_date,
          maxDateAdjustment
        );
      }
    }
  }

  return convertedSchedule;
};

export function useScheduling(
  params: { page?: number; pageSize?: number } = {}
) {
  const fetcher = (url: string) => get(url).then((res: any) => res.data);
  const { page = 1, pageSize = 5 } = params;
  const url =
    getApiUrl(ENDPOINTS.AGENCY.SCHEDULE.LIST) +
    `?page=${page}&page_size=${pageSize}`;
  const { data, error, isLoading, mutate } = useSWR(url, fetcher);

  // Convert UTC times to local for all schedules
  const convertedSchedules = data?.data?.schedules
    ? data.data.schedules.map((schedule: any) =>
        convertScheduleUTCToLocal(schedule)
      )
    : [];

  return {
    schedules: convertedSchedules,
    pagination: data?.data?.pagination || {},
    isLoading,
    isError: !!error,
    mutate,
  };
}
