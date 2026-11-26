-- ==============================================================================
-- RAC SHARED RESOURCE RESERVATION SYSTEM
-- SEED USERS: 1 Pengguna untuk Setiap Peranan (Admin, IT Admin, Staff)
-- Menyokong 'Upsert' pintar: Jika akaun sudah wujud, kata laluan & profil dikemas kini.
-- ==============================================================================

create extension if not exists pgcrypto;

do $$
declare
  v_admin_id uuid;
  v_itadmin_id uuid;
  v_staff_id uuid;
begin
  -- 1. ADMIN RAC (Pentadbiran Bilik Mesyuarat & Sistem)
  -- Login: admin atau admin@rac.gov.my | Password: Admin123!
  select id into v_admin_id from auth.users where lower(email) = 'admin@rac.gov.my' limit 1;
  
  if v_admin_id is null then
    v_admin_id := gen_random_uuid();
    insert into auth.users (
      id, instance_id, email, encrypted_password, email_confirmed_at,
      raw_app_meta_data, raw_user_meta_data, created_at, updated_at, role, aud
    ) values (
      v_admin_id, '00000000-0000-0000-0000-000000000000', 'admin@rac.gov.my',
      crypt('Admin123!', gen_salt('bf')), now(),
      '{"provider":"email","providers":["email"]}',
      '{"full_name":"Pentadbir Utama RAC","role":"admin","status":"active"}',
      now(), now(), 'authenticated', 'authenticated'
    );
  else
    update auth.users
    set encrypted_password = crypt('Admin123!', gen_salt('bf')),
        email_confirmed_at = coalesce(email_confirmed_at, now()),
        raw_user_meta_data = jsonb_set(coalesce(raw_user_meta_data, '{}'::jsonb), '{role}', '"admin"'),
        updated_at = now()
    where id = v_admin_id;
  end if;

  insert into public.profiles (id, full_name, email, department, phone, role, status, preferred_language, updated_at)
  values (v_admin_id, 'Pentadbir Utama RAC', 'admin@rac.gov.my', 'Pentadbiran & Fasiliti', '012-3456780', 'admin', 'active', 'ms', now())
  on conflict (id) do update set
    role = 'admin',
    status = 'active',
    full_name = 'Pentadbir Utama RAC';


  -- 2. IT ADMIN RAC (Peralatan IT & Pengesahan Pemulangan)
  -- Login: itadmin atau itadmin@rac.gov.my | Password: Itadmin123!
  select id into v_itadmin_id from auth.users where lower(email) = 'itadmin@rac.gov.my' limit 1;
  
  if v_itadmin_id is null then
    v_itadmin_id := gen_random_uuid();
    insert into auth.users (
      id, instance_id, email, encrypted_password, email_confirmed_at,
      raw_app_meta_data, raw_user_meta_data, created_at, updated_at, role, aud
    ) values (
      v_itadmin_id, '00000000-0000-0000-0000-000000000000', 'itadmin@rac.gov.my',
      crypt('Itadmin123!', gen_salt('bf')), now(),
      '{"provider":"email","providers":["email"]}',
      '{"full_name":"Pegawai IT RAC","role":"it_admin","status":"active"}',
      now(), now(), 'authenticated', 'authenticated'
    );
  else
    update auth.users
    set encrypted_password = crypt('Itadmin123!', gen_salt('bf')),
        email_confirmed_at = coalesce(email_confirmed_at, now()),
        raw_user_meta_data = jsonb_set(coalesce(raw_user_meta_data, '{}'::jsonb), '{role}', '"it_admin"'),
        updated_at = now()
    where id = v_itadmin_id;
  end if;

  insert into public.profiles (id, full_name, email, department, phone, role, status, preferred_language, updated_at)
  values (v_itadmin_id, 'Pegawai IT RAC', 'itadmin@rac.gov.my', 'Teknologi Maklumat', '012-3456781', 'it_admin', 'active', 'ms', now())
  on conflict (id) do update set
    role = 'it_admin',
    status = 'active',
    full_name = 'Pegawai IT RAC';


  -- 3. STAF BIASA RAC (Membuat Tempahan & Senarai Menunggu)
  -- Login: staff1 atau staff1@rac.gov.my | Password: Staff123!
  select id into v_staff_id from auth.users where lower(email) = 'staff1@rac.gov.my' limit 1;
  
  if v_staff_id is null then
    v_staff_id := gen_random_uuid();
    insert into auth.users (
      id, instance_id, email, encrypted_password, email_confirmed_at,
      raw_app_meta_data, raw_user_meta_data, created_at, updated_at, role, aud
    ) values (
      v_staff_id, '00000000-0000-0000-0000-000000000000', 'staff1@rac.gov.my',
      crypt('Staff123!', gen_salt('bf')), now(),
      '{"provider":"email","providers":["email"]}',
      '{"full_name":"Muhammad Amir (Staf)","role":"staff","status":"active"}',
      now(), now(), 'authenticated', 'authenticated'
    );
  else
    update auth.users
    set encrypted_password = crypt('Staff123!', gen_salt('bf')),
        email_confirmed_at = coalesce(email_confirmed_at, now()),
        raw_user_meta_data = jsonb_set(coalesce(raw_user_meta_data, '{}'::jsonb), '{role}', '"staff"'),
        updated_at = now()
    where id = v_staff_id;
  end if;

  insert into public.profiles (id, full_name, email, department, phone, role, status, preferred_language, updated_at)
  values (v_staff_id, 'Muhammad Amir (Staf)', 'staff1@rac.gov.my', 'Aset & Operasi', '012-3456782', 'staff', 'active', 'ms', now())
  on conflict (id) do update set
    role = 'staff',
    status = 'active',
    full_name = 'Muhammad Amir (Staf)';

end $$;
