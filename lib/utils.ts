import type { Booking } from "./types";

export function formatDate(dateStr: string): string {
  const date = new Date(dateStr + "T00:00:00");
  return date.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

export function formatDateRange(start: string, end: string): string {
  return `${formatDate(start)} – ${formatDate(end)}`;
}

export function isBookedToday(bookings: Booking[]): boolean {
  const today = new Date().toISOString().slice(0, 10);
  return bookings.some(
    (b) => b.start_date <= today && b.end_date >= today
  );
}
