/**
 * Timezone Conversion Utilities
 * Handles conversion between local timezone and UTC for scheduling
 */

/**
 * Get the user's timezone offset in minutes
 * @returns Timezone offset in minutes (e.g., -300 for EST, 330 for IST)
 */
export const getUserTimezoneOffset = (): number => {
  return new Date().getTimezoneOffset();
};

/**
 * Get the user's timezone name (e.g., 'IST', 'EST', etc.)
 * @returns Timezone name as string
 */
export const getUserTimezoneName = (): string => {
  const timeZoneName = new Intl.DateTimeFormat('en-US', {
    timeZone: Intl.DateTimeFormat().resolvedOptions().timeZone,
    timeZoneName: 'short',
  }).format(new Date());
  return timeZoneName;
};

/**
 * Convert a time string in HH:MM format to minutes
 * @param timeString - Time in HH:MM format (e.g., '18:30')
 * @returns Total minutes
 */
export const timeStringToMinutes = (timeString: string): number => {
  const [hours, minutes] = timeString.split(':').map(Number);
  return hours * 60 + minutes;
};

/**
 * Convert minutes to HH:MM format
 * @param minutes - Total minutes
 * @returns Time string in HH:MM format
 */
export const minutesToTimeString = (minutes: number): string => {
  const hours = Math.floor(minutes / 60) % 24;
  const mins = minutes % 60;
  return `${String(hours).padStart(2, '0')}:${String(mins).padStart(2, '0')}`;
};

/**
 * Convert local time to UTC time
 * Handles day wraparound (e.g., if local time converts to previous day's UTC)
 * 
 * @param localTime - Time in HH:MM format (local timezone)
 * @param _dateString - Date in YYYY-MM-DD format (for reference/logging purposes)
 * @returns Object with UTC time and date adjustment
 * 
 * @example
 * // If IST is UTC+5:30 and local time is 18:00
 * // UTC time would be 12:30 (18:00 - 5:30)
 * const result = convertLocalToUTC('18:00', '2026-03-23');
 * // result: { utcTime: '12:30', dateAdjustment: 0, dayShift: false }
 * 
 * @example
 * // If local time is 02:00 and timezone is UTC+5:30
 * // UTC time would be 20:30 previous day
 * const result = convertLocalToUTC('02:00', '2026-03-23');
 * // result: { utcTime: '20:30', dateAdjustment: -1, dayShift: true }
 */
export const convertLocalToUTC = (
  localTime: string,
  _dateString?: string
): {
  utcTime: string;
  dateAdjustment: number;
  dayShift: boolean;
} => {
  const timezoneOffsetMinutes = getUserTimezoneOffset();
  const localMinutes = timeStringToMinutes(localTime);
  
  // Convert to UTC by removing the timezone offset
  // Note: getTimezoneOffset() returns negative for timezones ahead of UTC
  // So for IST (UTC+5:30), it returns -330, and we need to subtract it to get UTC
  const utcMinutes = localMinutes - (-timezoneOffsetMinutes);
  
  let dateAdjustment = 0;
  let dayShift = false;
  let adjustedUtcMinutes = utcMinutes;
  
  // Handle day wraparound
  if (utcMinutes < 0) {
    // Previous day
    adjustedUtcMinutes = 1440 + utcMinutes; // 1440 minutes = 24 hours
    dateAdjustment = -1;
    dayShift = true;
  } else if (utcMinutes >= 1440) {
    // Next day
    adjustedUtcMinutes = utcMinutes - 1440;
    dateAdjustment = 1;
    dayShift = true;
  }
  
  const utcTime = minutesToTimeString(adjustedUtcMinutes);
  
  return {
    utcTime,
    dateAdjustment,
    dayShift,
  };
};

/**
 * Convert UTC time to local time
 * Handles day wraparound
 * 
 * @param utcTime - Time in HH:MM format (UTC)
 * @param _dateString - Date in YYYY-MM-DD format (for reference/logging purposes)
 * @returns Object with local time and date adjustment
 * 
 * @example
 * // If IST is UTC+5:30 and UTC time is 12:30
 * // Local time would be 18:00
 * const result = convertUTCToLocal('12:30', '2026-03-23');
 * // result: { localTime: '18:00', dateAdjustment: 0, dayShift: false }
 * 
 * @example
 * // If UTC time is 20:30 and timezone is UTC+5:30
 * // Local time would be 02:00 next day
 * const result = convertUTCToLocal('20:30', '2026-03-23');
 * // result: { localTime: '02:00', dateAdjustment: 1, dayShift: true }
 */
export const convertUTCToLocal = (
  utcTime: string,
  _dateString?: string
): {
  localTime: string;
  dateAdjustment: number;
  dayShift: boolean;
} => {
  const timezoneOffsetMinutes = getUserTimezoneOffset();
  const utcMinutes = timeStringToMinutes(utcTime);
  
  // Convert to local by adding the timezone offset
  // Note: getTimezoneOffset() returns negative for timezones ahead of UTC
  // So for IST (UTC+5:30), it returns -330, and we need to add the negative offset
  const localMinutes = utcMinutes + (-timezoneOffsetMinutes);
  
  let dateAdjustment = 0;
  let dayShift = false;
  let adjustedLocalMinutes = localMinutes;
  
  // Handle day wraparound
  if (localMinutes < 0) {
    // Previous day
    adjustedLocalMinutes = 1440 + localMinutes;
    dateAdjustment = -1;
    dayShift = true;
  } else if (localMinutes >= 1440) {
    // Next day
    adjustedLocalMinutes = localMinutes - 1440;
    dateAdjustment = 1;
    dayShift = true;
  }
  
  const localTime = minutesToTimeString(adjustedLocalMinutes);
  
  return {
    localTime,
    dateAdjustment,
    dayShift,
  };
};

/**
 * Adjust a date by the given number of days
 * @param dateString - Date in YYYY-MM-DD format
 * @param dayAdjustment - Number of days to add/subtract
 * @returns Adjusted date in YYYY-MM-DD format
 */
export const adjustDate = (dateString: string, dayAdjustment: number): string => {
  const date = new Date(dateString);
  date.setDate(date.getDate() + dayAdjustment);
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

/**
 * Get timezone info for display
 * @returns Object with timezone name and offset info
 */
export const getTimezoneInfo = (): { name: string; offset: string; offset_minutes: number } => {
  const offsetMinutes = getUserTimezoneOffset();
  const offsetHours = Math.floor(Math.abs(offsetMinutes) / 60);
  const offsetMins = Math.abs(offsetMinutes) % 60;
  const sign = offsetMinutes <= 0 ? '+' : '-';
  
  const offset = offsetMins > 0
    ? `UTC${sign}${offsetHours}:${String(offsetMins).padStart(2, '0')}`
    : `UTC${sign}${offsetHours}`;
  
  return {
    name: getUserTimezoneName(),
    offset,
    offset_minutes: offsetMinutes,
  };
};
