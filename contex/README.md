# Shared Resource Reservation System for RAC
## Railway Assets Corporation

Sistem web berpusat untuk tempah Bilik Mesyuarat dan Peralatan IT di RAC. Ganti cara manual WhatsApp + logbook kertas yang selalu jadi double-booking.

> Baca dulu: `PRD.md` untuk requirement penuh, `AGENTS.md` untuk arahan kerja Antigravity, `ARCHITECTURE.md` untuk seni bina, `DATABASE.md` untuk schema, `API_CONTRACT.md` untuk Server Actions, `DESIGN_SYSTEM.md` untuk rule UI.

---

## Apa Sistem Ni Buat

- Staff tengok kalendar Week / Day / Month, nampak slot Free / Busy sahaja
- Buat satu booking untuk bilik + equipment dalam satu borang, contoh: Bilik Mesyuarat 1 + Projector + Laptop
- Dual approval selari: Admin approve bilik, IT Admin approve equipment
- Conflict detection: Tak boleh double-booking resource yang sama
- Waiting list: Kalau penuh, masuk queue. Bila ada yang cancel / pulang, orang pertama dapat notifikasi dan ada 2 jam untuk claim
- Cancel: Boleh cancel sendiri sampai 2 jam sebelum mula. Kurang dari 2 jam kena mohon batal + sebab
- Return: IT Admin sahaja boleh sahkan equipment dah dipulangkan
- Notifikasi in-app + email
- Laporan: booking ikut bulan, resource paling kerap guna, purata masa approval, kadar cancel
- Dwibahasa BM / EN dengan toggle, Dark Mode, responsive mobile + desktop

## Tech Stack (Tetap, Jangan Tukar)

- **Frontend + Backend:** Next.js 14+ (App Router) + TypeScript + Tailwind CSS + shadcn/ui
- **Database + Auth + Storage:** Supabase (Postgres + Supabase Auth + Storage)
- **Hosting:** Vercel (Free Tier)
- **Tiada server Express asing.** Logic backend dalam Next.js Server Actions.

## Struktur Folder

```
rac-reservation-system/
├── app/
│   ├── (auth)/login/page.tsx
│   ├── (auth)/register/page.tsx
│   ├── (dashboard)/
│   │   ├── layout.tsx
│   │   ├── page.tsx
│   │   ├── calendar/page.tsx
│   │   ├── bookings/page.tsx
│   │   ├── bookings/[id]/page.tsx
│   │   ├── resources/page.tsx
│   │   ├── waiting-list/page.tsx
│   │   ├── notifications/page.tsx
│   │   ├── reports/page.tsx
│   │   └── admin/
│   │       ├── resources/page.tsx
│   │       ├── users/page.tsx
│   │       └── approvals/page.tsx
├── components/
│   ├── ui/                 # shadcn/ui
│   ├── calendar/
│   ├── booking/
│   ├── resource/
│   └── layout/
├── lib/
│   ├── supabase/
│   ├── i18n/              # ms.json, en.json
│   └── validations.ts
├── actions/                # Server Actions ikut API_CONTRACT.md
├── supabase/
│   ├── migrations/
│   └── seed.sql
├── public/rac-logo.svg
├── PRD.md
├── ARCHITECTURE.md
├── DATABASE.md
├── API_CONTRACT.md
├── DESIGN_SYSTEM.md
├── AGENTS.md
└── README.md
```

## Apa Yang Awak Perlu Sebelum Mula

1. Akaun GitHub
2. Akaun Supabase (Free Tier) - https://supabase.com
3. Akaun Vercel (Free Tier) - https://vercel.com
4. Node.js 18+ dan npm
5. Email `@rac.gov.my` untuk test daftar (guna email sendiri untuk demo, tukar domain check dalam code kalau nak test dengan Gmail)

## Cara Setup — Langkah Demi Langkah

### 1. Clone & Install

```bash
git clone <url-repo-awak>
cd rac-reservation-system
npm install
```

### 2. Buat Projek Supabase

1. Pergi Supabase Dashboard > New Project
2. Nama projek: `rac-reservation-system`
3. Pilih region paling dekat: Singapore
4. Simpan Database Password elok-elok
5. Tunggu projek siap

### 3. Jalankan SQL — Database

