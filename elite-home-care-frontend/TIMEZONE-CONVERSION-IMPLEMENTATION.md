# Timezone Conversion Implementation for Scheduling

## Overview
This document describes the timezone conversion implementation for the Elite Home Care React scheduling system. The system automatically converts user's local timezone times to UTC when submitting schedules, and converts UTC times back to local timezone when displaying schedules.

## Problem Statement
When scheduling care services across different timezones, it's critical to maintain consistency. The system needed to:
1. Accept user input in their local timezone
2. Send UTC times to the backend for consistent storage
3. Display schedules in the user's local timezone when viewing

**Example**: If a user in IST (UTC+5:30) sets a start time of 18:00, the system should:
- Accept 18:00 as local time
- Convert to 12:30 UTC
- Send 12:30 to backend
- When viewing, convert 12:30 UTC back to 18:00 IST

## Implementation Files

### 1. **Timezone Utility Library** (`src/utils/timezoneUtils.ts`)
Core utility functions for timezone conversion:

#### Key Functions:
- **`convertLocalToUTC(localTime, dateString?)`**
  - Converts local time to UTC
  - Handles day wraparound (e.g., if converting to UTC shows previous/next day)
  - Returns: `{ utcTime, dateAdjustment, dayShift }`

- **`convertUTCToLocal(utcTime, dateString?)`**
  - Converts UTC time to local time
  - Handles day wraparound
  - Returns: `{ localTime, dateAdjustment, dayShift }`

- **`adjustDate(dateString, dayAdjustment)`**
  - Adjusts dates when time conversions cause day shifts
  - Used to maintain correct date when time conversion exceeds 24 hours

- **`getTimezoneInfo()`**
  - Returns user's timezone name and offset
  - Used for display and logging

- **`getUserTimezoneOffset()`**
  - Returns timezone offset in minutes
  - Positive for timezones behind UTC, negative for timezones ahead

### 2. **AddSchedule Component** (`src/components/AddSchedule.tsx`)
Updated to:
- Convert all schedule times from local to UTC before submission
- Track date adjustments from time conversions
- Display timezone information to users
- Log conversion details for debugging

**Key Changes**:
```tsx
// Import timezone utilities
import {
  convertLocalToUTC,
  adjustDate,
  getTimezoneInfo,
} from '../utils/timezoneUtils';

// In onSubmit handler:
const tzInfo = getTimezoneInfo();
console.log('User Timezone:', tzInfo.name, tzInfo.offset);

// For each day with scheduling:
const startConversion = convertLocalToUTC(start_time, values.start_date);
convertedScheduleDays[day] = {
  start_time: startConversion.utcTime,
  end_time: endConversion.utcTime,
};

// Adjust dates if needed
if (startDateAdjustment !== 0) {
  adjustedStartDate = adjustDate(values.start_date, startDateAdjustment);
}
```

### 3. **EditSchedule Component** (`src/components/EditSchedule.tsx`)
Same conversion logic as AddSchedule:
- Converts local times to UTC before updating
- Displays timezone information
- Handles date adjustments

### 4. **useScheduling Hook** (`src/hooks/useScheduling.ts`)
Updated to:
- Convert UTC times from API to local timezone
- Apply date adjustments when times cross day boundaries
- Handle both object and array formats of schedule_days

**Key Changes**:
```tsx
// Inside fetcher:
const convertedSchedules = data?.data?.schedules.map((schedule: any) =>
  convertScheduleUTCToLocal(schedule)
);

return {
  schedules: convertedSchedules,
  // ...
};
```

### 5. **useScheduleDetail Hook** (`src/hooks/useScheduleDetail.ts`)
Updated to:
- Convert UTC times to local when fetching schedule details
- Handle both array and object formats of schedule_days
- Support editing schedules with correct timezone display

## Example Conversion Flow

### When Creating a Schedule (IST timezone example):
1. **User Input**: Monday 18:00 - 22:00 (local IST time)
2. **Timezone**: IST (UTC+5:30)
3. **Conversion**:
   - Start: 18:00 IST → 12:30 UTC
   - End: 22:00 IST → 16:30 UTC
