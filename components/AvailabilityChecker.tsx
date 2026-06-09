"use client";

import { useState } from "react";
import type { RoomWithBookings } from "@/lib/types";
import {
  formatDateRange,
  getConflictingBookings,
  hasOverlappingBooking,
} from "@/lib/utils";

type Props = {
  rooms: RoomWithBookings[];
};

export default function AvailabilityChecker({ rooms }: Props) {
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [checked, setChecked] = useState(false);

  function handleCheck(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    if (!startDate || !endDate) {
      setError("Select both check-in and check-out dates.");
      return;
    }

    if (endDate < startDate) {
      setError("Check-out must be on or after check-in.");
      return;
    }

    setChecked(true);
  }

  const availableRooms = checked
    ? rooms.filter((room) => !hasOverlappingBooking(room.bookings, startDate, endDate))
    : [];

  const unavailableRooms = checked
    ? rooms.filter((room) => hasOverlappingBooking(room.bookings, startDate, endDate))
    : [];

  return (
    <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
      <h2 className="text-sm font-medium text-slate-700">Check availability</h2>
      <p className="mt-1 text-sm text-slate-500">
        Pick dates to see which rooms are free for that stay.
      </p>

      <form
        onSubmit={handleCheck}
        className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-end"
      >
        <div>
          <label htmlFor="avail-check-in" className="block text-xs font-medium text-slate-600">
            Check-in
          </label>
          <input
            id="avail-check-in"
            type="date"
            value={startDate}
            onChange={(e) => {
              setStartDate(e.target.value);
              setChecked(false);
            }}
            className="mt-0.5 rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-slate-500 focus:outline-none focus:ring-1 focus:ring-slate-500"
          />
        </div>

        <div>
          <label htmlFor="avail-check-out" className="block text-xs font-medium text-slate-600">
            Check-out
          </label>
          <input
            id="avail-check-out"
            type="date"
            value={endDate}
            onChange={(e) => {
              setEndDate(e.target.value);
              setChecked(false);
            }}
            className="mt-0.5 rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-slate-500 focus:outline-none focus:ring-1 focus:ring-slate-500"
          />
        </div>

        <button
          type="submit"
          className="rounded-lg bg-slate-900 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-slate-800"
        >
          Check availability
        </button>
      </form>

      {error && (
        <p className="mt-3 text-sm text-red-600" role="alert">
          {error}
        </p>
      )}

      {checked && !error && (
        <div className="mt-5 space-y-4">
          <div>
            <h3 className="text-sm font-medium text-emerald-800">
              Available ({availableRooms.length})
            </h3>
            {availableRooms.length === 0 ? (
              <p className="mt-1 text-sm text-slate-500">
                No rooms free for {formatDateRange(startDate, endDate)}.
              </p>
            ) : (
              <ul className="mt-2 space-y-2">
                {availableRooms.map((room) => (
                  <li
                    key={room.id}
                    className="flex items-center justify-between rounded-lg bg-emerald-50 px-3 py-2 text-sm"
                  >
                    <span className="font-medium text-slate-900">
                      Room {room.room_number}
                    </span>
                    <span className="text-slate-600">
                      ${Number(room.price).toFixed(2)} / night
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </div>

          {unavailableRooms.length > 0 && (
            <div>
              <h3 className="text-sm font-medium text-amber-800">
                Not available ({unavailableRooms.length})
              </h3>
              <ul className="mt-2 space-y-2">
                {unavailableRooms.map((room) => {
                  const conflicts = getConflictingBookings(
                    room.bookings,
                    startDate,
                    endDate
                  );
                  return (
                    <li
                      key={room.id}
                      className="rounded-lg bg-amber-50 px-3 py-2 text-sm"
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-medium text-slate-900">
                          Room {room.room_number}
                        </span>
                        <span className="text-slate-600">
                          ${Number(room.price).toFixed(2)} / night
                        </span>
                      </div>
                      <p className="mt-1 text-xs text-amber-800">
                        Booked:{" "}
                        {conflicts
                          .map((b) => formatDateRange(b.start_date, b.end_date))
                          .join(", ")}
                      </p>
                    </li>
                  );
                })}
              </ul>
            </div>
          )}
        </div>
      )}
    </section>
  );
}
