"use client";

import { useState } from "react";
import { createClient } from "@/lib/supabase/client";

type Props = {
  onAdded: () => void;
};

export default function AddRoomForm({ onAdded }: Props) {
  const [roomNumber, setRoomNumber] = useState("");
  const [price, setPrice] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);

    const parsedPrice = parseFloat(price);
    if (isNaN(parsedPrice) || parsedPrice < 0) {
      setError("Enter a valid price.");
      setLoading(false);
      return;
    }

    const supabase = createClient();
    const { error: insertError } = await supabase.from("rooms").insert({
      room_number: roomNumber.trim(),
      price: parsedPrice,
    });

    if (insertError) {
      setError(insertError.message);
      setLoading(false);
      return;
    }

    setRoomNumber("");
    setPrice("");
    setLoading(false);
    onAdded();
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="flex flex-col gap-3 rounded-xl border border-slate-200 bg-white p-4 shadow-sm sm:flex-row sm:items-end"
    >
      <div className="flex-1">
        <label htmlFor="room-number" className="block text-sm font-medium text-slate-700">
          Room number
        </label>
        <input
          id="room-number"
          type="text"
          value={roomNumber}
          onChange={(e) => setRoomNumber(e.target.value)}
          required
          placeholder="101"
          className="mt-1 block w-full rounded-lg border border-slate-300 px-3 py-2 text-slate-900 focus:border-slate-500 focus:outline-none focus:ring-1 focus:ring-slate-500"
        />
      </div>

      <div className="flex-1">
        <label htmlFor="price" className="block text-sm font-medium text-slate-700">
          Price per night
        </label>
        <input
          id="price"
          type="number"
          min="0"
          step="0.01"
          value={price}
          onChange={(e) => setPrice(e.target.value)}
          required
          placeholder="99.00"
          className="mt-1 block w-full rounded-lg border border-slate-300 px-3 py-2 text-slate-900 focus:border-slate-500 focus:outline-none focus:ring-1 focus:ring-slate-500"
        />
      </div>

      <button
        type="submit"
        disabled={loading}
        className="rounded-lg bg-slate-900 px-5 py-2 text-sm font-medium text-white transition-colors hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-60"
      >
        {loading ? "Adding…" : "Add room"}
      </button>

      {error && (
        <p className="text-sm text-red-600 sm:basis-full" role="alert">
          {error}
        </p>
      )}
    </form>
  );
}