1. Dalam Supabase Dashboard, buka **SQL Editor**
2. Buka fail `DATABASE.md` dalam repo ni, salin semua SQL dalam Seksyen 1 sampai 5
3. Paste dalam SQL Editor > Run
4. Semak dalam **Table Editor**: Patut ada table `profiles`, `resources`, `bookings`, `booking_items`, `approvals`, `waiting_list`, `notifications`

> Penting: Jangan off RLS. Semua table mesti RLS ON ikut DATABASE.md.

### 4. Masukkan Seed Data — 10 Bilik + Equipment

1. Dalam Supabase Dashboard, buka **SQL Editor**
2. Buka fail `supabase/seed.sql`
3. Run fail tu

Seed yang akan masuk:
- 10 Bilik Mesyuarat: BM-01 (6 orang), BM-02 (8), BM-03 (8), BM-04 (10), BM-05 (10), BM-06 (12), BM-07 (12), BM-08 (20), BM-09 (30), BM-10 / Dewan (50)
- Equipment: Projector (5), Laptop (8), Kamera (3), Green Screen (2), Lampu / Lighting Kit (4)

Admin boleh edit semua ni dalam sistem lepas tu.

### 5. Setup Auth — Supabase

1. Supabase Dashboard > Authentication > Providers > Email > Pastikan **Enable** dan **Confirm email** ON
2. Authentication > URL Configuration > Site URL: `http://localhost:3000` untuk dev
3. Tambah Redirect URL: `http://localhost:3000/**` dan lepas deploy tambah domain Vercel awak

### 6. Setup Storage — Gambar Resource

1. Supabase Dashboard > Storage > New Bucket
2. Nama bucket: `resource-images`
3. Pilih **Public bucket** ON
4. Policy: Public boleh baca, upload hanya untuk user yang login (ikut DATABASE.md)

Gambar resource max 1MB, format jpg / png / webp sahaja.

### 7. Buat Fail .env.local

Buat fail `.env.local` di root projek:

```env
NEXT_PUBLIC_SUPABASE_URL=https://<projek-awak>.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=<anon-key-awak>
SUPABASE_SERVICE_ROLE_KEY=<service-role-key-awak>
```

Dapatkan key ni di: Supabase Dashboard > Project Settings > API

> Jangan commit `.env.local` dalam Git. Jangan letak Service Role Key dalam code client. Service Role hanya dalam Server Action sahaja.

### 8. Run Local

```bash
npm run dev
```

Buka http://localhost:3000

### 9. Akaun Demo Untuk Test

Buat 3 akaun ni dalam sistem untuk test flow penuh:

| Role | Email Cadangan | Cara Buat |
|---|---|---|
| Staff | staff1@rac.gov.my | Daftar sendiri dalam sistem |
| Admin | admin@rac.gov.my | Daftar sendiri, lepas tu tukar role ke `admin` dalam Supabase Table Editor > `profiles` |
| IT Admin | itadmin@rac.gov.my | Daftar sendiri, lepas tu tukar role ke `it_admin` dalam `profiles` |

Lepas daftar, Admin kena aktifkan akaun dalam sistem: Admin > Users > Aktifkan. Akaun `pending` tak boleh booking, hanya boleh tengok availability.

### 10. Deploy Ke Vercel

1. Push code ke GitHub
2. Vercel > New Project > Import repo GitHub awak
3. Framework: Next.js (auto detect)
4. Masukkan Env Vars yang sama macam `.env.local` dalam Vercel Dashboard
5. Deploy
6. Lepas deploy, pergi Supabase > Authentication > URL Configuration > Tambah domain Vercel awak dalam Site URL / Redirect URL

## Cara Test Flow Paling Penting (Untuk Demo / Viva)

Test ikut turutan ni, jangan lompat:

