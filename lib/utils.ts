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
  return isBookedOnDate(bookings, today);
}

export function isBookedOnDate(bookings: Booking[], date: string): boolean {
  return bookings.some((b) => b.start_date <= date && b.end_date >= date);
}

export function hasOverlappingBooking(
  bookings: Booking[],
  startDate: string,
  endDate: string
): boolean {
  return bookings.some(
    (b) => b.start_date <= endDate && b.end_date >= startDate
  );
}

export function getConflictingBookings(
  bookings: Booking[],
  startDate: string,
  endDate: string
): Booking[] {
  return bookings.filter(
    (b) => b.start_date <= endDate && b.end_date >= startDate
  );
}
