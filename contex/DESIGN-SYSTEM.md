# DESIGN_SYSTEM — Shared Resource Reservation System for RAC

> Tujuan fail ini: Supaya UI kemas macam sistem dalaman company sebenar, bukan nampak macam template AI. Antigravity WAJIB ikut fail ini. Jangan tambah gradient, jangan tambah hero besar, jangan tambah emoji.

## 1. Identiti RAC

Logo RAC yang user bagi: Tulisan **RAC** biru gelap, dengan lengkung kuning di bawah, dan teks kecil `RAILWAY ASSETS CORPORATION` kuning.

- **Jangan ubah warna logo.** Guna logo asal di header / login page dengan background putih.
- Jangan letak logo atas background biru gelap — logo biru akan hilang. Letak atas putih sahaja.

## 2. Palet Warna (Tetap)

### Light Mode (Default)
- **Biru RAC (Primary):** `#1B3A8C` — untuk butang utama, link aktif, header aktif, badge Approved
- **Biru Gelap:** `#142A66` — untuk hover butang primary, sidebar aktif
- **Kuning RAC (Accent):** `#F5A800` / `#FFB800` — HANYA untuk aksen kecil: underline tab aktif, dot notifikasi, badge Waiting, garis bawah logo. Jangan guna kuning sebagai background besar.
- **Putih:** `#FFFFFF` — background utama
- **Kelabu Latar:** `#F4F5F7` — background kad / sidebar, background page
- **Kelabu Border:** `#E2E5EC` — border kad, input
- **Teks Utama:** `#111827` — hampir hitam
- **Teks Kedua:** `#5B6472` — kelabu untuk label, tarikh

### Dark Mode
- **Background:** `#0F1220` — bukan hitam pekat
- **Kad:** `#1A1E2E`
- **Border:** `#2A2F45`
- **Teks Utama:** `#F2F4F8`
- **Teks Kedua:** `#9AA3B2`
- **Biru RAC Dark:** `#3B5BDB` — biru lebih cerah supaya nampak dalam dark mode
- **Kuning RAC Dark:** `#FFC531` — kekal sebagai aksen kecil sahaja

### Status (Konsisten di semua halaman)
- Menunggu / Pending: Kuning muda background `#FEF3C7`, teks `#92400E`
- Diluluskan / Approved: Hijau `#DCFCE7` / `#166534`
- Ditolak / Rejected: Merah `#FEE2E2` / `#991B1B`
- Dibatalkan / Cancelled: Kelabu `#F3F4F6` / `#4B5563`
- Lulus Sebahagian: Biru muda `#DBEAFE` / `#1E40AF`
- Lewat Pulang / Overdue: Oren `#FFEDD5` / `#9A3412`

Jangan guna warna status yang lain. Jangan guna gradient untuk badge.

## 3. Tipografi

- **Font:** Inter (Google Fonts) untuk semua. Fallback: system-ui, sans-serif.
- **Tajuk Halaman:** 20px, semibold, tracking ketat.
- **Tajuk Kad:** 16px, semibold.
- **Body:** 14px, regular, line-height 1.5.
- **Label / Caption:** 12px, medium, warna teks kedua.
- Jangan guna font fancy, serif, atau font bulat untuk tajuk.

## 4. Layout (Wajib)

### Struktur Umum
- **Desktop:** Sidebar kiri 240px (boleh collapse) + Header atas 64px + Content max 1200px.
- **Mobile:** Bottom nav atau hamburger, sidebar jadi drawer. Kalendar auto tukar ke Day view.
- **Jangan buat landing page hero.** User login terus masuk Dashboard / Kalendar. Tiada hero besar, tiada CTA `Get Started`.

### Halaman Utama
1. **Login / Register:** Kad tengah, logo RAC atas, form bawah. Background putih / kelabu muda. Tiada gambar hiasan besar.
2. **Dashboard:** Atas: 3-4 kad ringkas (Booking Akan Datang, Menunggu Kelulusan, Queue Approval, Waiting List). Bawah: Senarai booking hari ini + notifikasi terbaru. Bukan grid kad kosong.
3. **Kalendar (Halaman Paling Penting):** Kiri: Filter resource (checkbox bilik / equipment, carian). Tengah: Kalendar Week default, boleh tukar Day / Month. Klik slot kosong > drawer dari kanan (bukan modal tengah yang besar).
4. **Booking Saya:** Senarai dengan tapis status di atas, setiap row: Rujukan, Tajuk, Tarikh/Masa, Resource, Status badge, butang Lihat.
5. **Booking Detail:** Atas: Tajuk + Status + Rujukan. Tengah: Detail masa + resource. Bawah: Panel Approval — tunjuk Admin: Menunggu/Lulus/Tolak + nota, IT Admin: sama. Butang ikut role sahaja.
6. **Admin — Resources:** Table, bukan grid kad besar. Kolum: Nama, Jenis, Kapasiti / Kuantiti, Status, Aksi.
7. **Reports:** 4 kad nombor atas, chart bar ringkas bawah (gunakan shadcn chart / Recharts, satu chart sahaja, jangan 5 chart).

