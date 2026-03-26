import React from 'react';
import '../../../styles/ScheduleDayBadges.css';
import TableError from './TableError';
import TableSkeleton from './TableSkeleton';

// Define a more flexible type for table data
type TableData = {
  [key: string]: unknown;
};

// Define schedule day entry structure

interface TableColumn<T extends TableData> {
  key: keyof T;
  header: string;
  render?: (value: unknown, row: T, index: number) => React.ReactNode;
}

interface TableProps<T extends TableData> {
  columns: TableColumn<T>[];
  data: T[];
  actions?: (row: T, index: number) => React.ReactNode;
  emptyMessage?: string;
  className?: string;
  isLoading?: boolean;
  isError?: boolean;
  errorMessage?: string;
  onRetry?: () => void;
  skeletonRows?: number;
  skeletonColumns?: number;
  errorIllustration?: string;
  errorHeight?: number | string;
}

// Copy of getStatusClass from Schedul.tsx

const getStatusClass = (status: string) => {
  switch (status) {
    case 'Accept':
      return 'completd';
    case 'Finished':
      return 'completd';
    case 'Reschedule':
      return 'on_going';
    case 'Ongoing':
      return 'on_going';
    case 'In Progress':
      return 'on_going';
    case 'On Going':
      return 'on_going';
    case 'OpenShift':
      return 'on_going';
    case 'Cancel':
      return 'cancel';
    case 'Paid':
      return 'completd';
    case 'Pending':
      return 'cancel';
    case 'Emergency':
      return 'emergency';
    case 'Available':
      return 'available';
    case 'Certified':
      return 'certified';
    case 'Completed':
      return 'completd';
    case 'Not Started':
      return 'on_going';
    default:
      return '';
  }
};
// Function to render schedule days as initials
const renderScheduleDays = (scheduleDays: unknown): React.ReactNode => {
  // Enhanced debug logging for better troubleshooting
  if (typeof scheduleDays === 'object') {
    console.log(
      'Schedule days structure:',
      JSON.stringify(scheduleDays, null, 2)
    );
  }

  // If it's a string that looks like JSON, try to parse it
  if (typeof scheduleDays === 'string') {
    if (scheduleDays.includes('[object Object]')) {
      console.log(
        'Found [object Object] string, data is not properly formatted'
      );
      return 'Schedule data needs formatting';
    }

    // Try to parse if it looks like a JSON string
    if (scheduleDays.startsWith('[') || scheduleDays.startsWith('{')) {
      try {
        scheduleDays = JSON.parse(scheduleDays);
        console.log('Parsed JSON string to object:', scheduleDays);
      } catch (e) {
        console.error('Failed to parse JSON string:', e);
      }
    }
  }

  // Process different data formats
  let processedData: Array<Record<string, unknown>> = [];

  // Handle object format (convert to array)
  if (
    scheduleDays &&
    typeof scheduleDays === 'object' &&
    !Array.isArray(scheduleDays)
  ) {
    try {
      // If it's an object with numeric keys (like {0: {...}, 1: {...}})
      const objKeys = Object.keys(scheduleDays);
      if (objKeys.length > 0) {
        processedData = objKeys.map(
          key =>
            (scheduleDays as Record<string, unknown>)[key] as Record<
              string,
              unknown
            >
        );
        console.log('Converted object to array:', processedData);
      }
    } catch (e) {
      console.error('Failed to process schedule days object:', e);
      return 'Invalid data format';
    }
  } else if (Array.isArray(scheduleDays)) {
    // If it's already an array, use it directly
    processedData = scheduleDays as Array<Record<string, unknown>>;
  } else if (!scheduleDays) {
    // Handle empty/null data
    return 'No schedule';
  } else {
    // Any other format we can't handle
    console.error('Unrecognized schedule days format:', scheduleDays);
    return 'Unsupported format';
  }

  // If after processing we have no valid entries, show a fallback message
  if (processedData.length === 0) {
    return 'No schedule';
  }

  // Extract useful information from each day entry
  const extractScheduleInfo = (entry: Record<string, unknown>) => {
    const day =
      typeof entry.day === 'string'
        ? entry.day
        : typeof entry.dayName === 'string'
        ? entry.dayName
        : typeof entry.name === 'string'
        ? entry.name
        : typeof entry.date === 'string'
        ? new Date(entry.date).toLocaleDateString('en-US', { weekday: 'long' })
        : null;
    const startTime =
      typeof entry.start_time === 'string'
        ? entry.start_time
        : typeof entry.startTime === 'string'
        ? entry.startTime
        : typeof entry.start === 'string'
        ? entry.start
        : '';
    const endTime =
      typeof entry.end_time === 'string'
        ? entry.end_time
        : typeof entry.endTime === 'string'
        ? entry.endTime
        : typeof entry.end === 'string'
        ? entry.end
        : '';
    const date =
      typeof entry.date === 'string'
        ? entry.date
        : typeof entry.schedule_date === 'string'
        ? entry.schedule_date
        : typeof entry.service_date === 'string'
        ? entry.service_date
        : '';

    const allFields = Object.entries(entry)
      .filter(([, value]) => value !== null && value !== undefined)
      .map(([key, value]) => {
        if (typeof value === 'object') {
          try {
            return `${key}: ${JSON.stringify(value)}`;
          } catch {
            return `${key}: [object]`;
          }
        }
        return `${key}: ${String(value)}`;
      });

    return {
      day,
      date,
      startTime,
      endTime,
      allFields,
    };
  };
  // Format time for tooltip (option to use 24h or 12h format)
  const formatTime = (time: string, use24Hour: boolean = false): string => {
    if (!time) return '';
    try {
      let hours: number, minutes: number;
      if (time.includes(':')) {
        [hours, minutes] = time.split(':').map(Number);
      } else if (!isNaN(Number(time))) {
        const timeNum = Number(time);
        hours = Math.floor(timeNum / 100);
        minutes = timeNum % 100;
      } else {
        return time;
      }
      if (use24Hour) {
        return `${hours.toString().padStart(2, '0')}:${minutes
          .toString()
          .padStart(2, '0')}`;
      } else {
        const period = hours >= 12 ? 'PM' : 'AM';
        const hours12 = hours % 12 || 12;
        return `${hours12}:${minutes.toString().padStart(2, '0')} ${period}`;
      }
    } catch {
      return time;
    }
  };
  const processedScheduleDays = processedData
    .map(extractScheduleInfo)
    .filter(entry => entry.day || entry.date || entry.startTime || entry.endTime);

  if (processedScheduleDays.length === 0) {
    return 'No valid schedule data';
  }
  const weekOrder = [
    'Sunday',
    'Monday',
    'Tuesday',
    'Wednesday',
    'Thursday',
    'Friday',
    'Saturday',
  ];
  const dayAbbreviations: Record<string, string> = {
    Sunday: 'Su',
    Monday: 'M',
    Tuesday: 'Tu',
    Wednesday: 'Wed',
    Thursday: 'Thu',
    Friday: 'F',
    Saturday: 'Sa',
  };

  const normalizedScheduleDays = [...processedScheduleDays].sort((a, b) => {
    const dateA = a.date ? new Date(a.date).getTime() : Number.MAX_SAFE_INTEGER;
    const dateB = b.date ? new Date(b.date).getTime() : Number.MAX_SAFE_INTEGER;
    if (dateA !== dateB) return dateA - dateB;

    const dayAIndex = a.day && weekOrder.includes(a.day) ? weekOrder.indexOf(a.day) : Number.MAX_SAFE_INTEGER;
    const dayBIndex = b.day && weekOrder.includes(b.day) ? weekOrder.indexOf(b.day) : Number.MAX_SAFE_INTEGER;
    return dayAIndex - dayBIndex;
  });

  return (
    <div className="schedule-days-initials">
      {normalizedScheduleDays.map((entry, index) => {
        const dayLabel = entry.day || 'Day';
        const dayAbbreviation =
          typeof dayLabel === 'string'
            ? dayAbbreviations[dayLabel] || dayLabel.slice(0, 3)
            : 'Day';

        const { startTime, endTime } = entry;
        const formattedStartTime24h = formatTime(startTime || '', true);
        const formattedEndTime24h = formatTime(endTime || '', true);
        const timeInfo24h =
          formattedStartTime24h && formattedEndTime24h
            ? `${formattedStartTime24h} - ${formattedEndTime24h}`
            : formattedStartTime24h ||
              formattedEndTime24h ||
              'No time specified';

        const tooltipParts = [
          `day: ${dayLabel}`,
          entry.date ? `date: ${entry.date}` : null,
          `time: ${timeInfo24h}`,
          ...entry.allFields.filter(
            field =>
              !field.startsWith('day:') &&
              !field.startsWith('date:') &&
              !field.startsWith('start_time:') &&
              !field.startsWith('end_time:') &&
              !field.startsWith('startTime:') &&
              !field.startsWith('endTime:')
          ),
        ].filter(Boolean) as string[];

        return (
          <span
            key={`${dayLabel}-${entry.date || ''}-${startTime}-${endTime}-${index}`}
            className="day-initial"
            title={tooltipParts.join(' | ')}
            data-day={dayLabel}
          >
            <span className="day-name">{dayAbbreviation}</span>
          </span>
        );
      })}
    </div>
  );
};

