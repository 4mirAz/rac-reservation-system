-- ==============================================================================
-- RAC SHARED RESOURCE RESERVATION SYSTEM
-- Migration 001: Schema Awal, Enums, Tables, RLS, Functions & Triggers
-- Sumber: DATABASE.md & PRD.md
-- ==============================================================================

-- 1. Enums
create type user_role as enum ('staff', 'admin', 'it_admin');
create type account_status as enum ('pending', 'active', 'suspended');
create type resource_type as enum ('meeting_room', 'equipment');
create type booking_status as enum ('pending', 'partially_approved', 'approved', 'rejected', 'cancelled', 'completed', 'overdue_return');
create type approval_part as enum ('room', 'equipment');
create type approval_decision as enum ('pending', 'approved', 'rejected');
create type notification_type as enum (
  'booking_submitted',
  'booking_approved',
  'booking_rejected',
  'booking_cancelled',
  'reminder',
  'return_overdue',
  'waiting_list_available',
  'cancel_request'
);

-- 2. Table: profiles (1 row untuk setiap user Auth)
create table profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null,
  email text not null unique,
  department text,
  phone text,
  role user_role not null default 'staff',
  status account_status not null default 'pending',
  preferred_language text not null default 'ms', -- 'ms' | 'en'
  theme text not null default 'light', -- 'light' | 'dark'
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint check_rac_email check (email ilike '%@rac.gov.my')
);

-- 3. Table: resources
create table resources (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  type resource_type not null,
  capacity int, -- untuk meeting_room sahaja
  location text,
  facilities text,
  total_quantity int not null default 1, -- untuk equipment
  image_url text,
  status text not null default 'active', -- active | maintenance | damaged | inactive
  created_by uuid references profiles(id),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint check_capacity check (type != 'meeting_room' or (capacity is not null and capacity > 0)),
  constraint check_quantity check (type != 'equipment' or total_quantity > 0)
);

-- 4. Table: bookings
create table bookings (
  id uuid primary key default gen_random_uuid(),
  reference_code text not null unique, -- Contoh: RAC-2026-0042
  user_id uuid not null references profiles(id),
  title text not null,
  purpose text,
  start_at timestamptz not null,
  end_at timestamptz not null,
  status booking_status not null default 'pending',
  cancel_reason text,
  cancel_requested_at timestamptz,
  cancel_request_reason text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint valid_time check (end_at > start_at),
  constraint min_duration check (end_at - start_at >= interval '30 minutes'),
  constraint max_duration check (end_at - start_at <= interval '8 hours')
);

-- 5. Table: booking_items
create table booking_items (
  id uuid primary key default gen_random_uuid(),
  booking_id uuid not null references bookings(id) on delete cascade,
  resource_id uuid not null references resources(id),
  quantity int not null default 1,
  returned_at timestamptz,
  return_confirmed_by uuid references profiles(id),
  created_at timestamptz not null default now()
);

-- 6. Table: approvals
create table approvals (
  id uuid primary key default gen_random_uuid(),
  booking_id uuid not null references bookings(id) on delete cascade,
  part approval_part not null, -- room | equipment
  decision approval_decision not null default 'pending',
  decided_by uuid references profiles(id),
  note text, -- Wajib jika rejected
  decided_at timestamptz,
  created_at timestamptz not null default now(),
  unique (booking_id, part)
);

-- 7. Table: waiting_list
create table waiting_list (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references profiles(id),
  resource_id uuid not null references resources(id),
  desired_start timestamptz not null,
  desired_end timestamptz not null,
  status text not null default 'waiting', -- waiting | notified | claimed | expired | left
  notified_at timestamptz,
  expires_at timestamptz, -- notified_at + 2 jam
  created_at timestamptz not null default now()
);

-- 8. Table: notifications
create table notifications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references profiles(id),
  type notification_type not null,
  booking_id uuid references bookings(id) on delete set null,
  title text not null,
  body text not null,
  is_read boolean not null default false,
  created_at timestamptz not null default now()
);

