"use client";

import { useState } from "react";
import { createClient } from "@/lib/supabase/client";

type Props = {
  roomId: string;
  onAdded: () => void;
};

export default function AddBookingForm({ roomId, onAdded }: Props) {
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    if (endDate < startDate) {
      setError("End date must be on or after start date.");
      return;
    }

    setLoading(true);

    const supabase = createClient();
    const { error: insertError } = await supabase.from("bookings").insert({
      room_id: roomId,
      start_date: startDate,
      end_date: endDate,
    });

    if (insertError) {
      setError(insertError.message);
      setLoading(false);
      return;
    }

    setStartDate("");
    setEndDate("");
    setLoading(false);
    onAdded();
  }

  return (
    <form onSubmit={handleSubmit} className="mt-3 flex flex-col gap-2 sm:flex-row sm:items-end">
      <div>
        <label className="block text-xs font-medium text-slate-600">Check-in</label>
        <input
          type="date"
          value={startDate}
          onChange={(e) => setStartDate(e.target.value)}
          required
          className="mt-0.5 rounded-lg border border-slate-300 px-2 py-1.5 text-sm text-slate-900 focus:border-slate-500 focus:outline-none focus:ring-1 focus:ring-slate-500"
        />
      </div>

      <div>
        <label className="block text-xs font-medium text-slate-600">Check-out</label>
        <input
          type="date"
          value={endDate}
          onChange={(e) => setEndDate(e.target.value)}
          required
          className="mt-0.5 rounded-lg border border-slate-300 px-2 py-1.5 text-sm text-slate-900 focus:border-slate-500 focus:outline-none focus:ring-1 focus:ring-slate-500"
        />
      </div>

      <button
        type="submit"
        disabled={loading}
        className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-60"
      >
        {loading ? "Adding…" : "Add booking"}
      </button>

      {error && (
        <p className="text-xs text-red-600 sm:basis-full" role="alert">
          {error}
        </p>
      )}
    </form>
  );
}
