"use client";

import { useState } from "react";
import { createClient } from "@/lib/supabase/client";
import type { RoomWithBookings } from "@/lib/types";
import { formatDateRange, isBookedToday } from "@/lib/utils";
import AddBookingForm from "./AddBookingForm";

type Props = {
  room: RoomWithBookings;
  onChanged: () => void;
};

export default function RoomCard({ room, onChanged }: Props) {
  const [deleting, setDeleting] = useState(false);
  const bookedToday = isBookedToday(room.bookings);

  async function handleDeleteRoom() {
    if (!confirm(`Delete Room ${room.room_number}? This removes all its bookings.`)) {
      return;
    }

    setDeleting(true);
    const supabase = createClient();
    await supabase.from("rooms").delete().eq("id", room.id);
    setDeleting(false);
    onChanged();
  }

  async function handleDeleteBooking(bookingId: string) {
    if (!confirm("Remove this booking?")) return;

    const supabase = createClient();
    await supabase.from("bookings").delete().eq("id", bookingId);
    onChanged();
  }

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h3 className="text-lg font-semibold text-slate-900">
            Room {room.room_number}
          </h3>
          <p className="mt-0.5 text-sm text-slate-600">
            ${Number(room.price).toFixed(2)} / night
          </p>
        </div>

        <div className="flex items-center gap-2">
          <span
            className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${
              bookedToday
                ? "bg-amber-100 text-amber-800"
                : "bg-emerald-100 text-emerald-800"
            }`}
          >
            {bookedToday ? "Booked today" : "Available"}
          </span>

          <button
            onClick={handleDeleteRoom}
            disabled={deleting}
            className="rounded-lg px-2 py-1 text-sm text-red-600 transition-colors hover:bg-red-50 disabled:opacity-60"
          >
            {deleting ? "Deleting…" : "Delete room"}
          </button>
        </div>
      </div>

      <div className="mt-4">
        <h4 className="text-sm font-medium text-slate-700">Booked dates</h4>
        {room.bookings.length === 0 ? (
          <p className="mt-1 text-sm text-slate-500">No bookings yet.</p>
        ) : (
          <ul className="mt-2 space-y-1.5">
            {room.bookings.map((booking) => (
              <li
                key={booking.id}
                className="flex items-center justify-between rounded-lg bg-slate-50 px-3 py-2 text-sm text-slate-700"
              >
                <span>{formatDateRange(booking.start_date, booking.end_date)}</span>
                <button
                  onClick={() => handleDeleteBooking(booking.id)}
                  className="text-xs text-red-600 hover:underline"
                >
                  Remove
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>

      <AddBookingForm roomId={room.id} onAdded={onChanged} />
    </div>
  );
}
