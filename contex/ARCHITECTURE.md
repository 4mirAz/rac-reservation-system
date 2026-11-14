# ARCHITECTURE — Shared Resource Reservation System for RAC

## 1. Stack Tetap

- **Frontend + Backend:** Next.js 14+ (App Router) + TypeScript + Tailwind CSS + shadcn/ui
- **Database + Auth + Storage:** Supabase (Postgres + Supabase Auth + Supabase Storage)
- **Hosting:** Vercel (Hobby / Free Tier)
- **Bahasa UI:** Dwibahasa BM / EN
- **Tiada server Express asing.** Next.js itu sendiri adalah Node.js. Semua logic backend dalam Next.js Server Actions + Route Handlers + Supabase RLS + Postgres Functions bila perlu.

Kenapa tak buat Express asing: Tambah kos deploy, tambah CORS, tambah maintenance, dan Vercel + Supabase dah cukup untuk FYP ini. Kalau Antigravity cadang Express, tolak dan ikut fail ini.

## 2. Gambaran Seni Bina

```
[ Browser / Mobile ]
      |
      v
[ Next.js di Vercel ] — App Router, Server Components, Server Actions
      |  (Supabase JS Client + Service Role hanya dalam Server Actions yang perlu)
      v
[ Supabase ] — Auth, Postgres (RLS), Storage (gambar resource), Email
      |
      v
[ Email ] — Supabase Auth email untuk daftar / reset / notifikasi asas
```

- Semua baca data sensitif melalui Server Actions yang semak `auth.uid()` dan role dari table `profiles`.
- Jangan panggil Supabase dengan Service Role Key dari client. Service Role hanya dalam Server Action untuk tugas admin yang RLS tak cover, dan mesti semak role dulu.

## 3. Struktur Folder (Wajib Ikut)

```
rac-reservation-system/
├── app/
│   ├── (auth)/login/page.tsx
│   ├── (auth)/register/page.tsx
│   ├── (dashboard)/
│   │   ├── layout.tsx          # Sidebar + Header + Toggle Bahasa + Dark Mode + Bell
│   │   ├── page.tsx            # Dashboard ikut role
│   │   ├── calendar/page.tsx   # Kalendar Week / Day / Month
│   │   ├── bookings/page.tsx   # Senarai booking saya / semua ikut role
│   │   ├── bookings/[id]/page.tsx
│   │   ├── resources/page.tsx  # Senarai resource
│   │   ├── waiting-list/page.tsx
│   │   ├── notifications/page.tsx
│   │   ├── reports/page.tsx    # Admin / IT Admin sahaja
│   │   └── admin/
│   │       ├── resources/page.tsx
│   │       ├── users/page.tsx
│   │       └── approvals/page.tsx
│   ├── api/                    # Hanya bila perlu webhook / export CSV
│   └── layout.tsx
├── components/
│   ├── ui/                     # shadcn/ui — jangan ubah suai berlebihan
│   ├── calendar/               # CalendarWeek, CalendarDay, CalendarMonth, BookingDrawer
│   ├── booking/                # BookingForm, BookingCard, ApprovalPanel, WaitingListItem
│   ├── resource/               # ResourceCard, ResourceFilter
│   └── layout/                 # Sidebar, Header, LanguageToggle, ThemeToggle
├── lib/
│   ├── supabase/               # client.ts (browser), server.ts (server)
│   ├── i18n/                   # ms.json, en.json, getDictionary()
│   ├── utils.ts
│   └── validations.ts          # zod schemas untuk booking, resource, user
├── actions/
│   ├── auth.ts
│   ├── bookings.ts             # createBooking, approveBookingPart, cancelBooking, confirmReturn
│   ├── waiting-list.ts
│   ├── resources.ts
│   └── reports.ts
├── supabase/
│   ├── migrations/              # SQL migrations, ikut DATABASE.md
│   └── seed.sql
├── public/
│   └── rac-logo.svg            # Logo RAC, jangan ubah warna
├── messages/ / lib/i18n/       # Dictionary BM/EN
└── .env.local                  # NEXT_PUBLIC_SUPABASE_URL, NEXT_PUBLIC_SUPABASE_ANON_KEY, SUPABASE_SERVICE_ROLE_KEY (server sahaja)
```

