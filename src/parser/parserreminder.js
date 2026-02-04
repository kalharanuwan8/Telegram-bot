import dayjs from "dayjs";
import utc from "dayjs/plugin/utc.js";
import timezone from "dayjs/plugin/timezone.js";

// Configure dayjs with timezone support
dayjs.extend(utc);
dayjs.extend(timezone);

// Set default timezone to IST (India Standard Time - UTC+5:30)
dayjs.tz.setDefault("Asia/Kolkata");

/**
 * Parses a reminder message of the form:
 *   "<task> at <time>"
 *
 * Examples:
 *   "Buy milk at 6:30 pm"
 *   "Finish report at 18:00"
 *   "Call mom at 8 pm"
 */
export function parseReminder(text) {
  if (!text || typeof text !== "string") {
    return { error: "invalid_input" };
  }

  const normalized = text.trim();

  // Case-insensitive split on " at "
  const atIndex = normalized.toLowerCase().lastIndexOf(" at ");
  if (atIndex === -1) {
    return { error: "missing_at" };
  }

  const task = normalized.slice(0, atIndex).trim();
  const timePart = normalized.slice(atIndex + 4).trim();

  if (!task || !timePart) {
    return { error: "empty_parts" };
  }

  const remindAt = parseTimeToday(timePart);

  if (!remindAt) {
    return { error: "invalid_time_format" };
  }

  // Check if time is in the past (with 1 minute buffer)
  const now = dayjs.tz();
  if (remindAt.isBefore(now.subtract(1, "minute"))) {
    return {
      error: "time_in_past",
      enteredTime: timePart,
      parsedTime: remindAt.format("h:mm A")
    };
  }

  return {
    success: true,
    task,
    remindAt: remindAt.toDate()
  };
}

/**
 * Converts a time string into a Dayjs object for TODAY
 *
 * Supported formats:
 *  - 18:30, 18.30, 18 30
 *  - 6:30 pm, 6.30 PM, 6 32 pm
 *  - 8 pm, 8PM, 8 Pm (any case)
 */
function parseTimeToday(timeStr) {
  // Normalize input:
  // 1. Convert to lowercase for case-insensitive AM/PM
  // 2. Replace multiple spaces with single space
  let cleaned = timeStr
    .toLowerCase()
    .replace(/\s+/g, " ")
    .trim();

  // Replace dot or space between digits with colon
  // "6.32" or "6 32" → "6:32"
  cleaned = cleaned.replace(/(\d{1,2})[.\s](\d{2})/, "$1:$2");

  // Normalize spaces around am/pm
  cleaned = cleaned.replace(/\s*(am|pm)\s*/, " $1").trim();

  // Match:
  // hour (1–2 digits)
  // optional :minute
  // optional am/pm
  const match = cleaned.match(/^(\d{1,2})(?::(\d{2}))?\s*(am|pm)?$/);

  if (!match) {
    return null;
  }

  let hour = Number(match[1]);
  const minute = match[2] ? Number(match[2]) : 0;
  const meridiem = match[3];

  if (hour > 12 && meridiem) return null;
  if (hour > 23 || minute > 59) return null;

  // Convert to 24h if AM/PM exists
  if (meridiem) {
    if (meridiem === "pm" && hour !== 12) hour += 12;
    if (meridiem === "am" && hour === 12) hour = 0;
  }

  return dayjs().tz("Asia/Kolkata")
    .hour(hour)
    .minute(minute)
    .second(0)
    .millisecond(0);
}
