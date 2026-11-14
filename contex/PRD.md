# PRD — Shared Resource Reservation System for RAC
## Railway Assets Corporation (RAC)

**Nama Projek:** Shared Resource Reservation System for RAC
**Versi PRD:** 1.0 — Untuk Antigravity
**Bahasa PRD:** Bahasa Melayu (UI dwibahasa BM / EN)
**Tech Stack Tetap:** Next.js (App Router) + TypeScript + Tailwind + shadcn/ui + Supabase + Vercel (Free Tier)
**Kaedah:** RAD — Prototype, Uji, Baiki, Ulang
**Dokumen Asal:** Chapter 1 FYP Muhammad Amir Azib Bin Masri

> Arahan untuk Antigravity: Ikut fail ini 100%. Jangan tambah feature luar dari PRD ini. Kalau ada yang bercanggah, PRD ini yang menang. Rujuk ARCHITECTURE.md, DATABASE.md, API_CONTRACT.md, DESIGN_SYSTEM.md, AGENTS.md.

---

## 1. Latar Belakang & Masalah

RAC sekarang tempah resource secara manual:
- Staff WhatsApp admin officer atau text kawan untuk tanya bilik kosong ke tak, atau jalan pergi tengok bilik.
- Pernah berlaku double-booking Bilik Mesyuarat A sebab seorang book ikut text, seorang lagi tulis dalam logbook fizikal.
- Kalau aktiviti perlukan bilik + projector, kena contact Admin untuk bilik, lepas tu pergi kaunter IT isi borang lain untuk projector. Kalau jadual berubah, kena maklum dua-dua pihak manual.
- Rekod dalam logbook kertas, kadang hilang, susah nak trace siapa pinjam laptop apa dan bila patut pulang.
- Management nak laporan penggunaan untuk buat keputusan beli equipment baru, tapi data atas kertas tiada nombor yang boleh dipercayai.

Temubual dengan Wan Norfaktiah Binti Abdullah, IT Executive RAC, sahkan masalah di atas.

## 2. Objektif

1. Bina sistem web berpusat untuk tempah bilik mesyuarat dan peralatan IT, dengan paparan availability real-time dan conflict detection.
2. Automatikkan lifecycle booking — hantar, lulus, batal, pulang — dengan role-based access, approval workflow dan notifikasi.
3. Nilai keberkesanan melalui ujian pengguna (SUS, masa nak book, kadar double-booking, masa approval).

## 3. Skop

### Dalam Skop (MVP)
- Auth staff RAC sahaja, domain `@rac.gov.my`
- Tempah 10 Bilik Mesyuarat + Peralatan IT (Projector, Laptop, Kamera, Green Screen, Lampu)
- Satu booking boleh campur bilik + banyak equipment dalam satu borang
- Kalendar Week (default) / Day / Month, tunjuk Free / Busy sahaja untuk Staff
- Dual approval selari: Admin untuk bilik, IT Admin untuk equipment
- Waiting list + notifikasi bila resource jadi kosong / dipulangkan
- Cancel, Return, Laporan asas
- Dwibahasa BM / EN dengan toggle, Dark Mode
- Responsive mobile + desktop

### Luar Skop (Jangan Buat)
- Bayaran, denda, invoicing
- Integrasi WhatsApp, Google Calendar, Outlook
- Recurring booking (Phase 2)
- Booking untuk pihak luar RAC / public
- Chat dalam sistem, video call
- App iOS / Android native

## 4. Pengguna & Peranan

| Peranan | Siapa | Apa Boleh Buat |
|---|---|---|
| **Staff** | Staff RAC berdaftar | Daftar sendiri, login, tengok availability (Free/Busy sahaja), buat booking, tengok booking sendiri, cancel ikut rule, mohon waiting list, tukar bahasa, tukar dark mode |
| **Admin** | Admin RAC | Semua Staff + urus bilik mesyuarat (tambah/edit/padam, set kapasiti, set aktif/tak aktif), approve / tolak bahagian bilik, tengok semua booking bilik, tengok laporan |
| **IT Admin** | IT RAC | Semua Staff + urus equipment (tambah/edit/padam, set kuantiti, set status), approve / tolak bahagian equipment, sahkan return equipment, tengok semua booking equipment, tengok laporan |