## 4. Auth Flow

1. User daftar: Supabase Auth create user dengan email `@rac.gov.my`. Validasi domain di Server Action + di database check.
2. Trigger / Server Action buat row dalam `profiles` dengan role `staff`, status `pending`.
3. User klik link sahkan email.
4. Admin aktifkan akaun: `profiles.status = active`.
5. Login: Supabase Auth session + baca `profiles` untuk role. Middleware semak session dan redirect ke `/login` kalau tiada.
6. Middleware semak role untuk route `/admin` dan `/reports` — Staff yang cuba masuk redirect ke dashboard.

## 5. Data Flow Penting

### Buat Booking
- Client hantar form > Server Action `createBooking()` > Validasi zod > Semak overlap dalam transaction (SELECT ... FOR UPDATE atau Postgres function `check_overlap`) > Insert `bookings` + `booking_items` + `approvals` > Insert `notifications` untuk approver > Return booking + rujukan.
- Jangan percaya semakan overlap di frontend sahaja.

### Approve
- Server Action `approveBookingPart(bookingId, part, decision, note)` > Semak role pemanggil: Admin untuk `room`, IT Admin untuk `equipment` > Update `approvals` > Kira status keseluruhan booking > Insert notification untuk peminjam.
- Jika satu bahagian ditolak, booking jadi `Ditolak`, tapi bahagian yang lulus kekal dalam rekod.

### Waiting List
- Bila cancel / return, Server Action `processWaitingList(resourceId, slot)` > Ambil queue pertama yang masih aktif > Buat notification + email > Set `expires_at = now + 2 jam` > Tunggu `claimWaitingList()` dari user. Kalau tamat, panggil orang seterusnya.

## 6. Supabase — Apa Guna, Apa Tak Guna

- Guna: Auth, Postgres, RLS, Storage (gambar resource sahaja), Email Auth.
- Jangan guna: Supabase Edge Functions untuk logic utama (guna Next.js Server Actions supaya satu codebase).
- Realtime: Guna hanya untuk `notifications` dan status booking dalam halaman Booking Detail. Jangan subscribe semua table.
- Storage: Bucket `resource-images`, public read, upload hanya Admin / IT Admin. Max 1MB, format jpg/png/webp.

## 7. Vercel Deployment

- Branch `main` auto deploy ke Vercel.
- Env vars di Vercel Dashboard, bukan commit dalam repo.
- `next.config.js`: `images.remotePatterns` untuk Supabase Storage domain.
- Jangan guna `npm run dev` untuk production. Guna `npm run build` untuk semak sebelum push.

## 8. i18n — Dwibahasa

- Fail `lib/i18n/ms.json` dan `en.json` — semua string UI di sini.
- Komponen panggil `t('booking.title')`, bukan hardcode `"Booking"` atau `"Tempahan"`.
- Bahasa disimpan dalam `profiles.preferred_language` dan juga cookie `lang` untuk guest / login page.
- Toggle di header tukar bahasa tanpa reload penuh.

## 9. Free Tier Guardrails

- Elak `select *` tanpa limit. Semua senarai guna pagination (limit 20).
- Kalendar Week query hanya untuk minggu tu, bukan semua booking.
- Gambar compress di client sebelum upload (max 1MB).
- Jangan buat cron setiap minit. Untuk peringatan 1 jam sebelum, semak bila user buka dashboard + hantar email masa booking diluluskan yang nyatakan masa mula.

## 10. Ujian Yang Antigravity Mesti Buat Sebelum Kata Siap

- Buat 2 booking overlap serentak untuk resource sama — satu sahaja boleh lepas.
- Booking campur: Admin approve bilik, IT Admin tolak equipment — status jadi Ditolak, sebab tunjuk.
- Staff cuba buka `/admin` — kena redirect.
- Staff cuba baca booking orang lain melalui API — RLS block.
- Toggle BM/EN — semua halaman utama berubah.
- Dark Mode — semua halaman boleh baca, kontras cukup.
