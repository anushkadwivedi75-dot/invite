/**
 * CALENDAR INTEGRATION UTILITIES
 * ==============================
 * Google Calendar Deep Link & Downloadable .ICS File Generation
 * with reminders 1 week prior and 3 hours prior.
 */

import { WEDDING_DATA } from '@/config/weddingConfig';

export function getGoogleCalendarUrl(): string {
  const { calendarDetails, venue } = WEDDING_DATA;
  const baseUrl = "https://calendar.google.com/calendar/render?action=TEMPLATE";

  // 30 Jan 2027 11:00 AM IST = 2027-01-30T05:30:00Z
  // 31 Jan 2027 23:59 PM IST = 2027-01-31T18:29:00Z
  const startTime = "20270130T053000Z";
  const endTime = "20270131T182900Z";

  const params = new URLSearchParams({
    text: calendarDetails.title,
    dates: `${startTime}/${endTime}`,
    details: `${calendarDetails.description}\n\nVenue: ${venue.name}, ${venue.address}\nMaps: ${venue.googleMapsUrl}`,
    location: `${venue.name}, ${venue.address}`,
  });

  return `${baseUrl}&${params.toString()}`;
}

export function downloadIcsFile(): void {
  const { calendarDetails, venue } = WEDDING_DATA;

  const icsContent = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Vaishali Shukla and Rishabh Agrawal//Himalayan Wedding 2027//EN",
    "CALSCALE:GREGORIAN",
    "METHOD:PUBLISH",
    "BEGIN:VEVENT",
    `UID:wedding-vaishali-rishabh-2027@virasat-corbett`,
    `DTSTAMP:${new Date().toISOString().replace(/[-:]/g, "").split(".")[0]}Z`,
    "DTSTART:20270130T053000Z",
    "DTEND:20270131T182900Z",
    `SUMMARY:${calendarDetails.title}`,
    `DESCRIPTION:${calendarDetails.description.replace(/\n/g, "\\n")}\\n\\nVenue: ${venue.name}, ${venue.address}`,
    `LOCATION:${venue.name}, ${venue.address}`,
    "STATUS:CONFIRMED",
    // 1-week prior reminder
    "BEGIN:VALARM",
    "TRIGGER:-P7D",
    "ACTION:DISPLAY",
    "DESCRIPTION:Vaishali Shukla & Rishabh Agrawal's Himalayan Wedding is in 1 week! Pack your warm shawls & outfits.",
    "END:VALARM",
    // 3-hour prior reminder
    "BEGIN:VALARM",
    "TRIGGER:-PT3H",
    "ACTION:DISPLAY",
    "DESCRIPTION:Wedding celebrations commence in 3 hours at Virasat Resort, Jim Corbett!",
    "END:VALARM",
    "END:VEVENT",
    "END:VCALENDAR",
  ].join("\r\n");

  const blob = new Blob([icsContent], { type: "text/calendar;charset=utf-8" });
  const url = window.URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = "Vaishali-Shukla-Rishabh-Agrawal-Wedding-Corbett-2027.ics";
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
  window.URL.revokeObjectURL(url);
}
