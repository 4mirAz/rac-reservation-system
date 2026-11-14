# API_CONTRACT — Server Actions & Queries

> Sistem ini TIDAK guna REST Express. Semua operasi melalui Next.js Server Actions dalam folder `actions/`. Fail ini adalah kontrak yang Antigravity mesti ikut — nama fungsi, input, output, dan siapa boleh panggil.

## Prinsip

- Semua Server Action mesti: `1) Semak session, 2) Semak role, 3) Validasi zod, 4) Jalankan query, 5) Return { success, data | error }`.
- Jangan dedahkan `error` database mentah kepada client. Return mesej mesra BM/EN.
- Semua masa simpan dalam UTC (`timestamptz`), papar ikut Asia/Kuala_Lumpur.

## 1. Auth

### `signUpStaff(input)`
- Input: `{ full_name, email, password, department }`
- Validasi: email mesti berakhir `@rac.gov.my`.
- Output: `{ success, userId }` atau error `Email mesti @rac.gov.my`.
- Kesan: Buat user Auth + row `profiles` status `pending`.

### `activateUser(userId)`
- Siapa: Admin sahaja.
- Output: `profiles.status = active`.

### `updateProfile(input)`
- Input: `{ full_name?, phone?, department?, preferred_language, theme }`
- Siapa: Diri sendiri sahaja.

## 2. Resources

### `listResources(filter)`
- Input: `{ type?, search?, minCapacity? }`
- Output: Senarai resource aktif + `availableQuantity` untuk equipment.
- Siapa: Semua yang login.

### `createResource(input)` / `updateResource(id, input)` / `deleteResource(id)`
- Siapa: Admin untuk `type = meeting_room`, IT Admin untuk `type = equipment`.
- Validasi: Bilik mesti ada `capacity > 0`. Equipment mesti ada `total_quantity > 0`.

## 3. Bookings — Core

### `createBooking(input)`
- Input:
```ts
{
  title: string,
  purpose?: string,
  startAt: string, // ISO
  endAt: string,
  roomId?: string, // 0 atau 1
  equipments: { resourceId: string, quantity: number }[] // 0 atau banyak
}
```
- Validasi: `endAt > startAt`, tempoh 30 min - 8 jam, mesti ada sekurang-kurangnya 1 room ATAU 1 equipment.
- Logic: Semak overlap untuk setiap resource dalam transaction. Kalau overlap, return error `RESOURCE_BUSY` + senarai slot alternatif yang dekat.
- Kesan: Insert `bookings` + `booking_items` + `approvals` (1 row untuk room jika ada bilik, 1 row untuk equipment jika ada equipment) + `notifications` untuk approver.
- Output: `{ success, bookingId, referenceCode, status }`

### `getCalendarWeek(startDate, endDate)`
- Input: Minggu yang diminta sahaja, jangan ambil semua booking.
- Output: Untuk Staff: `{ resourceId, startAt, endAt, isBusy: true }` sahaja, tanpa detail. Untuk Admin / IT Admin: detail penuh ikut bahagian masing-masing.

### `getMyBookings(filter)`
- Input: `{ status?, search?, page? }` — pagination limit 20.
- Output: Booking sendiri + items + approvals.

### `getBookingDetail(bookingId)`
- Semak akses: Pemilik, atau Admin jika ada bilik, atau IT Admin jika ada equipment. Kalau tidak, return error `FORBIDDEN`.

### `approveBookingPart(input)`
- Input: `{ bookingId, part: 'room' | 'equipment', decision: 'approved' | 'rejected', note? }`
- Siapa: Admin untuk `room`, IT Admin untuk `equipment`.
- Validasi: `note` wajib jika `rejected`.
- Logic: Update `approvals`, kira status keseluruhan booking, hantar notification ke peminjam.
- Output: Status booking baru.

### `resubmitBookingPart(bookingId, part, newResourceId?)`
- Untuk booking yang ditolak sebahagian. User boleh tukar resource / masa untuk bahagian yang ditolak sahaja dan hantar semula. Bahagian yang dah lulus kekal.

### `cancelBooking(bookingId, reason?)`
- Jika `now < startAt - 2 jam`: Cancel terus, status `cancelled`, proses waiting list.
- Jika `now >= startAt - 2 jam`: Buat `cancel_requested_at`, `cancel_request_reason`, status kekal `pending` tapi flag mohon batal. Hantar notification ke approver untuk sahkan.
- Admin / IT Admin boleh sahkan cancel request melalui `confirmCancelRequest(bookingId)`.

### `confirmReturn(bookingItemId)`
- Siapa: IT Admin sahaja.
- Kesan: Set `returned_at = now`, `return_confirmed_by = uid`. Kalau semua equipment dah pulang dan masa dah lepas, booking jadi `completed`. Proses waiting list untuk equipment tu.

## 4. Waiting List

### `joinWaitingList(input)`
- Input: `{ resourceId, desiredStart, desiredEnd }`
- Output: Posisi dalam queue.

### `leaveWaitingList(waitingId)`
- User boleh keluar bila-bila.

### `claimWaitingList(waitingId)`
- Dipanggil bila user dapat notifikasi slot kosong. Semak `expires_at` masih belum lepas. Kalau lepas, return error `EXPIRED` dan pass ke orang seterusnya.
- Kesan: Buat booking baru secara auto dengan data dari waiting list, atau buka borang booking yang dah pre-fill — pilih cara kedua (pre-fill) supaya user sahkan sekali lagi.

### `processWaitingList(resourceId, slot)` — Server sahaja, dipanggil selepas cancel / return
- Ambil queue pertama `status = waiting`, set `status = notified`, `notified_at = now`, `expires_at = now + 2 jam`, hantar notification + email.

## 5. Notifications

### `listNotifications(page?)`
- Output: 20 terbaru, `is_read` flag.

### `markNotificationRead(id)` / `markAllNotificationsRead()`

## 6. Reports

### `getReport(filter)`
- Input: `{ month, resourceId? }`
- Output:
```ts
{
  totalBookings: number,
  bookingsByMonth: { month: string, count: number }[],
  mostUsedResources: { resourceName: string, count: number }[],
  avgApprovalHours: number,
  doubleBookingCount: number, // patut 0
  cancelRate: number
}
```
- Siapa: Admin / IT Admin sahaja.

### `exportReportCSV(filter)`
- Return CSV string untuk download. Jangan buat PDF dalam MVP.

## 7. Error Codes (Standard)

| Kod | Maksud |
|---|---|
| `UNAUTHORIZED` | Belum login |
| `FORBIDDEN` | Role tak cukup |
| `RESOURCE_BUSY` | Resource dah ada booking overlap |
| `INVALID_TIME` | Masa tak sah / tempoh luar 30 min - 8 jam |
| `ACCOUNT_PENDING` | Akaun belum diaktifkan Admin |
| `WAITING_EXPIRED` | Tempoh 2 jam claim waiting list dah lepas |
| `VALIDATION_ERROR` | Input tak ikut zod |

Semua error mesti tunjuk mesej BM/EN ikut bahasa user, bukan mesej teknikal.
