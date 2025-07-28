import { useState, useEffect, useRef, useCallback } from 'react';

/**
 * Timer hook for checkin functionality with UTC time support
 * @param {string} utcCheckinTime - UTC time in format "HH:MM:SS.mmm" (e.g., "02:05:24.965")
 * @param {boolean} isActive - Whether timer should be running
 * @returns {Object} Timer data and formatted time
 */
export const useCheckinTimer = (utcCheckinTime = null, isActive = false) => {
  const [elapsedTime, setElapsedTime] = useState(0);
  const [formattedTime, setFormattedTime] = useState({
    hours: '00',
    minutes: '00',
    seconds: '00'
  });
  
  const intervalRef = useRef(null);

  // Convert UTC checkin time to local timestamp
  const getLocalCheckinTimestamp = useCallback((utcTimeString) => {
    if (!utcTimeString) return null;
    
    try {
      // Get today's date in UTC
      const today = new Date();
      const [time, milliseconds] = utcTimeString.split('.');
      const [hours, minutes, seconds] = time.split(':').map(Number);
      
      // Create UTC timestamp for today with the checkin time
      const utcCheckinDate = new Date(Date.UTC(
        today.getUTCFullYear(),
        today.getUTCMonth(),
        today.getUTCDate(),
        hours,
        minutes,
        seconds,
        milliseconds ? parseInt(milliseconds) : 0
      ));
      
      // Return the timestamp (automatically converts to local when used)
      return utcCheckinDate.getTime();
    } catch (error) {
      console.error('Error parsing UTC checkin time:', error);
      return null;
    }
  }, []);

  // Format seconds to HH:MM:SS
  const formatTime = useCallback((totalSeconds) => {
    const hours = Math.floor(totalSeconds / 3600);
    const minutes = Math.floor((totalSeconds % 3600) / 60);
    const seconds = totalSeconds % 60;

    return {
      hours: hours.toString().padStart(2, '0'),
      minutes: minutes.toString().padStart(2, '0'),
      seconds: seconds.toString().padStart(2, '0'),
      totalSeconds,
      totalMinutes: Math.floor(totalSeconds / 60),
      totalHours: hours
    };
  }, []);

  // Calculate elapsed time from UTC checkin to current local time
  const calculateElapsedTime = useCallback(() => {
    if (!utcCheckinTime) return 0;
    
    const checkinTimestamp = getLocalCheckinTimestamp(utcCheckinTime);
    if (!checkinTimestamp) return 0;
    
    // Current local time
    const now = new Date().getTime();
    const elapsed = Math.floor((now - checkinTimestamp) / 1000);
    
    return elapsed > 0 ? elapsed : 0;
  }, [utcCheckinTime, getLocalCheckinTimestamp]);

  // Update timer
  const updateTimer = useCallback(() => {
    const elapsed = calculateElapsedTime();
    setElapsedTime(elapsed);
    setFormattedTime(formatTime(elapsed));
  }, [calculateElapsedTime, formatTime]);

  // Start/stop timer based on isActive
  useEffect(() => {
    if (isActive && utcCheckinTime) {
      // Update immediately to show current elapsed time
      updateTimer();
      
      // Clear any existing interval
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
      
      // Start new interval to update every second
      intervalRef.current = setInterval(updateTimer, 1000);
    } else {
      // Stop timer
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
      
      // Reset to 00:00:00 when not active
      if (!isActive) {
        setElapsedTime(0);
        setFormattedTime({ hours: '00', minutes: '00', seconds: '00' });
      }
    }

    // Cleanup on unmount or dependency change
    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, [isActive, utcCheckinTime, updateTimer]);

  // Get formatted checkin time in local timezone for display
  const getFormattedLocalCheckinTime = useCallback(() => {
    if (!utcCheckinTime) return '--:-- --';
    
    try {
      const checkinTimestamp = getLocalCheckinTimestamp(utcCheckinTime);
      if (!checkinTimestamp) return '--:-- --';
      
      // Convert to local time and format
      const localDate = new Date(checkinTimestamp);
      
      // Format to 12-hour format with AM/PM
      return localDate.toLocaleTimeString('en-US', {
        hour: '2-digit',
        minute: '2-digit',
        hour12: true
      });
    } catch (error) {
      console.error('Error formatting local checkin time:', error);
      return '--:-- --';
    }
  }, [utcCheckinTime, getLocalCheckinTimestamp]);

  // Get timezone info
  const getTimezoneInfo = useCallback(() => {
    const timezone = Intl.DateTimeFormat().resolvedOptions().timeZone;
    const offsetMinutes = new Date().getTimezoneOffset();
    const offsetHours = Math.abs(offsetMinutes / 60);
    const offsetSign = offsetMinutes <= 0 ? '+' : '-';
    
    return {
      timezone,
      offset: `UTC${offsetSign}${offsetHours.toString().padStart(2, '0')}:${Math.abs(offsetMinutes % 60).toString().padStart(2, '0')}`
    };
  }, []);

  return {
    // Timer values
    elapsedTime,
    formattedTime,
    
    // Checkin info (converted to local time)
    utcCheckinTime,
    localCheckinTime: getFormattedLocalCheckinTime(),
    checkinTimeFormatted: getFormattedLocalCheckinTime(), // Alias for backward compatibility
    
    // Timer state
    isRunning: !!intervalRef.current,
    
    // Timezone info
    timezoneInfo: getTimezoneInfo(),
    
    // Utility
    calculateElapsedTime
  };
};

// Hook specifically for your API response format with UTC support
export const useApiCheckinTimer = (apiResponse = null) => {
  const utcCheckinTime = apiResponse?.checkin || null;
  const isLoggedIn = apiResponse?.is_logged_in || false;
  
  const timer = useCheckinTimer(utcCheckinTime, isLoggedIn);
  
  return {
    ...timer,
    checkinId: apiResponse?.checkin_id || null,
    isLoggedIn,
    
    // Additional info for debugging
    originalUtcTime: utcCheckinTime,
    isTimerActive: isLoggedIn && !!utcCheckinTime
  };
};

// Alternative hook if you want to pass full UTC datetime string
export const useUtcDateTimeTimer = (utcDateTime = null, isActive = false) => {
  const [elapsedTime, setElapsedTime] = useState(0);
  const [formattedTime, setFormattedTime] = useState({
    hours: '00',
    minutes: '00',
    seconds: '00'
  });
  
  const intervalRef = useRef(null);

  // Calculate elapsed time from UTC datetime to current local time
  const calculateElapsedTime = useCallback(() => {
    if (!utcDateTime) return 0;
    
    try {
      // Parse UTC datetime (e.g., "2025-01-28T02:05:24.965Z")
      const checkinTimestamp = new Date(utcDateTime).getTime();
      if (isNaN(checkinTimestamp)) return 0;
      
      // Current local time
      const now = new Date().getTime();
      const elapsed = Math.floor((now - checkinTimestamp) / 1000);
      
      return elapsed > 0 ? elapsed : 0;
    } catch (error) {
      console.error('Error calculating elapsed time:', error);
      return 0;
    }
  }, [utcDateTime]);

  // Format seconds to HH:MM:SS
  const formatTime = useCallback((totalSeconds) => {
    const hours = Math.floor(totalSeconds / 3600);
    const minutes = Math.floor((totalSeconds % 3600) / 60);
    const seconds = totalSeconds % 60;

    return {
      hours: hours.toString().padStart(2, '0'),
      minutes: minutes.toString().padStart(2, '0'),
      seconds: seconds.toString().padStart(2, '0'),
      totalSeconds,
      totalMinutes: Math.floor(totalSeconds / 60),
      totalHours: hours
    };
  }, []);

  // Update timer
  const updateTimer = useCallback(() => {
    const elapsed = calculateElapsedTime();
    setElapsedTime(elapsed);
    setFormattedTime(formatTime(elapsed));
  }, [calculateElapsedTime, formatTime]);

  // Timer effect
  useEffect(() => {
    if (isActive && utcDateTime) {
      updateTimer();
      
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
      
      intervalRef.current = setInterval(updateTimer, 1000);
    } else {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
      
      if (!isActive) {
        setElapsedTime(0);
        setFormattedTime({ hours: '00', minutes: '00', seconds: '00' });
      }
    }

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, [isActive, utcDateTime, updateTimer]);

  // Get formatted local checkin time
  const getFormattedLocalTime = useCallback(() => {
    if (!utcDateTime) return '--:-- --';
    
    try {
      const localDate = new Date(utcDateTime);
      return localDate.toLocaleTimeString('en-US', {
        hour: '2-digit',
        minute: '2-digit',
        hour12: true
      });
    } catch (error) {
      return '--:-- --';
    }
  }, [utcDateTime]);

  return {
    elapsedTime,
    formattedTime,
    localCheckinTime: getFormattedLocalTime(),
    isRunning: !!intervalRef.current,
    calculateElapsedTime
  };
};