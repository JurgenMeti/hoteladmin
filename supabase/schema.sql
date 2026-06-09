-- Run this in Supabase SQL Editor after creating your project.

create table public.rooms (
  id uuid primary key default gen_random_uuid(),
  room_number text not null,
  price numeric(10, 2) not null check (price >= 0),
  created_at timestamptz not null default now()
);

create table public.bookings (
  id uuid primary key default gen_random_uuid(),
  room_id uuid not null references public.rooms (id) on delete cascade,
  start_date date not null,
  end_date date not null,
  created_at timestamptz not null default now(),
  check (end_date >= start_date)
);

create index bookings_room_id_idx on public.bookings (room_id);
create index bookings_dates_idx on public.bookings (start_date, end_date);

alter table public.rooms enable row level security;
alter table public.bookings enable row level security;

create policy "Authenticated users can select rooms"
  on public.rooms for select
  to authenticated
  using (true);

create policy "Authenticated users can insert rooms"
  on public.rooms for insert
  to authenticated
  with check (true);

create policy "Authenticated users can update rooms"
  on public.rooms for update
  to authenticated
  using (true)
  with check (true);

create policy "Authenticated users can delete rooms"
  on public.rooms for delete
  to authenticated
  using (true);

create policy "Authenticated users can select bookings"
  on public.bookings for select
  to authenticated
  using (true);

create policy "Authenticated users can insert bookings"
  on public.bookings for insert
  to authenticated
  with check (true);

create policy "Authenticated users can update bookings"
  on public.bookings for update
  to authenticated
  using (true)
  with check (true);

create policy "Authenticated users can delete bookings"
  on public.bookings for delete
  to authenticated
  using (true);
