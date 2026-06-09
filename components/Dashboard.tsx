"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import type { RoomWithBookings } from "@/lib/types";
import AddRoomForm from "./AddRoomForm";
import AvailabilityChecker from "./AvailabilityChecker";
import RoomCard from "./RoomCard";

export default function Dashboard() {
  const router = useRouter();
  const [rooms, setRooms] = useState<RoomWithBookings[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchRooms = useCallback(async () => {
    setError(null);
    const supabase = createClient();

    const { data: roomsData, error: roomsError } = await supabase
      .from("rooms")
      .select("*")
      .order("room_number");

    if (roomsError) {
      setError(roomsError.message);
      setLoading(false);
      return;
    }

    const { data: bookingsData, error: bookingsError } = await supabase
      .from("bookings")
      .select("*")
      .order("start_date");

    if (bookingsError) {
      setError(bookingsError.message);
      setLoading(false);
      return;
    }

    const roomsWithBookings: RoomWithBookings[] = (roomsData ?? []).map((room) => ({
      ...room,
      price: Number(room.price),
      bookings: (bookingsData ?? []).filter((b) => b.room_id === room.id),
    }));

    setRooms(roomsWithBookings);
    setLoading(false);
  }, []);

  useEffect(() => {
    fetchRooms();
  }, [fetchRooms]);

  async function handleLogout() {
    const supabase = createClient();
    await supabase.auth.signOut();
    router.push("/login");
    router.refresh();
  }

  return (
    <div className="min-h-full bg-slate-100">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-3xl items-center justify-between px-4 py-4">
          <h1 className="text-xl font-semibold text-slate-900">Room Management</h1>
          <button
            onClick={handleLogout}
            className="rounded-lg border border-slate-300 px-3 py-1.5 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50"
          >
            Logout
          </button>
        </div>
      </header>

      <main className="mx-auto max-w-3xl space-y-6 px-4 py-8">
        {!loading && !error && (
          <AvailabilityChecker rooms={rooms} />
        )}

        <section>
          <h2 className="mb-3 text-sm font-medium text-slate-700">Add a room</h2>
          <AddRoomForm onAdded={fetchRooms} />
        </section>

        <section>
          <h2 className="mb-3 text-sm font-medium text-slate-700">
            Rooms ({rooms.length})
          </h2>

          {loading && (
            <p className="text-sm text-slate-500">Loading rooms…</p>
          )}

          {error && (
            <p className="text-sm text-red-600" role="alert">
              {error}
            </p>
          )}

          {!loading && !error && rooms.length === 0 && (
            <p className="rounded-xl border border-dashed border-slate-300 bg-white p-8 text-center text-sm text-slate-500">
              No rooms yet. Add your first room above.
            </p>
          )}

          <div className="space-y-4">
            {rooms.map((room) => (
              <RoomCard key={room.id} room={room} onChanged={fetchRooms} />
            ))}
          </div>
        </section>
      </main>
    </div>
  );
}