**Peraturan penting:**
- Staff TIDAK nampak detail booking orang lain. Kalendar Staff hanya tunjuk `Busy / Free`. Nama peminjam, tajuk mesyuarat disembunyikan.
- Admin nampak detail booking bilik sahaja. IT Admin nampak detail booking equipment sahaja. Dua-dua nampak laporan agregat.
- Daftar: Staff daftar sendiri. Sistem semak domain `@rac.gov.my`. Lepas daftar, Admin perlu sahkan akaun jadi aktif sebelum boleh booking. Ini elak orang luar masuk.

## 5. Senarai Resource (Seed Data)

Admin boleh edit semua ini dalam sistem. Ini nilai awal sahaja.

### 5.1 Bilik Mesyuarat — 10 Bilik, Kapasiti Berbeza

| ID | Nama | Kapasiti | Nota |
|---|---|---|---|
| BM-01 | Bilik Mesyuarat 1 | 6 | Kecil |
| BM-02 | Bilik Mesyuarat 2 | 8 | Kecil |
| BM-03 | Bilik Mesyuarat 3 | 8 | Kecil |
| BM-04 | Bilik Mesyuarat 4 | 10 | Sederhana |
| BM-05 | Bilik Mesyuarat 5 | 10 | Sederhana |
| BM-06 | Bilik Mesyuarat 6 | 12 | Sederhana |
| BM-07 | Bilik Mesyuarat 7 | 12 | Sederhana |
| BM-08 | Bilik Mesyuarat 8 | 20 | Besar |
| BM-09 | Bilik Mesyuarat 9 | 30 | Besar |
| BM-10 | Bilik Mesyuarat 10 / Dewan | 50 | Dewan |

Setiap bilik ada: nama, kapasiti, lokasi / aras, kemudahan (contoh: whiteboard, TV), gambar (pilihan), status Aktif / Penyelenggaraan.

### 5.2 Peralatan IT

| Equipment | Kuantiti Awal | Unit |
|---|---|---|
| Projector | 5 | unit, boleh book 1 unit setiap booking |
| Laptop | 8 | unit |
| Kamera | 3 | unit |
| Green Screen | 2 | unit |
| Lampu / Lighting Kit | 4 | set |

Setiap equipment ada: nama, kuantiti total, kuantiti tersedia (dikira dari booking yang Lulus + Belum Pulang), status (Baik / Rosak / Penyelenggaraan), gambar (pilihan).

## 6. User Stories Utama

1. Sebagai Staff, saya nak tengok kalendar minggu ni dan terus nampak slot mana kosong, supaya saya tak payah WhatsApp admin.
2. Sebagai Staff, saya nak buat satu booking untuk bilik + projector + laptop dalam satu borang, supaya saya tak payah isi dua borang.
3. Sebagai Staff, saya nak tahu status booking saya — menunggu Admin, menunggu IT Admin, lulus, ditolak, dan sebab ditolak.
4. Sebagai Admin, saya nak approve / tolak bahagian bilik sahaja, tanpa ganggu bahagian equipment.
5. Sebagai IT Admin, saya nak approve / tolak bahagian equipment dan sahkan bila equipment dah dipulangkan.
6. Sebagai Staff, kalau resource penuh, saya nak masuk waiting list dan dapat notifikasi bila ada yang cancel / pulangkan.
7. Sebagai Admin / IT Admin, saya nak tengok laporan: booking ikut bulan, resource paling kerap guna, masa approval purata.

## 7. Functional Requirements