## 5. Komponen — Guna shadcn/ui

- Button, Input, Select, Dialog / Drawer, Badge, Table, Tabs, Calendar, Toast, Card — semua dari shadcn/ui.
- Jangan buat komponen custom yang nampak lain dari shadcn. Jangan ubah border-radius jadi bulat besar. Kekalkan `rounded-lg` (8px) untuk kad, `rounded-md` (6px) untuk butang/input.
- Input: Border kelabu, fokus border biru RAC, tiada shadow besar.
- Butang Primary: Background biru RAC, teks putih, hover biru gelap. Butang Secondary: Background putih, border kelabu. Butang Danger: Merah.
- Jangan guna emoji sebagai icon. Guna Lucide icons sahaja, saiz 16px / 18px, warna kelabu / biru.

## 6. Peraturan Anti-AI-Slop (Wajib Baca)

Antigravity selalu buat benda ni — JANGAN BUAT:
- ❌ Gradient ungu-biru, background gradient
- ❌ Hero dengan tajuk besar `Welcome to the Future of Booking`
- ❌ Kad dengan shadow tebal + icon emoji
- ❌ Teks `✨`, `🚀`, `Discover`, `Unlock`, `Seamless`, `Elevate`
- ❌ 3 kad feature `Fast, Secure, Easy` yang kosong
- ❌ Warna pelangi untuk setiap status
- ❌ Animasi berlebihan, confetti

Buat macam ni:
- ✅ Terus tunjuk kalendar dan booking — user datang nak book, bukan baca marketing
- ✅ Satu aksen kuning sahaja, selebihnya neutral
- ✅ Label jelas dalam BM/EN: `Tempah / Book`, `Lulus / Approve`, `Tolak / Reject`, `Batal / Cancel`
- ✅ Ruang putih yang cukup, jangan sumbat semua dalam satu skrin

## 7. Dwibahasa BM / EN

- Toggle di header: `BM | EN` atau dropdown dengan bendera teks sahaja, bukan emoji bendera.
- Contoh mapping:
  - `Tempah / Book`, `Kalendar / Calendar`, `Tempahan Saya / My Bookings`, `Menunggu / Pending`, `Diluluskan / Approved`, `Ditolak / Rejected`, `Sahkan Pulang / Confirm Return`
- Semua string dalam `lib/i18n/ms.json` dan `en.json`. Jangan hardcode.

## 8. Dark Mode

- Toggle di header: icon Sun / Moon Lucide.
- Simpan pilihan dalam `profiles.theme` dan juga `localStorage`.
- Semak semua halaman dalam dark mode — teks kuning atas background gelap mesti cukup kontras. Kuning `#FFC531` atas `#0F1220` OK, kuning atas putih jangan guna untuk teks.

## 9. Contoh Rupa Kalendar (Penerangan, Bukan Code)

- Week view: Kolum Isnin - Jumaat (atau Isnin - Ahad ikut setting), baris masa 08:00 - 18:00 setiap 30 min.
- Slot Free: Putih, border putus-putus kelabu, bila hover jadi kelabu muda.
- Slot Busy (Staff): Kelabu muda penuh, label `Busy`, tak boleh klik untuk detail.
- Slot Busy (Admin): Biru muda, label ringkas resource.
- Slot Booking Saya: Border biru RAC tebal 2px, label tajuk saya.
- Drawer booking: Dari kanan, lebar 420px desktop, full screen mobile. Isi: Tajuk, Tarikh, Masa, Pilih Bilik, Pilih Equipment (dengan kuantiti stepper), butang Hantar.

## 10. Aksesibiliti

- Semua butang ada `aria-label` dalam bahasa yang dipilih.
- Kontras teks atas background mesti >= 4.5:1.
- Fokus keyboard nampak outline biru RAC.