1. **Daftar & Login:** Daftar Staff dengan `@rac.gov.my`, sahkan email, Admin aktifkan, login
2. **Tengok Kalendar:** Login Staff, buka Kalendar, default Week. Tukar ke Day / Month. Pastikan nampak Free / Busy sahaja, tak nampak nama booking orang lain
3. **Buat Booking Campur:** Staff buat booking Bilik Mesyuarat 1 + Projector, 10:00 - 11:00. Semak dapat nombor `RAC-2026-XXXX`
4. **Double-Booking Block:** Cuba buat booking sama untuk Bilik Mesyuarat 1, masa yang sama dengan akaun Staff lain. Sistem mesti block dan cadang slot lain
5. **Dual Approval:** Login Admin, approve bahagian bilik sahaja. Login IT Admin, approve bahagian equipment. Status jadi `Diluluskan`
6. **Tolak Sebahagian:** Buat booking baru, IT Admin tolak equipment dengan sebab. Status jadi `Ditolak`, sebab tunjuk. Staff boleh edit dan hantar semula bahagian tu sahaja
7. **Cancel > 2 Jam:** Staff cancel booking yang mula lebih 2 jam lagi. Patut terus jadi `Dibatalkan`
8. **Cancel < 2 Jam:** Staff cuba cancel booking yang mula kurang 2 jam lagi. Patut jadi `Mohon Batal` + kena isi sebab, Admin kena sahkan
9. **Waiting List:** Bila resource penuh, Staff tekan Join Waiting List. Admin batalkan booking asal. Staff pertama dalam queue dapat notifikasi, ada 2 jam untuk claim
10. **Return:** Lepas masa tamat, Staff tekan `Dah Pulang`, IT Admin tekan `Sahkan Pulang`. Booking jadi `Selesai`
11. **Dwibahasa & Dark Mode:** Tukar BM / EN di header, semua halaman utama berubah. Tukar Dark Mode, semua halaman boleh baca
12. **Laporan:** Login Admin, buka Reports, semak jumlah booking, resource paling kerap guna, export CSV

Kalau satu test ni gagal, jangan kata sistem siap. Rujuk checklist dalam `PRD.md` Seksyen 10.

## Skrip NPM

```bash
npm run dev      # Run dev
npm run build    # Build untuk semak error sebelum deploy
npm run start    # Run production build
npm run lint     # Lint
```

## Troubleshooting Yang Selalu Jadi

| Masalah | Punca & Cara Betulkan |
|---|---|
| Tak boleh daftar | Semak domain email. Mesti `@rac.gov.my`. Untuk test dengan Gmail, tukar check dalam `actions/auth.ts` sementara sahaja |
| Akaun tak boleh booking | Akaun masih `pending`. Admin kena aktifkan dulu dalam Admin > Users |
| Kalendar kosong padahal ada booking | Semak query `getCalendarWeek` hanya ambil minggu tu. Semak timezone Asia/Kuala_Lumpur |
| Booking overlap lepas jugak | Conflict check mesti dalam Server Action + transaction, bukan frontend sahaja. Rujuk `API_CONTRACT.md` |
| RLS block query | Jangan off RLS. Semak polisi ikut `DATABASE.md`. Pastikan `auth.uid()` betul |
| Email tak sampai | Semak Supabase Auth email setting. Untuk dev, guna Supabase Inbucket / semak log dalam Supabase Dashboard > Auth > Logs |
| Gambar tak naik | Semak bucket `resource-images` dah public ke belum, dan saiz gambar < 1MB |

## Untuk Supervisor / Demo

- Tunjuk dulu masalah lama: WhatsApp + logbook kertas, double-booking Bilik Mesyuarat A (dari Chapter 1)
- Tunjuk Kalendar Week sebagai halaman utama, bukan landing page
- Tunjuk booking campur bilik + equipment dalam satu borang
- Tunjuk dual approval: Admin dan IT Admin approve bahagian masing-masing
- Tunjuk waiting list + notifikasi
- Tunjuk laporan CSV

## Nota FYP

- Kaedah: RAD — Prototype, Uji, Baiki, Ulang
- Penilaian: SUS, masa nak book, kadar double-booking, masa approval purata
- Simpan `created_at`, `approved_at`, `cancelled_at` untuk setiap booking — data ni untuk kira metrik penilaian dalam Chapter 4 nanti

## Jangan Buat (Luar Skop)

- Bayaran / denda
- WhatsApp integration
- Recurring booking (Phase 2)
- Booking untuk orang luar RAC
- App iOS / Android native

---
Dibina untuk FYP Muhammad Amir Azib Bin Masri — Shared Resource Reservation System for RAC.
