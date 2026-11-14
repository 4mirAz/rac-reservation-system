# DATABASE — Supabase Postgres Schema

> Semua table WAJIB ada RLS ON. Jangan buat table tanpa RLS.

## 1. Enum

```sql
create type user_role as enum ('staff', 'admin', 'it_admin');
create type account_status as enum ('pending', 'active', 'suspended');
create type resource_type as enum ('meeting_room', 'equipment');
create type booking_status as enum ('pending', 'partially_approved', 'approved', 'rejected', 'cancelled', 'completed', 'overdue_return');
create type approval_part as enum ('room', 'equipment');
create type approval_decision as enum ('pending', 'approved', 'rejected');
create type notification_type as enum ('booking_submitted', 'booking_approved', 'booking_rejected', 'booking_cancelled', 'reminder', 'return_overdue', 'waiting_list_available', 'cancel_request');
```

## 2. Table Utama

### profiles — 1 row untuk 1 user Auth
```sql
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
  updated_at timestamptz not null default now()
);
```

### resources
```sql
create table resources (
  id uuid primary key default gen_random_uuid(),
  name text not null, -- Contoh: Bilik Mesyuarat 1, Projector
  type resource_type not null,
  capacity int, -- untuk bilik sahaja, contoh 6, 8, 10, 12, 20, 30, 50
  location text,
  facilities text, -- contoh: Whiteboard, TV
  total_quantity int not null default 1, -- untuk equipment, contoh Projector 5
  image_url text,
  status text not null default 'active', -- active | maintenance | damaged | inactive
  created_by uuid references profiles(id),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
```

Seed awal:
- 10 bilik: BM-01 (6), BM-02 (8), BM-03 (8), BM-04 (10), BM-05 (10), BM-06 (12), BM-07 (12), BM-08 (20), BM-09 (30), BM-10 (50)
- Equipment: Projector (5), Laptop (8), Kamera (3), Green Screen (2), Lampu / Lighting Kit (4)

### bookings
```sql
create table bookings (
  id uuid primary key default gen_random_uuid(),
  reference_code text not null unique, -- RAC-2026-0042, jana dalam Server Action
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
```

### booking_items — 1 booking boleh ada banyak item
```sql
create table booking_items (
  id uuid primary key default gen_random_uuid(),
  booking_id uuid not null references bookings(id) on delete cascade,
  resource_id uuid not null references resources(id),
  quantity int not null default 1,
  returned_at timestamptz, -- untuk equipment, diisi bila IT Admin sahkan pulang
  return_confirmed_by uuid references profiles(id),
  created_at timestamptz not null default now()
);
```

### approvals — 1 row untuk setiap bahagian yang perlu approve
```sql
create table approvals (
  id uuid primary key default gen_random_uuid(),
  booking_id uuid not null references bookings(id) on delete cascade,
  part approval_part not null, -- room | equipment
  decision approval_decision not null default 'pending',
  decided_by uuid references profiles(id),
  note text, -- wajib jika rejected
  decided_at timestamptz,
  created_at timestamptz not null default now(),
  unique (booking_id, part)
);
```

### waiting_list
```sql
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
```

### notifications
```sql
create table notifications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references profiles(id),
  type notification_type not null,
  booking_id uuid references bookings(id),
  title text not null,
  body text not null,
  is_read boolean not null default false,
  created_at timestamptz not null default now()
);
```

## 3. RLS — Ringkasan Polisi (Wajib)

- `profiles`: User boleh baca profile sendiri. Admin / IT Admin boleh baca semua profile. User boleh update nama / telefon / bahasa / tema sendiri sahaja. Role hanya Admin boleh tukar.
- `resources`: Semua user yang login boleh baca resource yang `status = active`. Hanya Admin boleh insert/update/delete bilik. Hanya IT Admin boleh insert/update/delete equipment. Kuatkuasakan dalam Server Action + RLS check ikut role.
- `bookings`: Staff boleh baca booking sendiri sahaja. Admin boleh baca booking yang ada item bilik. IT Admin boleh baca booking yang ada item equipment. Insert hanya jika `auth.uid() = user_id` dan akaun `active`.
- `booking_items`: Ikut akses booking induk.
- `approvals`: Staff boleh baca approval untuk booking sendiri. Admin / IT Admin boleh baca approval untuk bahagian masing-masing.
- `waiting_list`: User boleh baca / insert / delete waiting list sendiri sahaja. Admin / IT Admin boleh baca semua untuk proses queue.
- `notifications`: User boleh baca / update `is_read` untuk notification sendiri sahaja.

**Jangan disable RLS untuk mudahkan kerja.** Kalau RLS susahkan, betulkan query, jangan matikan RLS.

## 4. Fungsi Penting (Postgres Function / Server Action)

- `generate_reference_code()` — Jana `RAC-YYYY-XXXX` dengan nombor berturutan ikut tahun.
- `check_overlap(resource_id, start_at, end_at, exclude_booking_id)` — Return true jika ada booking_items untuk resource sama yang overlap dan booking status dalam ('pending', 'partially_approved', 'approved'). Mesti dipanggil dalam transaction masa create booking.
- `available_quantity(resource_id, start_at, end_at)` — Untuk equipment: total_quantity - sum quantity booking yang overlap dan belum pulang.

## 5. Indeks

```sql
create index idx_bookings_user on bookings(user_id);
create index idx_bookings_time on bookings(start_at, end_at);
create index idx_booking_items_resource on booking_items(resource_id);
create index idx_notifications_user on notifications(user_id, is_read);
create index idx_waiting_resource on waiting_list(resource_id, status, created_at);
```

## 6. Seed

Fail `supabase/seed.sql` mesti isi 10 bilik + 5 jenis equipment di atas, dan 3 akaun contoh (1 Staff, 1 Admin, 1 IT Admin) dengan email `@rac.gov.my` untuk demo — kata laluan demo tulis dalam README, bukan dalam PRD.
