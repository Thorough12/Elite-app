import {
  AsyncStorageController,
  PersistanceStorageKey,
} from '../Adapter/AsyncStorage/AsyncStorageController';
import { store } from '../Adapter/Redux/Store/Store';
import { AuthSlice } from '../Model/Auth/authSlice';
import { UtilitySlice } from '../Model/Utility/UtilitySlice';
import { SetTokenType } from '../Types/AuthTypes';
import { AddressComponent, CoordinatesResponse, ExtractedAddress, GeocodeResponse, GeocodeResult, GeolocationErrorCode, LanguageType, LocationData, LocationErrorCode, LocationResponse, PermissionResult } from '../Types/types';
import { LanguageSelectionData } from '../View/Components/Const';
import moment from 'moment';
import { ScheduleDaysMap } from '../Types/Schedule';
import { ScheduleDay } from '../Types/AppointmentSchedule';
import { CarePlan } from '../Types/CommonTypes';
import { Alert, Linking, Platform } from 'react-native';
import { getMessaging } from '@react-native-firebase/messaging';
import { apiServices } from '../Adapter/Axios/axiosService';
import { DeviceInfoType, END_POINTS, google_key } from './constants';
import Geolocation from '@react-native-community/geolocation';
import { checkMultiple, PERMISSIONS, requestMultiple } from 'react-native-permissions';
import { ToastMessage } from '../Adapter/Alert/ToastMessage';
import i18n from '../i18n/config';
import DeviceInfo from 'react-native-device-info';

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
  day: number | null | string;
  month: number | null | string;
  year: number | null | string;
}) => {
  const { day, month, year } = dob;

  // Check if all are null or empty (optional case)
  if ((!day && !month && !year) || (day === '' && month === '' && year === '')) {
    return true;
  }

  // Check if any part is missing when others are present
  if (!day || !month || !year) {
    return false;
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
  day: number | null | string;
  month: number | null | string;
  year: number | null | string;
}) => {
  const { day, month, year } = dob;

  // Check for null values and provide default value if needed
  const dayStr = day !== null ? day.toString().padStart(2, '0') : '00';
  const monthStr = month !== null ? month.toString().padStart(2, '0') : '00';
  const yearStr = year !== null ? year.toString() : '0000';

  return `${yearStr}-${monthStr}-${dayStr}`;
};

