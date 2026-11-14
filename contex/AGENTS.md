# AGENTS.md — Arahan untuk Antigravity / AI Coding Agent

> Fail ini adalah arahan kerja. Baca PRD.md dulu, lepas tu ARCHITECTURE.md, DATABASE.md, API_CONTRACT.md, DESIGN_SYSTEM.md. Jangan mula code sebelum baca semua.

## 1. Peraturan Paling Penting

1. **Ikut PRD 100%.** Jangan tambah feature luar PRD (tiada WhatsApp, tiada payment, tiada recurring booking, tiada landing hero).
2. **Stack tetap:** Next.js (App Router) + TypeScript + Tailwind + shadcn/ui + Supabase + Vercel Free Tier. Jangan tukar ke Express, jangan tukar ke Prisma, jangan tukar ke Firebase.
3. **Bahasa PRD:** Melayu. Bahasa UI: Dwibahasa BM/EN dengan toggle. Semua string UI dalam `ms.json` / `en.json`, jangan hardcode.
4. **Jangan reka data.** Guna senarai resource dalam PRD: 10 bilik dengan kapasiti 6, 8, 8, 10, 10, 12, 12, 20, 30, 50 dan equipment Projector (5), Laptop (8), Kamera (3), Green Screen (2), Lampu (4).
5. **Jangan matikan RLS.** Kalau query gagal sebab RLS, betulkan query / polisi, jangan disable RLS.
6. **Jangan buat design AI-slop.** Ikut DESIGN_SYSTEM.md — tiada gradient ungu-biru, tiada hero, tiada emoji, guna shadcn/ui + Lucide sahaja.

## 2. Urutan Kerja (Ikut Turutan Ini, Jangan Lompat)

### Fasa 0 — Setup
- [ ] `npx create-next-app` dengan TypeScript + Tailwind + App Router
- [ ] Pasang shadcn/ui, Supabase JS client, zod, date-fns
- [ ] Buat `.env.local` dengan Supabase URL + Anon Key
- [ ] Buat folder ikut ARCHITECTURE.md

### Fasa 1 — Auth + Profiles + RLS
- [ ] Supabase Auth + table `profiles` + RLS ikut DATABASE.md
- [ ] Halaman Login / Register dengan validasi `@rac.gov.my`
- [ ] Middleware semak session + role untuk `/admin` dan `/reports`
- [ ] Profile page: tukar bahasa, tema, telefon

### Fasa 2 — Resources + Kalendar (Baca Sahaja)
- [ ] CRUD Resource untuk Admin (bilik) / IT Admin (equipment)
- [ ] Halaman Resources + tapis
- [ ] Kalendar Week (default) / Day / Month, tunjuk Free/Busy sahaja untuk Staff
- [ ] `getCalendarWeek` ikut API_CONTRACT.md

### Fasa 3 — Booking + Conflict Detection (Core)
- [ ] `createBooking` dengan transaction + `check_overlap` — ini paling penting, mesti betul
- [ ] Borang booking: bilik + equipment dalam satu borang
- [ ] Booking Saya + Booking Detail

### Fasa 4 — Approval + Cancel + Return
- [ ] `approveBookingPart` dual approval selari — Admin untuk bilik, IT Admin untuk equipment
- [ ] `cancelBooking` dengan rule 2 jam — >2 jam cancel terus, <2 jam mohon batal + sebab
- [ ] `confirmReturn` — hanya IT Admin boleh sahkan pulang
- [ ] Notifikasi in-app + email untuk semua event dalam PRD FR8.2

### Fasa 5 — Waiting List
- [ ] `joinWaitingList`, `claimWaitingList`, `processWaitingList` dengan expiry 2 jam
- [ ] Notifikasi bila slot kosong

### Fasa 6 — Laporan + Polish
- [ ] Dashboard ikut role
- [ ] `getReport` + `exportReportCSV`
- [ ] Toggle BM/EN untuk semua halaman utama
- [ ] Dark Mode — semak semua halaman
- [ ] Responsive mobile — kalendar auto Day view di mobile

### Fasa 7 — Semak Sebelum Siap
Jalankan checklist dalam PRD Seksyen 10. Kalau satu gagal, jangan kata siap.

## 3. Cara Tulis Code

- TypeScript strict. Jangan guna `any` tanpa sebab. Semua input Server Action validasi dengan zod.
- Server Actions dalam `actions/`, bukan dalam komponen. Komponen hanya panggil Server Action.
- Semua query Supabase melalui `lib/supabase/server.ts` untuk Server Action, `lib/supabase/client.ts` untuk client.
- Jangan simpan kata laluan, jangan simpan Service Role Key dalam client.
- Komen dalam code dalam Bahasa Melayu ringkas, bukan English panjang.
- Setiap fail baru mesti ada header komen: apa fail ini buat.

## 4. Cara Jawab Bila Tak Pasti

- Kalau PRD kata satu benda, kod kata lain — ikut PRD.
- Kalau PRD tak sebut, JANGAN tambah feature baru. Tulis `TODO: Perlu confirm dengan Amir — [soalan]` dalam code dan teruskan dengan bahagian yang jelas.
- Jangan reka warna, jangan reka nama bilik, jangan reka kuantiti. Guna yang dalam PRD.

## 5. Apa Yang Dilarang

- Dilarang: Buat server Express asing, guna Firebase, guna MongoDB, guna payment gateway.
- Dilarang: Buat landing page marketing.
- Dilarang: Guna emoji sebagai icon, guna gradient ungu-biru.
- Dilarang: Hardcode string BM/EN dalam komponen.
- Dilarang: Disable RLS, dedahkan Service Role Key.
- Dilarang: Buat recurring booking dalam MVP.

## 6. Bila Siap Satu Fasa

Tulis ringkasan:
- Apa yang dah siap
- Apa yang belum siap
- Apa yang perlu Amir confirm
- Cara nak test fasa tu (langkah 1,2,3)

Jangan kata `Siap semua` kalau checklist PRD belum lulus.
