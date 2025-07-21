import {
  AsyncStorageController,
  PersistanceStorageKey,
} from '../Adapter/AsyncStorage/AsyncStorageController';
import {store} from '../Adapter/Redux/Store/Store';
import {AuthSlice} from '../Model/Auth/authSlice';
import {SetTokenType} from '../Types/AuthTypes';
import {LanguageType} from '../Model/Types/types';
import {LanguageSelectionData} from '../View/Components/Const';
import moment from 'moment';
import { ScheduleDaysMap } from '../Types/Schedule';
import { ScheduleDay } from '../Types/AppointmentSchedule';
import { CarePlan } from '../Types/CommonTypes';
import { Platform } from 'react-native';
import { getMessaging } from '@react-native-firebase/messaging';
import { apiServices } from '../Adapter/Axios/axiosService';
import { END_POINTS } from './constants';

// Function to check if the year is a leap year
const isLeapYear = (year: number) => {
  return year % 4 === 0 && (year % 100 !== 0 || year % 400 === 0);
};

// Function to get the number of days in a given month of a given year
const getDaysInMonth = (month: number, year: number) => {
  switch (month) {
    case 1: // January
    case 3: // March
    case 5: // May
    case 7: // July
    case 8: // August
    case 10: // October
    case 12: // December
      return 31;
    case 4: // April
    case 6: // June
    case 9: // September
    case 11: // November
      return 30;
    case 2: // February
      return isLeapYear(year) ? 29 : 28;
    default:
      return 0;
  }
};

// Validation function to check if the day is valid for the given month and year
export const validateDateOfBirth = (dob: {
  day: number | null;
  month: number | null;
  year: number | null;
}) => {
  const {day, month, year} = dob;

  // Check if day, month, or year is null or invalid
  if (day === null || month === null || year === null) {
    return false; // Invalid if any part is null
  }

  // Ensure day, month, and year are valid numbers
  const dayNum = Number(day);
  const monthNum = Number(month);
  const yearNum = Number(year);

  // Validate day and month ranges
  if (isNaN(dayNum) || isNaN(monthNum) || isNaN(yearNum)) {
    return false; // Invalid if not a number
  }

  if (dayNum < 1 || dayNum > 31) {
    return false;
  }

  if (monthNum < 1 || monthNum > 12) {
    return false;
  }

  // Get the number of days in the given month and year
  const daysInMonth = getDaysInMonth(monthNum, yearNum);
  if (dayNum > daysInMonth) {
    return false; // Invalid day for the given month
  }

  const currentYear = new Date().getFullYear();
  if (yearNum < 1900 || yearNum > currentYear) {
    return false; // Invalid year
  }

  return true;
};

// Format function (no changes from previous)
export const formatDateOfBirth = (dob: {
  day: number | null;
  month: number | null;
  year: number | null;
}) => {
  const {day, month, year} = dob;

  // Check for null values and provide default value if needed
  const dayStr = day !== null ? day.toString().padStart(2, '0') : '00';
  const monthStr = month !== null ? month.toString().padStart(2, '0') : '00';
  const yearStr = year !== null ? year.toString() : '0000';

  return `${yearStr}-${monthStr}-${dayStr}`;
};

export const parseDateString = (
  dateString?: string,
): {day: string; month: string; year: string} => {
  if (!dateString) return {day: '00', month: '00', year: '0000'};

  const [yearStr, monthStr, dayStr] = dateString.split('-');

  const pad = (val?: string) =>
    val && val.length === 1 ? `0${val}` : val || '00';

  return {
    day: pad(dayStr),
    month: pad(monthStr),
    year: yearStr || '0000',
  };
};

export const getLanguage = (): LanguageType | null => {
  const state = store.getState();
  return state.AuthSlice.LANGUAGE;
};

export const setTokenLocalStorage = async (data: SetTokenType) => {
  await AsyncStorageController.SET_DATA(PersistanceStorageKey.TOKEN, data);
};

export const isCaregiver = (role: string): boolean => role === 'Caregiver';

