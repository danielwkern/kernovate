export const KERNOVATE_TIMEZONE = "America/Chicago";

/**
 * Format a Date or local datetime string for Google Calendar's `start`/`end` fields.
 * Pass either a Date object or a local "YYYY-MM-DDTHH:mm:ss" string.
 * Returns the dateTime + timeZone shape Google requires to interpret the time
 * correctly regardless of server timezone or DST.
 */
export function gcalDateTime(local: Date | string): { dateTime: string; timeZone: string } {
  let isoLocal: string;
  if (local instanceof Date) {
    const parts = new Intl.DateTimeFormat("en-CA", {
      timeZone: KERNOVATE_TIMEZONE,
      year: "numeric", month: "2-digit", day: "2-digit",
      hour: "2-digit", minute: "2-digit", second: "2-digit",
      hour12: false,
    }).formatToParts(local);
    const get = (type: string) => parts.find(p => p.type === type)?.value ?? "00";
    isoLocal = `${get("year")}-${get("month")}-${get("day")}T${get("hour")}:${get("minute")}:${get("second")}`;
  } else {
    isoLocal = local.replace(/(Z|[+-]\d{2}:\d{2})$/, "");
  }
  return { dateTime: isoLocal, timeZone: KERNOVATE_TIMEZONE };
}