-- 9. Indeks untuk prestasi tinggi
create index idx_profiles_email on profiles(email);
create index idx_bookings_user on bookings(user_id);
create index idx_bookings_time on bookings(start_at, end_at);
create index idx_booking_items_resource on booking_items(resource_id);
create index idx_booking_items_booking on booking_items(booking_id);
create index idx_approvals_booking on approvals(booking_id);
create index idx_notifications_user on notifications(user_id, is_read);
create index idx_waiting_resource on waiting_list(resource_id, status, created_at);

-- 10. Fungsi Helper Database

-- Helper: Dapatkan role user semasa
create or replace function current_user_role()
returns user_role
language sql
security definer
stable
as $$
  select role from public.profiles where id = auth.uid();
$$;

-- Helper: Semak akaun aktif
create or replace function is_account_active()
returns boolean
language sql
security definer
stable
as $$
  select exists (
    select 1 from public.profiles
    where id = auth.uid() and status = 'active'
  );
$$;

-- Jana nombor rujukan berturutan: RAC-YYYY-XXXX
create sequence if not exists booking_ref_seq;

create or replace function generate_reference_code()
returns text
language plpgsql
as $$
declare
  v_year text;
  v_seq int;
  v_code text;
begin
  v_year := to_char(now() at time zone 'Asia/Kuala_Lumpur', 'YYYY');
  v_seq := nextval('booking_ref_seq');
  v_code := 'RAC-' || v_year || '-' || lpad((v_seq % 10000)::text, 4, '0');
  return v_code;
end;
$$;

-- Semak pertembungan masa (conflict detection)
create or replace function check_overlap(
  p_resource_id uuid,
  p_start timestamptz,
  p_end timestamptz,
  p_exclude_booking_id uuid default null
)
returns boolean
language plpgsql
security definer
as $$
declare
  v_overlap boolean;
begin
  select exists (
    select 1
    from public.booking_items bi
    join public.bookings b on b.id = bi.booking_id
    where bi.resource_id = p_resource_id
      and (p_exclude_booking_id is null or b.id != p_exclude_booking_id)
      and b.status in ('pending', 'partially_approved', 'approved')
      and (b.start_at < p_end and b.end_at > p_start)
  ) into v_overlap;
  
  return v_overlap;
end;
$$;

-- Kira baki kuantiti peralatan semasa julat masa
create or replace function available_quantity(
  p_resource_id uuid,
  p_start timestamptz,
  p_end timestamptz
)
returns int
language plpgsql
security definer
as $$
declare
  v_total int;
  v_used int;
begin
  select coalesce(total_quantity, 1) into v_total
  from public.resources
  where id = p_resource_id;

  select coalesce(sum(bi.quantity), 0) into v_used
  from public.booking_items bi
  join public.bookings b on b.id = bi.booking_id
  where bi.resource_id = p_resource_id
    and b.status in ('pending', 'partially_approved', 'approved')
    and bi.returned_at is null
    and (b.start_at < p_end and b.end_at > p_start);

  return greatest(0, coalesce(v_total, 1) - v_used);
end;
$$;

