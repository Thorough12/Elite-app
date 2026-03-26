/* eslint-disable @typescript-eslint/no-explicit-any */
import { useState, useEffect, useCallback } from "react";
import { ENDPOINTS, getApiUrl } from "../config/api";
import { get } from "../utils/apiUtils";
import { convertUTCToLocal, adjustDate } from "../utils/timezoneUtils";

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
  
  // Handle both object and array formats of schedule_days
  if (Array.isArray(schedule.schedule_days)) {
    // If it's an array of objects with day, start_time, end_time
    convertedSchedule.schedule_days = schedule.schedule_days.map((dayObj: any) => {
      if (dayObj.start_time && dayObj.end_time) {
        const startConversion = convertUTCToLocal(
          dayObj.start_time.substring(0, 5),
          schedule.start_date
        );
        const endConversion = convertUTCToLocal(
          dayObj.end_time.substring(0, 5),
          schedule.start_date
        );

        console.log(
          `Schedule ${schedule.id} - ${dayObj.day} conversion:`,
          `${dayObj.start_time} (UTC) -> ${startConversion.localTime} (local)`
        );

        return {
          ...dayObj,
          start_time: startConversion.localTime,
          end_time: endConversion.localTime,
        };
      }
      return dayObj;
    });
  } else if (typeof schedule.schedule_days === 'object') {
    // If it's a key-value object with day names as keys
    const convertedScheduleDays: {
      [key: string]: { start_time: string; end_time: string };
    } = {};

    let maxDateAdjustment = 0;

    Object.entries(schedule.schedule_days).forEach(
      ([day, times]: [string, any]) => {
        if (times && times.start_time && times.end_time) {
          const startConversion = convertUTCToLocal(
            times.start_time.substring(0, 5),
            schedule.start_date
          );
          const endConversion = convertUTCToLocal(
            times.end_time.substring(0, 5),
            schedule.start_date
          );

          console.log(
            `Schedule ${schedule.id} - ${day} conversion:`,
            `${times.start_time} (UTC) -> ${startConversion.localTime} (local)`,
            startConversion.dayShift
              ? `(day shifted by ${startConversion.dateAdjustment})`
              : ""
          );

          convertedScheduleDays[day] = {
            start_time: startConversion.localTime,
            end_time: endConversion.localTime,
          };

          if (Math.abs(startConversion.dateAdjustment) > Math.abs(maxDateAdjustment)) {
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
      console.log(
        `Schedule ${schedule.id} dates adjusted:`,
        `start: ${schedule.start_date} -> ${convertedSchedule.start_date}`
      );
    }
  }

  return convertedSchedule;
};

export function useScheduleDetail(scheduleId: string | null) {
  const [schedule, setSchedule] = useState<any>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [isError, setIsError] = useState<boolean>(false);

  // Function to fetch schedule data
  const fetchScheduleData = useCallback(async () => {
    if (!scheduleId) {
      setSchedule(null);
      return;
    }

    setIsLoading(true);
    setIsError(false);

    try {
      const url = getApiUrl(
        `${ENDPOINTS.AGENCY.SCHEDULE.DETAILS}/${scheduleId}`
      );
      const res = await get(url);
      console.log("Schedule detail API response:", res);

      // Log the entire response to see all available fields
      console.log(
        "API response full data structure:",
        JSON.stringify(res.data, null, 2)
      );

      // Log specific fields we're interested in
      if (res.data && res.data.data) {
        console.log("Schedule caregiver_id:", res.data.data.caregiver_id);
        console.log("Schedule member_id:", res.data.data.member_id);
        console.log("Schedule service_type:", res.data.data.service_type);
        console.log("Schedule days:", res.data.data.schedule_days);

        // Log all available fields to help with debugging
        console.log("All schedule fields:", Object.keys(res.data.data));
      }

      // Convert UTC times to local before setting state
      const convertedSchedule = convertScheduleUTCToLocal(res.data?.data || null);
      setSchedule(convertedSchedule);
    } catch (error) {
      console.error("Error fetching schedule detail:", error);
      setIsError(true);
    } finally {
      setIsLoading(false);
    }
  }, [scheduleId]);

  // Initial fetch when component mounts or scheduleId changes
  useEffect(() => {
    fetchScheduleData();
  }, [fetchScheduleData]);

  // The mutate function is now just a function to refetch data
  const mutate = useCallback(() => {
    return fetchScheduleData();
  }, [fetchScheduleData]);

  return {
    schedule,
    isLoading,
    isError,
    mutate,
  };
}