4. **Backend Receives**: `{ start_time: "12:30", end_time: "16:30" }`

### When Viewing a Schedule (IST timezone example):
1. **API Returns**: `{ start_time: "12:30", end_time: "16:30" }` (UTC)
2. **Conversion**:
   - Start: 12:30 UTC → 18:00 IST
   - End: 16:30 UTC → 22:00 IST
3. **User Sees**: Monday 18:00 - 22:00 (local time)

## Day Wraparound Handling

When time conversions cause a schedule to shift to a different day:

**Example - IST timezone at midnight boundary**:
```
Local: Sunday 00:30 IST
UTC: Saturday 19:00 (previous day)
dateAdjustment: -1 (shift to previous day)
```

The system automatically:
1. Adjusts the time to the previous day
2. Adjusts the schedule_dates accordingly
3. Logs the shift for debugging

## UI/UX Enhancements

### Timezone Information Display
Both AddSchedule and EditSchedule now display:
```
📍 Your Timezone: IST (UTC+5:30)
Times will be automatically converted to UTC when submitted.
```

This appears in the "Schedule Days" step to inform users about the automatic conversion.

## Browser Compatibility
Uses standard JavaScript APIs:
- `Date()` for current timezone detection
- `Intl.DateTimeFormat()` for timezone name
- JavaScript arithmetic for time calculations

Works across all modern browsers and supports all IANA timezones.

## Testing Recommendations

### Test Cases:
1. **Standard conversion**: Create schedule at noon in any timezone
2. **Day boundary**: Create schedule that spans UTC day boundary
3. **Half-hour offsets**: Test with timezones like IST (UTC+5:30), Nepal (UTC+5:45)
4. **DST transitions**: Test during daylight saving time changes
5. **Editing**: Edit a schedule and verify times are still correct
6. **Multiple timezones**: Create schedules in different user timezones

### Browser Console Logs:
The system logs detailed conversion info:
```
User Timezone: IST UTC+5:30
monday start_time conversion: 18:00 (local) -> 12:30 (UTC)
monday end_time conversion: 22:00 (local) -> 16:30 (UTC)
Submitting to backend (UTC times): {...}
```

## Future Enhancements
1. **Timezone Selection**: Allow users to select a timezone different from their browser's
2. **Conversion Preview**: Show converted times before submission
3. **Recurring Schedules**: Handle recurring schedules with timezone awareness
4. **Schedule History**: Track timezone conversions for audit trails
5. **Batch Operations**: Handle timezone conversion for bulk schedule operations

## API Integration Notes

### Add Schedule Endpoint
```
POST /api/v1/agency/add-schedule
Body: {
  schedule_days: {
    monday: { start_time: "12:30", end_time: "16:30" },
    ...
  },
  start_date: "2026-03-23",  // May be adjusted if time conversion shifts date
  end_date: "2026-06-30",
  ...
}
```

### View Schedule Endpoint
```
GET /api/v1/agency/view-all-schedule
Response: {
  schedule_days: {
    monday: { start_time: "12:30", end_time: "16:30" },  // UTC times from API
    ...
  },
  ...
}
// Frontend converts these UTC times to local before display
```

## Troubleshooting

### Times are off by several hours
- Check the browser's system timezone settings
- Verify the API is sending UTC times
- Check browser console logs for conversion details

### Dates are shifted
- This is expected if times cross day boundaries
- System automatically adjusts dates accordingly
- Check console logs for `dateAdjustment` values

### Half-hour timezone offsets not working
- System supports all IANA timezones including half-hour offsets (IST, Nepal, etc.)
- If not working, check timezone name in browser DevTools:
  ```javascript
  new Intl.DateTimeFormat().resolvedOptions().timeZone
  ```

## Code References
- Timezone Utilities: [src/utils/timezoneUtils.ts](src/utils/timezoneUtils.ts)
- AddSchedule: [src/components/AddSchedule.tsx](src/components/AddSchedule.tsx#L1)
- useScheduling Hook: [src/hooks/useScheduling.ts](src/hooks/useScheduling.ts)
- EditSchedule: [src/components/EditSchedule.tsx](src/components/EditSchedule.tsx#L1)