export const parseDateString = (
  dateString?: string,
): { day: string | null; month: string | null; year: string | null } => {
  if (!dateString || dateString === '0000-00-00') return { day: null, month: null, year: null };

  const [yearStr, monthStr, dayStr] = dateString.split('-');

  const pad = (val?: string) =>
    val && val.length === 1 ? `0${val}` : val || '';

  return {
    day: pad(dayStr),
    month: pad(monthStr),
    year: yearStr || '',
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
export const isClient = (role: string): boolean => role === 'Client';

export const setTheUserLanguage = async (value: string) => {
  const details = LanguageSelectionData.find(lang => lang.value === value) || {
    language: 'English',
    value: 'en',
  };

  const setDetails = {
    language: details.language,
    value: details.value,
  };
  await AsyncStorageController.SET_DATA(PersistanceStorageKey.LANGUAGE, setDetails);
  i18n.changeLanguage(setDetails.value);
  store.dispatch(AuthSlice.actions.setLanguage(setDetails));
};

export const returnTheLanguage = (value: string) => {
  const details = LanguageSelectionData.find(lang => lang.value === value);
  return details?.language || ''
}



export const formatDate = (dateString: string): string => {
  return moment(dateString).format('Do MMM, YYYY');
};
export const formatDateToMMDDYYYY = (dateString: string): string => {
  if (!dateString) return '';
  return moment(dateString).format('MM/DD/YYYY');
};

export const formatToAmPm = (timeString: string): string => {
  if (!timeString) return '';
  return moment(timeString, 'HH:mm:ss').format('h:mm A');
};

export const formatToAmPmFromUTC = (timeString: string): string => {
  if (!timeString) return '';
  return moment.utc(timeString, 'HH:mm:ss').local().format('h:mm A');
};


export const convertToScheduleDaysMap = (schedules: ScheduleDay[]): ScheduleDaysMap => {
  if (!schedules) return {};
  if (schedules.length === 0) return {};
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
  console.log('callling the get FCM method ', accessToken)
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
            mobile_id: getDeviceState().device_id,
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



/**
 * This method help to get user location permission.
 */
export function grantLocationPermission() {
  return new Promise((resolve, reject) => {
    if (Platform.OS === 'android') {
      checkMultiple([
        PERMISSIONS.ANDROID.ACCESS_FINE_LOCATION,
        PERMISSIONS.ANDROID.ACCESS_COARSE_LOCATION,
      ])
        .then(statuses => {
          const isLocationGranted =
            statuses[PERMISSIONS.ANDROID.ACCESS_COARSE_LOCATION] ===
            'granted' ||
            statuses[PERMISSIONS.ANDROID.ACCESS_FINE_LOCATION] === 'granted';
          if (
            !isLocationGranted &&
            (statuses[PERMISSIONS.ANDROID.ACCESS_COARSE_LOCATION] ===
              'denied' ||
              statuses[PERMISSIONS.ANDROID.ACCESS_FINE_LOCATION] === 'denied')
          ) {
            requestMultiple([
              PERMISSIONS.ANDROID.ACCESS_FINE_LOCATION,
              PERMISSIONS.ANDROID.ACCESS_COARSE_LOCATION,
            ])
              .then(newStatuses => {
                if (
                  newStatuses[PERMISSIONS.ANDROID.ACCESS_COARSE_LOCATION] ===
                  'granted' ||
                  newStatuses[PERMISSIONS.ANDROID.ACCESS_FINE_LOCATION] ===
                  'granted'
                ) {
                  const isLocationGrantedNow =
                    newStatuses[PERMISSIONS.ANDROID.ACCESS_COARSE_LOCATION] ===
                    'granted' ||
                    newStatuses[PERMISSIONS.ANDROID.ACCESS_FINE_LOCATION] ===
                    'granted';

                  resolve(isLocationGrantedNow);
                } else {
                  resolve('blocked');
                }
              })
              .catch(error => {
                reject(error);
              });
          } else {
            resolve(isLocationGranted);
          }
        })
        .catch(error => {
          reject(error);
        });
    } else if (Platform.OS === 'ios') {
      checkMultiple([
        PERMISSIONS.IOS.LOCATION_ALWAYS,
        PERMISSIONS.IOS.LOCATION_WHEN_IN_USE,
      ])
        .then(statuses => {
          const isLocationGranted =
            statuses[PERMISSIONS.IOS.LOCATION_ALWAYS] === 'granted' ||
            statuses[PERMISSIONS.IOS.LOCATION_WHEN_IN_USE] === 'granted';

          if (
            (!isLocationGranted &&
              statuses[PERMISSIONS.IOS.LOCATION_ALWAYS] === 'denied') ||
            statuses[PERMISSIONS.IOS.LOCATION_WHEN_IN_USE] === 'denied'
          ) {
            requestMultiple([
              PERMISSIONS.IOS.LOCATION_ALWAYS,
              PERMISSIONS.IOS.LOCATION_WHEN_IN_USE,
            ])
              .then(newStatuses => {
                const isLocationGrantedNow =
                  newStatuses[PERMISSIONS.IOS.LOCATION_ALWAYS] === 'granted' ||
                  newStatuses[PERMISSIONS.IOS.LOCATION_WHEN_IN_USE] ===
                  'granted';
                resolve(isLocationGrantedNow);
              })
              .catch(error => {
                reject(error);
              });
          } else {
            if (
              statuses[PERMISSIONS.IOS.LOCATION_ALWAYS] === 'blocked' ||
              statuses[PERMISSIONS.IOS.LOCATION_WHEN_IN_USE] === 'blocked'
            ) {
              requestMultiple([
                PERMISSIONS.IOS.LOCATION_ALWAYS,
                PERMISSIONS.IOS.LOCATION_WHEN_IN_USE,
              ])
                .then(newStatuses => {
                  if (
                    newStatuses[PERMISSIONS.IOS.LOCATION_ALWAYS] ===
                    'granted' ||
                    newStatuses[PERMISSIONS.IOS.LOCATION_WHEN_IN_USE] ===
                    'granted'
                  ) {
                    const isLocationGrantedNow =
                      newStatuses[PERMISSIONS.IOS.LOCATION_ALWAYS] ===
                      'granted' ||
                      newStatuses[PERMISSIONS.IOS.LOCATION_WHEN_IN_USE] ===
                      'granted';
                    resolve(isLocationGrantedNow);
                  } else {
                    resolve('blocked');
                  }
                })
                .catch(error => {
                  reject(error);
                });
            } else {
              resolve(isLocationGranted);
            }
          }
        })
        .catch(error => {
          reject(error);
        });
    } else {
      // For other platforms, consider handling the location permission logic accordingly.
      reject(new Error('Unsupported platform.'));
    }
  });
}

const extractAddressFromComponents = (components: any[]) => {
  let city = '';
  let state = '';
  let zipcode = '';
  let country = '';
  let street_address = '';

  const address: { [key: string]: string } = {};

  for (const component of components) {
    const types = component.types;
    if (types.includes('street_number')) address.street_number = component.long_name;
    if (types.includes('route')) address.route = component.long_name;
    if (types.includes('locality')) {
      city = component.long_name;
      address.locality = component.long_name;
    }
    if (types.includes('administrative_area_level_1')) state = component.long_name;
    if (types.includes('country')) country = component.long_name;
    if (types.includes('postal_code')) zipcode = component.long_name;
    if (types.includes('sublocality_level_1')) address.sublocality = component.long_name;

  }

  street_address = [address.sublocality, address.locality].filter(Boolean).join(', ');

  return { street_address, city, state, zipcode, country };
};

export function convertToFancyDate(input: string) {
  const parsedDate = moment(input, "YYYY-MM-DD");
  if (!parsedDate.isValid()) {
    return null;
  }
  return parsedDate.format("Do MMM, YYYY");
}

export function getAgeFromDOB(dob: string) {
  const birthDate = moment(dob, "YYYY-MM-DD");
  if (!birthDate.isValid()) {
    return null;
  }

  return moment().diff(birthDate, 'years'); // returns age in years
}


// Main location handler function
export const handleGetLocation = async (): Promise<LocationData | null> => {
  const permission: PermissionResult = await grantLocationPermission();

  if (permission === true) {
    console.log('permission', permission);
    const result: LocationResponse = await getLocationAddress();
    console.log('result', result);

    if (result.success) {
      console.log('Location fetched:', result, result.location);
      return result.location;
    } else {
      // Handle different error scenarios with user-friendly messages
      handleLocationError(result.error_code, result.message);
    }
  } else if (permission === 'blocked') {
    ToastMessage.TOAST_LONG_BOTTOM('Please enable location services from app settings.');
  }

  return null;
};

// Main coordinates handler function
export const handleGetCoordinates = async (): Promise<{ lat: number; lon: number } | null> => {
  const permission: PermissionResult = await grantLocationPermission();

  if (permission === true) {
    console.log('permission', permission);
    const result: CoordinatesResponse = await getCurrentCoordinates();
    console.log('result', result);

    if (result.success) {
      console.log('Coordinates fetched:', result, result.coordinates);
      return result.coordinates;
    } else {
      // Handle different error scenarios with user-friendly messages
      handleLocationError(result.error_code, result.message);
    }
  } else if (permission === 'blocked') {
    ToastMessage.TOAST_LONG_BOTTOM('Please enable location services from app settings.');
  }

  return null;
};

// Helper function to handle location errors with user-friendly messages
const handleLocationError = (errorCode: LocationErrorCode, message: string): void => {
  const userMessage: string = getLocationErrorMessage(errorCode);

  console.error('Location Error:', message);
  ToastMessage.TOAST_LONG_BOTTOM(userMessage);
};

// Get user-friendly error message based on error code
export const getLocationErrorMessage = (errorCode: LocationErrorCode): string => {
  const errorMessages: Record<LocationErrorCode, string> = {
    PERMISSION_DENIED: 'Location access is disabled. Please enable location services in your device settings and allow this app to access your location.',
    POSITION_UNAVAILABLE: 'Unable to determine your location. Please check if location services are enabled on your device and try again.',
    TIMEOUT: 'Location request timed out. Please ensure you have a stable connection and location services are enabled.',
    NETWORK_ERROR: 'Network is unavailable. Please check your internet connection and try again.',
    API_ERROR: 'Unable to retrieve location details. Please try again later.',
    UNKNOWN_ERROR: 'Unable to access your location. Please ensure location services are enabled and try again.'
  };

  return errorMessages[errorCode] || errorMessages.UNKNOWN_ERROR;
};

// Main geolocation function
export const getLocationAddress = async (): Promise<LocationResponse> => {
  return new Promise<LocationResponse>((resolve) => {
    Geolocation.getCurrentPosition(
      (position) => {
        const { latitude, longitude } = position.coords;
        const url: string = `https://maps.googleapis.com/maps/api/geocode/json?address=${latitude},${longitude}&key=${google_key}`;

        fetch(url)
          .then((res: Response) => res.json())
          .then((resJson: GeocodeResponse) => {

            console.log('resJson', resJson);

            if (resJson?.status === 'OK' && resJson.results[0]) {
              const result: GeocodeResult = resJson.results[0];
              const { street_address, city, state, zipcode, country }: ExtractedAddress =
                extractAddressFromComponents(result.address_components);

              resolve({
                success: true,
                location: {
                  street_address: result?.formatted_address || street_address,
                  city: city,
                  state: state,
                  zipcode: zipcode,
                  country: country,
                  lat: result.geometry.location.lat,
                  lon: result.geometry.location.lng,
                },
              });
            } else {
              resolve({
                success: false,
                error_code: 'API_ERROR',
                message: resJson.error_message || 'Failed to retrieve location data',
              });
            }
          })
          .catch((error: Error) => {
            console.error('Geocoding API Error:', error);
            resolve({
              success: false,
              error_code: 'NETWORK_ERROR',
              message: 'Network is unavailable. Please check your internet connection.',
            });
          });
      },
      (error: any) => {
        // Map geolocation error codes to our custom error codes
        let errorCode: LocationErrorCode = 'UNKNOWN_ERROR';

        switch (error.code) {
          case GeolocationErrorCode.PERMISSION_DENIED:
            errorCode = 'PERMISSION_DENIED';
            break;
          case GeolocationErrorCode.POSITION_UNAVAILABLE:
            errorCode = 'POSITION_UNAVAILABLE';
            break;
          case GeolocationErrorCode.TIMEOUT:
            errorCode = 'TIMEOUT';
            break;
          default:
            errorCode = 'UNKNOWN_ERROR';
        }

        resolve({
          success: false,
          error_code: errorCode,
          message: error.message,
        });
      },
      { enableHighAccuracy: false, timeout: 5000, maximumAge: 10000 }
    );
  });
};


/**
 * Get current device coordinates without making API calls
 * @returns Promise<CoordinatesResponse> - Returns coordinates or error
 */
export const getCurrentCoordinates = async (): Promise<CoordinatesResponse> => {
  return new Promise<CoordinatesResponse>((resolve) => {
    Geolocation.getCurrentPosition(
      (position) => {
        const { latitude, longitude } = position.coords;

        resolve({
          success: true,
          coordinates: {
            lat: latitude,
            lon: longitude,
          },
        });
      },
      (error: any) => {
        // Map geolocation error codes to our custom error codes
        let errorCode: LocationErrorCode = 'UNKNOWN_ERROR';

        switch (error.code) {
          case GeolocationErrorCode.PERMISSION_DENIED:
            errorCode = 'PERMISSION_DENIED';
            break;
          case GeolocationErrorCode.POSITION_UNAVAILABLE:
            errorCode = 'POSITION_UNAVAILABLE';
            break;
          case GeolocationErrorCode.TIMEOUT:
            errorCode = 'TIMEOUT';
            break;
          default:
            errorCode = 'UNKNOWN_ERROR';
        }

        resolve({
          success: false,
          error_code: errorCode,
          message: error.message,
        });
      },
      { enableHighAccuracy: false, timeout: 5000, maximumAge: 10000 }
    );
  });
};


/**
 * This method help to get device information from the device
 */
export const getDeviceInfo = async () => {
  try {
    const deviceType = DeviceInfo.getDeviceType(); // Sync
    const deviceId = await DeviceInfo.getUniqueId(); // Async
    const deviceName = await DeviceInfo.getDeviceName(); // Async

    store.dispatch(UtilitySlice.actions.setDeviceInfo({
      device_type: deviceType,
      device_id: deviceId,
      device_name: deviceName
    }));
  } catch (error) {
    console.error('Error getting device info:', error);
    throw error;
  }
}

/**
 * This method help to get device information from the store
 */
export const getDeviceState = () => {
  return store.getState().UtilitySlice.DEVICE_INFO;
}

export const downloadFile = async (certificateUrl: string) => {
  if (!certificateUrl) {
    Alert.alert('Error', 'Certificate URL not found');
    return;
  }

  try {
    if (Platform.OS === 'web') {
      if (typeof document !== 'undefined') {
        const link = document.createElement('a');
        link.href = certificateUrl;
        link.download = 'Certificate.pdf';
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
      } else {
        Alert.alert('Error', 'Document object is not available.');
      }
    } else {
      const supported = await Linking.canOpenURL(certificateUrl);
      if (supported) {
        await Linking.openURL(certificateUrl);
      } else {
        Alert.alert('Download Failed', 'Unable to download certificate.');
      }
    }
  } catch (error) {
    console.error('Certificate download error:', error);
    Alert.alert('Download Failed', 'An error occurred while downloading.');
  }
};



export const convertUTCToLocal = (timeString: string, date: string) => {
  // More concise null/undefined/empty check
  if (!timeString || timeString.trim() === '') {
    return '--:--';
  }

  try {
    // Remove milliseconds if present
    const cleanTime = timeString.split('.')[0];

    // Create UTC date object
    const utcDateTime = new Date(`${date}T${cleanTime}Z`);

    // Check if the date is valid
    if (isNaN(utcDateTime.getTime())) {
      return '--:--';
    }

    // Convert to local time and format as HH:MM
    const hours = utcDateTime.getHours().toString().padStart(2, '0');
    const minutes = utcDateTime.getMinutes().toString().padStart(2, '0');

    return `${hours}:${minutes}`;
  } catch (error) {
    console.warn('Error converting time:', error);
    return '--:--';
  }
};

export const convertDateToUTC = (dateString: string): string => {
  if (!dateString) return '';
  const localMoment = moment(dateString, 'YYYY-MM-DD');
  if (localMoment.isValid()) {
    return localMoment.toISOString();
  }
  return dateString;
};

export const convertTimeToUTC = (timeString: string, referenceDate?: string): string => {
  if (!timeString) return '';
  const dateToUse = referenceDate || moment().format('YYYY-MM-DD');
  const localMoment = moment(`${dateToUse} ${timeString}`, 'YYYY-MM-DD HH:mm');

  if (localMoment.isValid()) {
    return localMoment.utc().format('HH:mm');
  }
  return timeString;
};