### FR1 — Auth & Akaun
- FR1.1 Daftar dengan nama penuh, email `@rac.gov.my`, kata laluan, jabatan. Email disahkan melalui link Supabase Auth.
- FR1.2 Akaun baru status `Pending Activation`. Admin aktifkan manual. Sebelum aktif, tak boleh booking, hanya boleh tengok availability.
- FR1.3 Login / Logout dengan Supabase Auth. Lupa kata laluan melalui email reset.
- FR1.4 Profile: nama, jabatan, telefon (pilihan), bahasa pilihan (BM/EN), tema (Light/Dark).
- FR1.5 Role disimpan dalam table `profiles`, bukan dalam metadata Auth sahaja. RLS ikut role.

### FR2 — Lihat Resource & Availability
- FR2.1 Senarai resource dengan tapis ikut jenis (Bilik / Equipment), kapasiti minima, carian nama.
- FR2.2 Kalendar: default Week, boleh tukar ke Day / Month. Week tunjuk slot masa 08:00 - 18:00. Month tunjuk dot / ringkasan busy.
- FR2.3 Untuk Staff, kalendar tunjuk `Busy` sahaja, tanpa nama / tajuk booking orang lain.
- FR2.4 Klik slot kosong > buka drawer booking. Klik slot busy > tunjuk pilihan `Join Waiting List`.
- FR2.5 Conflict detection real-time: bila user pilih tarikh + masa + resource, sistem semak overlap dengan booking yang status `Pending / Approved` dan tunjuk amaran terus, tak boleh hantar kalau overlap.

### FR3 — Buat Booking (Core Flow)
- FR3.1 Borang booking: Tajuk, Tujuan (pilihan), Tarikh, Masa Mula, Masa Tamat, Bilik (pilihan, 0 atau 1), Equipment (pilihan, 0 atau banyak, setiap satu pilih kuantiti 1).
- FR3.2 Validasi: Masa tamat > masa mula. Tempoh minima 30 minit, maksima 8 jam. Tarikh tak boleh lepas. Mesti pilih sekurang-kurangnya 1 bilik ATAU 1 equipment.
- FR3.3 Booking yang hanya bilik: hantar ke Admin sahaja. Hanya equipment: hantar ke IT Admin sahaja. Campur: hantar ke dua-dua serentak.
- FR3.4 Selepas hantar, booking dapat nombor rujukan: `RAC-YYYY-XXXX` contoh `RAC-2026-0042`.
- FR3.5 User nampak status semasa booking dalam `Booking Saya`.

### FR4 — Approval Workflow (Dual Approval Selari)
Status booking keseluruhan:

| Status | Maksud |
|---|---|
| `Menunggu Kelulusan` | Menunggu Admin dan/atau IT Admin |
| `Lulus Sebahagian` | Satu bahagian dah lulus, satu lagi masih menunggu (hanya untuk booking campur) |
| `Diluluskan` | Semua bahagian yang perlu dah lulus |
| `Ditolak` | Sekurang-kurangnya satu bahagian ditolak |
| `Dibatalkan` | User / Admin batalkan |
| `Selesai` | Masa booking dah lepas + equipment (jika ada) dah disahkan pulang |
| `Lewat Pulang` | Masa tamat dah lepas tapi equipment belum disahkan pulang |

Sub-status setiap bahagian (bilik / equipment):
- `Menunggu`, `Lulus`, `Tolak (dengan sebab wajib)`

Peraturan:
- FR4.1 Admin hanya boleh approve / tolak bahagian bilik. IT Admin hanya bahagian equipment.
- FR4.2 Bila approve / tolak, approver WAJIB isi nota jika tolak. Nota tunjuk kepada peminjam.
- FR4.3 Kalau satu bahagian ditolak, user boleh edit dan hantar semula bahagian tu sahaja, tanpa perlu buat booking baru. Booking lain yang dah lulus kekal.
- FR4.4 Semua approval direkod: siapa, bila, nota.

### FR5 — Cancel
- FR5.1 Staff boleh cancel sendiri jika **lebih 2 jam sebelum masa mula**. Cancel terus jadi `Dibatalkan`, tanpa perlu approval.
- FR5.2 Jika **kurang 2 jam sebelum masa mula**, butang Cancel tukar jadi `Mohon Batal`. User wajib isi sebab. Admin / IT Admin yang berkaitan perlu sahkan pembatalan.
- FR5.3 Admin / IT Admin boleh batalkan mana-mana booking dengan sebab.
- FR5.4 Bila booking dibatalkan, slot jadi kosong dan sistem proses waiting list (FR7).