-- Trigger: Buat profil automatik apabila user Auth didaftarkan
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = public
as $$
begin
  insert into public.profiles (
    id,
    full_name,
    email,
    department,
    phone,
    role,
    status,
    preferred_language,
    theme
  )
  values (
    new.id,
    coalesce(new.raw_user_meta_data->>'full_name', 'Staff RAC'),
    new.email,
    new.raw_user_meta_data->>'department',
    new.raw_user_meta_data->>'phone',
    'staff',
    'pending',
    coalesce(new.raw_user_meta_data->>'preferred_language', 'ms'),
    'light'
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

create or replace trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- ==============================================================================
-- 11. ROW LEVEL SECURITY (RLS) POLICIES
-- WAJIB: Jangan matikan RLS!
-- ==============================================================================

alter table profiles enable row level security;
alter table resources enable row level security;
alter table bookings enable row level security;
alter table booking_items enable row level security;
alter table approvals enable row level security;
alter table waiting_list enable row level security;
alter table notifications enable row level security;

-- PROFILES POLICIES
-- Staff boleh baca profile sendiri; Admin & IT Admin boleh baca semua
create policy "Baca profil sendiri atau sebagai admin"
  on profiles for select
  using (
    auth.uid() = id
    or current_user_role() in ('admin', 'it_admin')
  );

-- Pengguna boleh kemas kini maklumat asas sendiri; Hanya Admin boleh ubah role & status
create policy "Kemas kini profil sendiri"
  on profiles for update
  using (auth.uid() = id)
  with check (
    auth.uid() = id
    and (
      -- Sekiranya role diubah, mesti admin
      (role = (select p.role from profiles p where p.id = auth.uid()) and status = (select p.status from profiles p where p.id = auth.uid()))
      or current_user_role() = 'admin'
    )
  );

-- Admin boleh kemas kini semua profil (termasuk status & role)
create policy "Admin urus profil"
  on profiles for update
  using (current_user_role() = 'admin');

-- RESOURCES POLICIES
-- Semua pengguna login boleh tengok resource aktif; Admin / IT Admin boleh tengok semua
create policy "Lihat senarai sumber"
  on resources for select
  using (
    status = 'active'
    or current_user_role() in ('admin', 'it_admin')
  );

-- Admin urus bilik mesyuarat
create policy "Admin urus bilik mesyuarat"
  on resources for all
  using (
    current_user_role() = 'admin' and type = 'meeting_room'
  );

-- IT Admin urus peralatan IT
create policy "IT Admin urus peralatan IT"
  on resources for all
  using (
    current_user_role() = 'it_admin' and type = 'equipment'
  );

-- BOOKINGS POLICIES
-- Staff boleh baca booking sendiri; Admin baca booking bilik; IT Admin baca booking equipment
create policy "Lihat tempahan mengikut peranan"
  on bookings for select
  using (
    auth.uid() = user_id
    or (
      current_user_role() = 'admin'
      and exists (
        select 1 from booking_items bi
        join resources r on r.id = bi.resource_id
        where bi.booking_id = bookings.id and r.type = 'meeting_room'
      )
    )
    or (
      current_user_role() = 'it_admin'
      and exists (
        select 1 from booking_items bi
        join resources r on r.id = bi.resource_id
        where bi.booking_id = bookings.id and r.type = 'equipment'
      )
    )
  );

-- Staff dengan akaun aktif boleh buat tempahan
create policy "Cipta tempahan jika akaun aktif"
  on bookings for insert
  with check (
    auth.uid() = user_id
    and is_account_active()
  );

-- Kemas kini tempahan (pemilik atau approver)
create policy "Kemas kini tempahan"
  on bookings for update
  using (
    auth.uid() = user_id
    or current_user_role() in ('admin', 'it_admin')
  );

-- BOOKING ITEMS POLICIES
create policy "Lihat item tempahan"
  on booking_items for select
  using (
    exists (
      select 1 from bookings b
      where b.id = booking_items.booking_id
        and (
          b.user_id = auth.uid()
          or current_user_role() in ('admin', 'it_admin')
        )
    )
  );

create policy "Tambah item tempahan"
  on booking_items for insert
  with check (
    exists (
      select 1 from bookings b
      where b.id = booking_items.booking_id
        and b.user_id = auth.uid()
        and is_account_active()
    )
  );

create policy "IT Admin kemas kini pemulangan equipment"
  on booking_items for update
  using (current_user_role() = 'it_admin');

-- APPROVALS POLICIES
create policy "Lihat kelulusan"
  on approvals for select
  using (
    exists (
      select 1 from bookings b
      where b.id = approvals.booking_id
        and (
          b.user_id = auth.uid()
          or current_user_role() in ('admin', 'it_admin')
        )
    )
  );

create policy "Admin luluskan bilik"
  on approvals for update
  using (
    (part = 'room' and current_user_role() = 'admin')
    or (part = 'equipment' and current_user_role() = 'it_admin')
  );

-- WAITING LIST POLICIES
create policy "Urus waiting list sendiri"
  on waiting_list for all
  using (
    auth.uid() = user_id
    or current_user_role() in ('admin', 'it_admin')
  );

-- NOTIFICATIONS POLICIES
create policy "Baca dan kemas kini notifikasi sendiri"
  on notifications for select
  using (auth.uid() = user_id);

create policy "Tandakan notifikasi sendiri dibaca"
  on notifications for update
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

create policy "Sistem/Admin boleh tambah notifikasi"
  on notifications for insert
  with check (true);
