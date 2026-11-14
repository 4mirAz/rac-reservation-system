-- ==============================================================================
-- RAC SHARED RESOURCE RESERVATION SYSTEM
-- Migration 002: Membaiki Masalah Infinite Recursion pada Polisi RLS Bookings
-- ==============================================================================

-- 1. Buang polisi-polisi lama yang saling memanggil antara satu sama lain
drop policy if exists "Lihat tempahan mengikut peranan" on public.bookings;
drop policy if exists "Lihat item tempahan" on public.booking_items;
drop policy if exists "Tambah item tempahan" on public.booking_items;
drop policy if exists "Lihat kelulusan" on public.approvals;

-- 2. Cipta fungsi Helper SECURITY DEFINER
-- 'security definer' memastikan query dalam fungsi ini dijalankan dengan hak akses sistem (postgres)
-- Ini memintas (bypass) RLS di dalam fungsi bagi memutuskan kitaran rekursi tanpa henti (infinite recursion)

create or replace function public.check_booking_access(p_booking_id uuid)
returns boolean
language sql
security definer
set search_path = public
stable
as $$
  select exists (
    select 1
    from public.bookings b
    where b.id = p_booking_id
      and (
        b.user_id = auth.uid()
        or public.current_user_role() in ('admin', 'it_admin')
      )
  );
$$;

create or replace function public.booking_has_room(p_booking_id uuid)
returns boolean
language sql
security definer
set search_path = public
stable
as $$
  select exists (
    select 1
    from public.booking_items bi
    join public.resources r on r.id = bi.resource_id
    where bi.booking_id = p_booking_id
      and r.type = 'meeting_room'
  );
$$;

create or replace function public.booking_has_equipment(p_booking_id uuid)
returns boolean
language sql
security definer
set search_path = public
stable
as $$
  select exists (
    select 1
    from public.booking_items bi
    join public.resources r on r.id = bi.resource_id
    where bi.booking_id = p_booking_id
      and r.type = 'equipment'
  );
$$;

-- 3. Cipta semula polisi 'bookings'
-- Menggunakan helper security definer di atas mengelakkan panggilan berulang ke booking_items
create policy "Lihat tempahan mengikut peranan"
  on public.bookings for select
  using (
    auth.uid() = user_id
    or (current_user_role() = 'admin' and booking_has_room(id))
    or (current_user_role() = 'it_admin' and booking_has_equipment(id))
  );

-- 4. Cipta semula polisi 'booking_items'
create policy "Lihat item tempahan"
  on public.booking_items for select
  using (
    check_booking_access(booking_id)
  );

create policy "Tambah item tempahan"
  on public.booking_items for insert
  with check (
    check_booking_access(booking_id)
  );

-- 5. Cipta semula polisi 'approvals'
create policy "Lihat kelulusan"
  on public.approvals for select
  using (
    check_booking_access(booking_id)
  );