### FR6 — Return Equipment
- FR6.1 Untuk booking ada equipment, selepas masa tamat, status jadi menunggu return.
- FR6.2 Staff tekan `Dah Pulang` sebagai isyarat. IT Admin sahkan `Sahkan Pulang` selepas semak fizikal.
- FR6.3 Hanya IT Admin boleh sahkan pulang. Staff tak boleh sahkan sendiri.
- FR6.4 Jika 1 jam selepas masa tamat masih belum sah pulang, sistem tandakan `Lewat Pulang` dan hantar notifikasi kepada Staff + IT Admin.
- FR6.5 Bilik tidak perlu proses return. Bilik auto `Selesai` bila masa tamat.

### FR7 — Waiting List
- FR7.1 Bila resource penuh / slot busy, user boleh tekan `Join Waiting List` untuk resource + slot masa tu.
- FR7.2 Waiting list ikut FIFO — siapa masuk dulu, dia dulu.
- FR7.3 Bila ada cancellation / return, sistem ambil orang pertama dalam queue dan hantar notifikasi (in-app + email): `Resource dah kosong, awak ada 2 jam untuk sahkan booking`.
- FR7.4 User ada 2 jam untuk tekan `Sahkan & Booking`. Kalau tak sahkan dalam 2 jam, slot pass kepada orang seterusnya dalam queue, dan user pertama dikeluarkan dari queue tu.
- FR7.5 User boleh keluar dari waiting list bila-bila masa.

### FR8 — Notifikasi
- FR8.1 In-app notification + Email (Supabase Auth email / Supabase + Resend melalui Vercel — pilih yang free, jangan tambah servis berbayar).
- FR8.2 Notifikasi wajib untuk: Booking dihantar, Booking diluluskan, Booking ditolak (dengan sebab), Booking dibatalkan, Peringatan 1 jam sebelum mula, Equipment lewat pulang, Waiting list slot kosong, Permohonan batal kurang 2 jam.
- FR8.3 Bell icon dengan badge unread, senarai notifikasi boleh dibaca / tandakan semua dibaca.
- FR8.4 Tiada WhatsApp dalam MVP.

### FR9 — Laporan & Dashboard
- FR9.1 Dashboard Staff: Booking akan datang, booking menunggu, notifikasi terbaru.
- FR9.2 Dashboard Admin / IT Admin: Queue approval, booking hari ini, resource dalam penyelenggaraan, waiting list aktif.
- FR9.3 Laporan (boleh tapis ikut bulan / resource): Jumlah booking ikut bulan, Resource paling kerap guna, Kadar double-booking (patut 0 selepas sistem), Purata masa approval (jam), Kadar cancel.
- FR9.4 Export laporan ke CSV (cukup, tak perlu PDF dalam MVP).

### FR10 — Pengurusan Admin
- FR10.1 Admin urus bilik: tambah, edit kapasiti / status, nyahaktif bila penyelenggaraan.
- FR10.2 IT Admin urus equipment: tambah, edit kuantiti / status, tandakan rosak.
- FR10.3 Admin aktifkan / nyahaktifkan akaun Staff, tukar role Staff ke Admin / IT Admin (hanya Admin boleh buat ini).
- FR10.4 Log aktiviti asas: siapa approve / tolak / batal / sah pulang, bila.

### FR11 — Dwibahasa & Tema
- FR11.1 Toggle BM / EN di header. Default ikut bahasa browser, kalau tak ada, default BM.
- FR11.2 Semua string UI dalam fail dictionary `ms.json` / `en.json`. Jangan hardcode string BM/EN dalam komponen.
- FR11.3 Pilihan bahasa disimpan dalam profile user, kekal lepas login semula.
- FR11.4 Dark Mode toggle. Warna ikut DESIGN_SYSTEM.md. Default Light.