export default function Table<T extends TableData>({
  columns,
  data,
  actions,
  emptyMessage = 'No data available',
  className = 'table',
  isLoading = false,
  isError = false,
  errorMessage = "We couldn't load the data. Please try again.",
  onRetry,
  skeletonRows = 6,
  skeletonColumns,
  errorIllustration,
  errorHeight = 300,
}: TableProps<T>) {
  console.log(data, 'data from table');
  console.log(columns, 'columns');
  if (isLoading) {
    return (
      <TableSkeleton
        columns={skeletonColumns || columns.length + (actions ? 1 : 0)}
        rows={skeletonRows}
      />
    );
  }
  if (isError) {
    return (
      <TableError
        message={errorMessage}
        onRetry={onRetry}
        illustration={errorIllustration}
        height={errorHeight}
      />
    );
  }
  return (
    <table className={className}>
      <thead>
        <tr>
          {columns.map((column, index) => (
            <th key={index}>{column.header}</th>
          ))}
          {actions && <th>Actions</th>}
        </tr>
      </thead>
      <tbody>
        {data.length > 0 ? (
          data.map((row, rowIndex) => (
            <tr key={rowIndex}>
              {columns.map((column, colIndex) => (
                <td key={colIndex}>
                  {column.header.toLowerCase() === 'status' ? (
                    <span
                      className={`status-badge ${getStatusClass(
                        String(row[column.key])
                      )}`}
                    >
                      {row[column.key]?.toString()}
                    </span>
                  ) : column.key === 'schedule_days' ? (
                    renderScheduleDays(row[column.key])
                  ) : column.render ? (
                    column.render(row[column.key], row, rowIndex)
                  ) : (
                    row[column.key]?.toString() || '-'
                  )}
                </td>
              ))}
              {actions && <td>{actions(row, rowIndex)}</td>}
            </tr>
          ))
        ) : (
          <tr>
            <td
              colSpan={columns.length + (actions ? 1 : 0)}
              style={{ textAlign: 'center' }}
            >
              {emptyMessage}
            </td>
          </tr>
        )}
      </tbody>
    </table>
  );
}
