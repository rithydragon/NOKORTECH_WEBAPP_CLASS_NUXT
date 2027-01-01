export const rtydate = (date: Date = new Date()) => {
  if (!(date instanceof Date)) {
    date = new Date(date);
  }

  // Handle invalid date
  if (isNaN(date.getTime())) {
    console.log("Invalid date passed:", date);
    return {
      date: new Date(),
      format: (formatString: string = 'MMMM dd, yyyy') => {
        return 'Invalid Date';
      }
    };
  }

  // Full names of days of the week
  const dayNames = [
    'Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'
  ];

  const monthNames = [
    'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
    'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'
  ];

  const monthFullNames = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'
  ];

  const tokens: Record<string, string> = {
    yyyy: String(date.getFullYear()), // Full year (e.g., 2025)
    yy: String(date.getFullYear()).slice(-2), // Last two digits of year (e.g., 25 for 2025)
    dddd: dayNames[date.getDay()], // Full weekday name (e.g., 'Monday')
    MMMM: monthFullNames[date.getMonth()], // Full month name (e.g., 'January')
    MMM: monthNames[date.getMonth()], // Abbreviated month name (e.g., 'Jan')
    MM: String(date.getMonth() + 1).padStart(2, '0'), // Month number (2-digit, e.g., '01')
    M: String(date.getMonth() + 1), // Month number (single digit)
    dd: String(date.getDate()).padStart(2, '0'), // Day number (2-digit, e.g., '09')
    d: String(date.getDate()), // Day number (single digit)
    hh: String(date.getHours() % 12 || 12).padStart(2, '0'), // 12-hour format hour (2-digit)
    h: String(date.getHours() % 12 || 12), // 12-hour format hour (single digit)
    HH: String(date.getHours()).padStart(2, '0'), // 24-hour format hour (2-digit)
    H: String(date.getHours()), // 24-hour format hour (single digit)
    mm: String(date.getMinutes()).padStart(2, '0'), // Minutes (2-digit)
    m: String(date.getMinutes()), // Minutes (single digit)
    ss: String(date.getSeconds()).padStart(2, '0'), // Seconds (2-digit)
    s: String(date.getSeconds()), // Seconds (single digit)
    a: date.getHours() < 12 ? 'am' : 'pm', // AM/PM (lowercase)
    A: date.getHours() < 12 ? 'AM' : 'PM' // AM/PM (uppercase)
  };

  return {
    date,
    format(formatString: string = 'MMMM dd, yyyy'): string {
      return formatString.replace(
        /yyyy|yy|dddd|MMMM|MMM|MM|M|dd|d|hh|h|HH|H|mm|m|ss|s|a|A/g,
        (match) => tokens[match] || match
      );
    }
  };
};
