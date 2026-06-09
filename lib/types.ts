export type Room = {
  id: string;
  room_number: string;
  price: number;
  created_at: string;
};

export type Booking = {
  id: string;
  room_id: string;
  start_date: string;
  end_date: string;
  created_at: string;
};

export type RoomWithBookings = Room & {
  bookings: Booking[];
};