export const setTheUserLanguage = (value: string) => {
  const details = LanguageSelectionData.find(lang => lang.value === value) || {
    language: 'English',
    value: 'en',
  };

  const setDetails = {
    language: details.language,
    value: details.value,
  };
  
  store.dispatch(AuthSlice.actions.setLanguage(setDetails));
};

export const returnTheLanguage  = (value:string) =>{
   const details = LanguageSelectionData.find(lang => lang.value === value);
   return details?.language || ''
}


export const formatDate = (dateString: string): string => {
  return moment(dateString).format('Do MMM, YYYY');
};

export const formatToAmPm = (timeString: string): string => {
  return moment(timeString, 'HH:mm:ss').format('h:mm A');
};


export const convertToScheduleDaysMap = (schedules: ScheduleDay[]): ScheduleDaysMap => {
  if(!schedules) return {};
  if(schedules.length === 0) return {};
  const result: ScheduleDaysMap = {};

  schedules.forEach(({ day, start_time, end_time }) => {
    const key = day.toLowerCase() as keyof ScheduleDaysMap;

    // Convert "14:00:00" to "14:00"
    const formattedStart = moment(start_time, 'HH:mm:ss').format('HH:mm');
    const formattedEnd = moment(end_time, 'HH:mm:ss').format('HH:mm');

    result[key] = {
      start_time: formattedStart,
      end_time: formattedEnd,
    };
  });

  return result;
};


export const getCarePlanSchedule = (carePlan: CarePlan): string => {
  const dayMapping: Record<string, string> = {
    is_monday: "Monday",
    is_tuesday: "Tuesday",
    is_wednesday: "Wednesday",
    is_thursday: "Thursday",
    is_friday: "Friday",
    is_saturday: "Saturday",
    is_sunday: "Sunday",
  };

  const selectedDays = Object.entries(dayMapping)
    .filter(([key]) => carePlan[key as keyof CarePlan] === "Yes")
    .map(([_, day]) => day);

  if (selectedDays.length === 7) {
    return "Daily";
  }

  if (selectedDays.length === 0) {
    return "No Scheduled Days";
  }

  // Join with comma and '&' for last element
  if (selectedDays.length === 1) {
    return selectedDays[0];
  }

  const lastDay = selectedDays.pop();
  return `${selectedDays.join(", ")} & ${lastDay}`;
};


export const capitalizeFirstLetter = (text: string): string => {
  if (!text) return "";
  return text?.charAt(0)?.toUpperCase() + text?.slice(1)?.toLowerCase();
};

export const getLanguageName = (languageCode: string): string => {
  const language = LanguageSelectionData.find(lang => lang.value === languageCode);
  return language?.language || "";
};


export const getAndSetFcmToken = async (accessToken?: string) => {
  console.log('callling the get FCM method ',accessToken)
  try {
    const messaging = getMessaging();
    // get permission, I'm using notify for local notifications

    if (Platform.OS === 'ios') {
      await messaging.registerDeviceForRemoteMessages();
    }

    const token = await messaging.getToken();
    store.dispatch(AuthSlice.actions.setFCMToken(token));
    console.log(`FCM token ${Platform.OS}`, token);

    if (token) {
      try {
        await apiServices.postCall(
          END_POINTS.SEND_FCM,
          {
            token: token,
          },
          {},
          {
            Authorization: `Bearer ${accessToken}`,
          },
        );
        console.log('FCM token registered successfully');
      } catch (error) {
        console.log('Error registering FCM token:', error);
      }
    }
  } catch (error) {
    console.error('Failed to get FCM token:', error);
    return null;
  }
};


export const CapitalTheFastLetter = (text: string | boolean): string => {
  if (!text) return "";
  
  if (typeof text === 'boolean') {
    const str = text.toString();
    return str.charAt(0).toUpperCase() + str.slice(1);
  }

  return text.charAt(0).toUpperCase() + text.slice(1);
};


export const formatToMMDDYYYY = (isoDate: string): string => {
  if (!isoDate) return '';
  const formatted = moment(isoDate).format('MM/DD/YYYY');
  return formatted;
};