
/**
 * Formats a date string to MM/DD/YYYY format
 * @param dateString - The date string to format (e.g., YYYY-MM-DD or ISO string)
 * @returns The formatted date string in MM/DD/YYYY format, or the original string if invalid
 */
export const formatDate = (dateString: string | null | undefined): string => {
  if (!dateString) return '';
  
  // Check if it matches YYYY-MM-DD format
  const ymdMatch = /^\d{4}-\d{2}-\d{2}$/.test(dateString);
  
  // If it's already a simple YYYY-MM-DD string, we can split and rearrange
  if (ymdMatch) {
    const [year, month, day] = dateString.split('-');
    return `${month}/${day}/${year}`;
  }

  // Otherwise, try parsing as a date object
  const date = new Date(dateString);
  if (isNaN(date.getTime())) {
    return dateString;
  }

  const month = (date.getMonth() + 1).toString().padStart(2, '0');
  const day = date.getDate().toString().padStart(2, '0');
  const year = date.getFullYear();

  return `${month}/${day}/${year}`;
};

/**
 * Result of getEnabledDays
 * Returns a set of lowercase day names ('monday', 'tuesday', etc.) that are valid within the range.
 * If returns null, it means all days are valid.
 */
export const getValidDaysOfWeek = (startDateStr: string, endDateStr: string | null | undefined): Set<string> | null => {
  if (!startDateStr) return null; // No start date, assume all valid or handle elsewhere
  // If end date is not provided, treating it as indefinitely open, so all days valid
  if (!endDateStr) return null; 

  // Parse dates carefully. Assuming YYYY-MM-DD input usually. 
  // We use UTC to avoid timezone issues shifting the day of week unexpectedly for dates like "2026-02-10"
  const parseDate = (str: string) => {
    // If YYYY-MM-DD
    if (/^\d{4}-\d{2}-\d{2}$/.test(str)) {
      const parts = str.split('-').map(Number);
      return new Date(Date.UTC(parts[0], parts[1] - 1, parts[2]));
    }
    return new Date(str);
  };

  const start = parseDate(startDateStr);
  const end = parseDate(endDateStr);

  if (isNaN(start.getTime()) || isNaN(end.getTime())) return null;
  if (start > end) return new Set(); // Invalid range

  const diffTime = Math.abs(end.getTime() - start.getTime());
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24)); 

  // If range is large enough to cover all days (>=6 days difference means at least 7 days total span)
  if (diffDays >= 6) {
    return null;
  }

  const validDays = new Set<string>();
  const days = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'];

  // Iterate from start to end
  const current = new Date(start);
  while (current <= end) {
    validDays.add(days[current.getUTCDay()]);
    current.setUTCDate(current.getUTCDate() + 1);
  }

  return validDays;
};