### FR12 — Carian & Tapis
- FR12.1 Carian booking ikut nombor rujukan, tajuk, resource.
- FR12.2 Tapis booking ikut status, tarikh, jenis resource.

## 8. Non-Functional Requirements

- **NFR1 Prestasi:** Kalendar Week load < 2 saat dalam rangkaian biasa. Conflict check < 500ms.
- **NFR2 Keselamatan:** Supabase RLS ON untuk semua table. Staff tak boleh baca booking orang lain secara detail. Semua query ikut `auth.uid()`. Kata laluan ikut Supabase Auth, jangan simpan sendiri.
- **NFR3 Free Tier:** Mesti muat dalam Supabase Free + Vercel Hobby. Elak query N+1, elak Realtime untuk semua table — guna Realtime hanya untuk notifikasi / status booking. Elak cron berat.
- **NFR4 Responsive:** Mobile 360px sampai desktop 1440px. Kalendar mobile tunjuk Day view secara auto, desktop Week.
- **NFR5 Kebolehcapaian:** Kontras ikut WCAG, semua butang ada label, fokus keyboard boleh guna.
- **NFR6 Kebolehpercayaan:** Double-booking mesti mustahil di peringkat database — guna transaction + unique constraint / check overlap dalam Server Action, bukan semak di frontend sahaja.

## 9. Aliran Booking — Ringkasan

1. Staff login > tengok Kalendar Week
2. Klik slot kosong > isi borang (bilik + equipment)
3. Sistem semak conflict > kalau overlap, block + cadang slot lain
4. Hantar > booking status `Menunggu Kelulusan`, notifikasi ke Admin / IT Admin yang berkaitan
5. Admin approve bilik, IT Admin approve equipment (selari)
6. Bila semua lulus > status `Diluluskan`, notifikasi + email ke Staff
7. 1 jam sebelum mula > peringatan
8. Masa tamat > bilik auto Selesai, equipment tunggu `Sahkan Pulang` oleh IT Admin
9. Kalau cancel / pulang > proses waiting list

## 10. Kriteria Penerimaan (Definition of Done)

- [ ] Staff domain `@rac.gov.my` sahaja boleh daftar, akaun perlu diaktifkan Admin
- [ ] Tak boleh buat booking yang overlap untuk resource yang sama — diuji dengan 2 booking serentak
- [ ] Booking campur bilik + equipment perlukan dua approval, dan status jadi betul
- [ ] Staff hanya nampak Free/Busy untuk booking orang lain
- [ ] Waiting list: orang pertama dapat notifikasi bila slot kosong, ada 2 jam untuk claim
- [ ] Cancel >2 jam boleh terus, <2 jam perlu mohon + sebab
- [ ] IT Admin sahaja boleh sahkan pulang
- [ ] Notifikasi in-app + email untuk semua event dalam FR8.2
- [ ] Kalendar Week default, boleh tukar Day / Month
- [ ] Toggle BM/EN berfungsi untuk semua halaman utama, Dark Mode berfungsi
- [ ] Laporan CSV boleh export dan nombor betul

## 11. Penilaian FYP (Bukan Code, Tapi PRD Kena Sokong)

Sistem mesti boleh ukur:
- Masa nak siapkan satu booking (dari buka kalendar sampai hantar)
- Kadar double-booking sebelum vs selepas
- Masa approval purata
- Skor SUS dari ujian pengguna

Sebab itu, simpan `created_at`, `approved_at`, `cancelled_at` untuk setiap booking dan approval.

## 12. Andaian & Risiko

- Andaian: Semua Staff ada email `@rac.gov.my` yang aktif.
- Andaian: Senarai 10 bilik dan kuantiti equipment di atas adalah nilai awal, Admin boleh betulkan dalam sistem.
- Risiko: Supabase Free Tier limit — mitigasi dengan query cekap dan elak simpan gambar besar. Gambar resource compress < 1MB.
- Risiko: User tak semak email — mitigasi dengan in-app notification sebagai utama, email sebagai sokongan.
