/**
 * Converts 24-hour time format (HH:mm or HH:mm:ss) to 12-hour AM/PM format
 * @param {string} time24 - Time in 24-hour format (e.g., "09:00", "17:30", "23:59:00")
 * @returns {string} - Time in 12-hour format (e.g., "9:00 AM", "5:30 PM", "11:59 PM")
 */
export const formatTo12Hour = (time24) => {
  if (!time24) return '';
  
  // Handle both HH:mm and HH:mm:ss formats
  const timeStr = time24.includes(':') ? time24.split(':').slice(0, 2).join(':') : time24;
  const [hours, minutes] = timeStr.split(':').map(Number);
  
  // Handle invalid time
  if (isNaN(hours) || isNaN(minutes)) return time24;
  
  const period = hours >= 12 ? 'PM' : 'AM';
  const hours12 = hours === 0 ? 12 : hours > 12 ? hours - 12 : hours;
  const minutesStr = String(minutes).padStart(2, '0');
  
  return `${hours12}:${minutesStr} ${period}`;
};

/**
 * Formats time according to global settings (time format and timezone)
 * @param {string} time - Time in 24-hour format (e.g., "09:00", "17:30", "23:59:00")
 * @param {Object} settings - Settings object from SettingsContext
 * @param {string} settings.timeFormat - '12' or '24'
 * @param {string} settings.timezone - IANA timezone identifier
 * @returns {string} - Formatted time string
 */
export const formatTime = (time, settings = {}) => {
  if (!time) return '';
  
  const { timeFormat = '12', timezone = 'UTC' } = settings;
  
  try {
    // Parse time and convert to specified timezone
    const timeStr = time.includes(':') ? time.split(':').slice(0, 2).join(':') : time;
    const [hours, minutes] = timeStr.split(':').map(Number);
    
    if (isNaN(hours) || isNaN(minutes)) return time;
    
    // Create a date object for today with the time
    const today = new Date();
    today.setUTCHours(hours, minutes, 0, 0);
    
    // Format according to timezone and format preference
    const options = {
      hour: 'numeric',
      minute: '2-digit',
      hour12: timeFormat === '12',
      timeZone: timezone,
    };
    
    return new Intl.DateTimeFormat('en-US', options).format(today);
  } catch (error) {
    console.error('Error formatting time:', error);
    // Fallback to simple format
    return timeFormat === '12' ? formatTo12Hour(time) : time;
  }
};

/**
 * Formats a time range according to global settings
 * @param {string} startTime - Start time in 24-hour format
 * @param {string} endTime - End time in 24-hour format
 * @param {Object} settings - Settings object from SettingsContext
 * @returns {string} - Formatted time range string
 */
export const formatTimeRange = (startTime, endTime, settings = {}) => {
  if (!startTime || !endTime) return '';
  
  const { timeFormat = '12' } = settings;
  
  // If no settings provided or using 12-hour format, use existing logic
  if (!settings.timezone && timeFormat === '12') {
    return `${formatTo12Hour(startTime)} - ${formatTo12Hour(endTime)}`;
  }
  
  // Use new formatTime function with settings
  return `${formatTime(startTime, settings)} - ${formatTime(endTime, settings)}`;
};
