import { WEDDING_DETAILS as W } from "../constants";

const title = `${W.groom} & ${W.bride} विवाह समारोह`;
const place = `${W.venue}, ${W.city}`;
const start = new Date(W.startsAt);
const end = new Date(start.getTime() + W.durationHours * 3600_000);
const stamp = (d) => d.toISOString().replace(/[-:]|\.\d{3}/g, "");

export function inviteLink(name, address = "") {
  const params = new URLSearchParams({ name: name.trim() });
  if (address.trim()) params.set("address", address.trim());
  return `${window.location.origin}/card?${params}`;
}

export function whatsappUrl(name, link, phone = "") {
  const text = `प्रिय ${name},\n${W.groom} & ${W.bride} के विवाह में आप सादर आमंत्रित हैं।\n${W.date}, ${W.time}\n\nआपका निमंत्रण:\n${link}`;
  return `https://wa.me/${phone}?text=${encodeURIComponent(text)}`;
}

export function rsvpUrl(name, coming) {
  const text = coming
    ? `नमस्ते, मैं ${name} विवाह में अवश्य आऊँगा/आऊँगी। 🎉`
    : `नमस्ते, मैं ${name} क्षमा चाहता/चाहती हूँ, नहीं आ पाऊँगा/पाऊँगी। शुभकामनाएँ! 🙏`;
  return `https://wa.me/${W.rsvpPhone}?text=${encodeURIComponent(text)}`;
}

export const mapUrl =
  W.mapUrl || `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(place)}`;

export const googleCalendarUrl = `https://calendar.google.com/calendar/render?${new URLSearchParams({
  action: "TEMPLATE",
  text: title,
  dates: `${stamp(start)}/${stamp(end)}`,
  location: place,
})}`;

export function downloadFile(content, type, fileName) {
  const url = URL.createObjectURL(new Blob([content], { type }));
  const a = document.createElement("a");
  a.href = url;
  a.download = fileName;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function downloadIcs() {
  const esc = (s) => s.replace(/[\;,]/g, "\\$&");
  const ics = [
    "BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Wedding Invitation//HI", "BEGIN:VEVENT",
    `UID:wedding-${stamp(start)}@invite`, `DTSTAMP:${stamp(new Date())}`,
    `DTSTART:${stamp(start)}`, `DTEND:${stamp(end)}`,
    `SUMMARY:${esc(title)}`, `LOCATION:${esc(place)}`,
    "BEGIN:VALARM", "TRIGGER:-P1D", "ACTION:DISPLAY", `DESCRIPTION:${esc(title)}`, "END:VALARM",
    "END:VEVENT", "END:VCALENDAR",
  ].join("\r\n");
  downloadFile(ics, "text/calendar", "wedding.ics");
}

export async function copyText(text) {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    window.prompt("Copy this:", text);
    return false;
  }
}
