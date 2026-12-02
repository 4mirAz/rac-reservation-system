import fs from "fs";
import path from "path";
import { createClient } from "@supabase/supabase-js";

const envPath = path.join(process.cwd(), ".env.local");
const env = Object.fromEntries(
  fs
    .readFileSync(envPath, "utf8")
    .split(/\r?\n/)
    .filter((l) => l && !l.startsWith("#"))
    .map((l) => {
      const idx = l.indexOf("=");
      return [l.slice(0, idx), l.slice(idx + 1)];
    })
);

const supabase = createClient(
  env.NEXT_PUBLIC_SUPABASE_URL,
  env.SUPABASE_SERVICE_ROLE_KEY
);

const ROOMS = {
  BM1: "11111111-1111-1111-1111-000000000001",
  BM2: "11111111-1111-1111-1111-000000000002",
  BM3: "11111111-1111-1111-1111-000000000003",
  BM4: "11111111-1111-1111-1111-000000000004",
  BM5: "11111111-1111-1111-1111-000000000005",
  BM6: "11111111-1111-1111-1111-000000000006",
  BM7: "11111111-1111-1111-1111-000000000007",
  BM8: "11111111-1111-1111-1111-000000000008",
  BM9: "11111111-1111-1111-1111-000000000009",
  BM10: "11111111-1111-1111-1111-000000000010",
};

const EQUIP = {
  PROJECTOR: "22222222-2222-2222-2222-000000000001",
  LAPTOP: "22222222-2222-2222-2222-000000000002",
  KAMERA: "22222222-2222-2222-2222-000000000003",
  GREENSCREEN: "22222222-2222-2222-2222-000000000004",
  LIGHTING: "22222222-2222-2222-2222-000000000005",
};

async function ensureUser(email, password, fullName, department, phone, role, status) {
  const { data: list } = await supabase.auth.admin.listUsers();
  let user = list?.users.find((u) => u.email?.toLowerCase() === email.toLowerCase());
  if (!user) {
    const { data: created, error } = await supabase.auth.admin.createUser({
      email,
      password,
      email_confirm: true,
      user_metadata: { full_name: fullName, department, phone, role, status },
    });
    if (error) throw error;
    user = created.user;
  }
  await supabase.from("profiles").upsert(
    {
      id: user.id,
      full_name: fullName,
      email,
      department,
      phone,
      role,
      status,
      preferred_language: "ms",
      updated_at: new Date().toISOString(),
    },
    { onConflict: "id" }
  );
  return user.id;
}

async function main() {
  console.log("Menyemak dan menyediakan pengguna demo & rakan sekerja RAC...");
  const adminId = await ensureUser("admin@rac.gov.my", "Admin123!", "Pentadbir Utama RAC", "Pentadbiran & Fasiliti", "012-3456780", "admin", "active");
  const itAdminId = await ensureUser("itadmin@rac.gov.my", "Itadmin123!", "Pegawai IT RAC", "Teknologi Maklumat", "012-3456781", "it_admin", "active");
  const staff1Id = await ensureUser("staff1@rac.gov.my", "Staff123!", "Muhammad Amir (Staf)", "Aset & Operasi", "012-3456782", "staff", "active");
  const amirId = await ensureUser("amir@rac.gov.my", "Staff123!", "Amir Azib", "Bahagian Kejuruteraan Rel", "012-3456783", "staff", "active");
  const nurulId = await ensureUser("nurul.ain@rac.gov.my", "Staff123!", "Nurul Ain Binti Hassan", "Unit Kewangan & Perolehan", "012-3456784", "staff", "active");
  await ensureUser("farid.zulkifli@rac.gov.my", "Staff123!", "Farid Zulkifli", "Bahagian Operasi Stesen", "012-3456785", "staff", "pending");

  // Padam rekod ujian lama yang tidak kemas ("234", "try", dll.)
  console.log("Membersihkan rekod ujian lama...");
  await supabase.from("bookings").delete().in("reference_code", ["RAC-2026-0003", "RAC-2026-0004", "RAC-2026-0005", "RAC-2026-0006"]);
  await supabase.from("bookings").delete().like("reference_code", "RAC-2026-01%");
  await supabase.from("waiting_list").delete().neq("id", "00000000-0000-0000-0000-000000000000");
  await supabase.from("notifications").delete().neq("id", "00000000-0000-0000-0000-000000000000");

  const now = new Date();
  const twoHoursLater = new Date(now.getTime() + 2 * 60 * 60 * 1000).toISOString();

  const dummyBookings = [
    {
      ref: "RAC-2026-0101",
      userId: staff1Id,
      title: "Mesyuarat Penyelarasan Projek Aset Rel Wilayah",
      purpose: "Semakan kemajuan penyelenggaraan stesen koridor utara dan jadual pemeriksaan suku keempat.",
      startAt: "2026-12-03T09:00:00+08:00",
      endAt: "2026-12-03T11:00:00+08:00",
      status: "approved",
      roomId: ROOMS.BM4,
      equipments: [{ id: EQUIP.PROJECTOR, qty: 1 }],
      roomDecision: "approved",
      equipDecision: "approved",
    },
    {
      ref: "RAC-2026-0102",
      userId: amirId,
      title: "Taklimat Keselamatan Infrastruktur Stesen",
      purpose: "Taklimat pematuhan SOP keselamatan platform bersama pasukan kejuruteraan.",
      startAt: "2026-12-03T14:00:00+08:00",
      endAt: "2026-12-03T16:00:00+08:00",
      status: "approved",
      roomId: ROOMS.BM8,
      equipments: [{ id: EQUIP.LAPTOP, qty: 1 }],
      roomDecision: "approved",
      equipDecision: "approved",
    },
    {
      ref: "RAC-2026-0103",
      userId: staff1Id,
      title: "Sesi Rakaman Video Korporat RAC 2026",
      purpose: "Rakaman ucapan rasmi pengurusan tertinggi dan montaj hari inovasi RAC.",
      startAt: "2026-12-03T10:00:00+08:00",
      endAt: "2026-12-03T12:00:00+08:00",
      status: "pending",
      roomId: ROOMS.BM2,
      equipments: [
        { id: EQUIP.KAMERA, qty: 1 },
        { id: EQUIP.GREENSCREEN, qty: 1 },
        { id: EQUIP.LIGHTING, qty: 1 },
      ],
      roomDecision: "pending",
      equipDecision: "pending",
    },
    {
      ref: "RAC-2026-0104",
      userId: nurulId,
      title: "Bengkel Audit Dalaman & Kewangan Suku 4",
      purpose: "Semakan laporan perolehan aset dan penutupan akaun tahunan.",
      startAt: "2026-12-04T09:30:00+08:00",
      endAt: "2026-12-04T11:30:00+08:00",
      status: "pending",
      roomId: ROOMS.BM9,
      equipments: [],
      roomDecision: "pending",
      equipDecision: null,
    },
    {
      ref: "RAC-2026-0105",
      userId: staff1Id,
      title: "Latihan Sistem Pengurusan Aset Bersepadu",
      purpose: "Sesi latihan pengguna baharu bagi modul inventori dan tempahan sumber.",
      startAt: "2026-12-04T14:30:00+08:00",
      endAt: "2026-12-04T16:30:00+08:00",
      status: "partially_approved",
      roomId: ROOMS.BM6,
      equipments: [
        { id: EQUIP.LAPTOP, qty: 2 },
        { id: EQUIP.PROJECTOR, qty: 1 },
      ],
      roomDecision: "approved",
      equipDecision: "pending",
    },
    {
      ref: "RAC-2026-0106",
      userId: amirId,
      title: "Perbincangan Teknikal Sistem Isyarat Rel",
      purpose: "Penyelarasan spesifikasi teknikal bersama kontraktor utama.",
      startAt: "2026-12-07T10:00:00+08:00",
      endAt: "2026-12-07T12:00:00+08:00",
      status: "approved",
      roomId: ROOMS.BM5,
      equipments: [],
      roomDecision: "approved",
      equipDecision: null,
    },
    {
      ref: "RAC-2026-0107",
      userId: staff1Id,
      title: "Pembentangan Cadangan Naik Taraf Stesen Sentral",
      purpose: "Pembentangan pelan pembangunan fasiliti komersial 2027.",
      startAt: "2026-12-08T15:00:00+08:00",
      endAt: "2026-12-08T17:00:00+08:00",
      status: "pending",
      roomId: ROOMS.BM10,
      equipments: [{ id: EQUIP.PROJECTOR, qty: 1 }],
      roomDecision: "pending",
      equipDecision: "pending",
    },
    {
      ref: "RAC-2026-0108",
      userId: staff1Id,
      title: "Mesyuarat Jawatankuasa ICT & Keselamatan Siber RAC",
      purpose: "Semakan infrastruktur rangkaian pejabat dan peminjaman peralatan pembentangan.",
      startAt: "2026-12-01T09:00:00+08:00",
      endAt: "2026-12-01T11:00:00+08:00",
      status: "overdue_return",
      roomId: ROOMS.BM3,
      equipments: [
        { id: EQUIP.KAMERA, qty: 1 },
        { id: EQUIP.LAPTOP, qty: 1 },
      ],
      roomDecision: "approved",
      equipDecision: "approved",
      returnedAt: null,
    },
    {
      ref: "RAC-2026-0109",
      userId: staff1Id,
      title: "Taklimat Pengurusan Tender Aset 2026",
      purpose: "Taklimat tender terbuka kepada panel penilai teknikal.",
      startAt: "2026-11-26T10:00:00+08:00",
      endAt: "2026-11-26T12:00:00+08:00",
      status: "completed",
      roomId: ROOMS.BM7,
      equipments: [{ id: EQUIP.PROJECTOR, qty: 1 }],
      roomDecision: "approved",
      equipDecision: "approved",
      returnedAt: "2026-11-26T12:15:00+08:00",
    },
    {
      ref: "RAC-2026-0110",
      userId: amirId,
      title: "Mesyuarat Penyelarasan Operasi Stesen",
      purpose: "Mesyuarat bulanan operasi.",
      startAt: "2026-11-18T14:00:00+08:00",
      endAt: "2026-11-18T16:00:00+08:00",
      status: "cancelled",
      cancelReason: "Ditunda ke tarikh baharu atas arahan Pengarah Bahagian.",
      roomId: ROOMS.BM1,
      equipments: [],
      roomDecision: "approved",
      equipDecision: null,
    },
    {
      ref: "RAC-2026-0111",
      userId: nurulId,
      title: "Bengkel Perancangan Strategik RAC 2027",
      purpose: "Perbengkelan KPI tahunan jabatan.",
      startAt: "2026-10-21T09:00:00+08:00",
      endAt: "2026-10-21T12:00:00+08:00",
      status: "completed",
      roomId: ROOMS.BM10,
      equipments: [{ id: EQUIP.LAPTOP, qty: 1 }],
      roomDecision: "approved",
      equipDecision: "approved",
      returnedAt: "2026-10-21T12:20:00+08:00",
    },
  ];

  console.log("Memasukkan 11 rekod tempahan dummy + kelulusan selari...");
  const bookingIdByRef = {};

  for (const b of dummyBookings) {
    const createdAt = new Date(new Date(b.startAt).getTime() - 48 * 3600 * 1000).toISOString();
    const decidedAt = new Date(new Date(b.startAt).getTime() - 45 * 3600 * 1000).toISOString();

    const { data: insertedBooking, error: bErr } = await supabase
      .from("bookings")
      .insert({
        reference_code: b.ref,
        user_id: b.userId,
        title: b.title,
        purpose: b.purpose,
        start_at: b.startAt,
        end_at: b.endAt,
        status: b.status,
        cancel_reason: b.cancelReason || null,
        created_at: createdAt,
        updated_at: decidedAt,
      })
      .select("id")
      .single();

    if (bErr) throw bErr;
    const bookingId = insertedBooking.id;
    bookingIdByRef[b.ref] = bookingId;

    const items = [];
    if (b.roomId) {
      items.push({ booking_id: bookingId, resource_id: b.roomId, quantity: 1 });
    }
    for (const eq of b.equipments) {
      items.push({
        booking_id: bookingId,
        resource_id: eq.id,
        quantity: eq.qty,
        returned_at: b.returnedAt || null,
        return_confirmed_by: b.returnedAt ? itAdminId : null,
      });
    }
    if (items.length > 0) {
      await supabase.from("booking_items").insert(items);
    }

    const approvals = [];
    if (b.roomDecision) {
      approvals.push({
        booking_id: bookingId,
        part: "room",
        decision: b.roomDecision,
        decided_by: b.roomDecision !== "pending" ? adminId : null,
        decided_at: b.roomDecision !== "pending" ? decidedAt : null,
      });
    }
    if (b.equipDecision) {
      approvals.push({
        booking_id: bookingId,
        part: "equipment",
        decision: b.equipDecision,
        decided_by: b.equipDecision !== "pending" ? itAdminId : null,
        decided_at: b.equipDecision !== "pending" ? decidedAt : null,
      });
    }
    if (approvals.length > 0) {
      await supabase.from("approvals").insert(approvals);
    }
  }

  console.log("Memasukkan senarai menunggu (FIFO) dan notifikasi...");
  await supabase.from("waiting_list").insert([
    {
      user_id: staff1Id,
      resource_id: ROOMS.BM8,
      desired_start: "2026-12-03T14:00:00+08:00",
      desired_end: "2026-12-03T16:00:00+08:00",
      status: "notified",
      notified_at: now.toISOString(),
      expires_at: twoHoursLater,
    },
    {
      user_id: staff1Id,
      resource_id: ROOMS.BM5,
      desired_start: "2026-12-07T10:00:00+08:00",
      desired_end: "2026-12-07T12:00:00+08:00",
      status: "waiting",
    },
  ]);

  await supabase.from("notifications").insert([
    {
      user_id: staff1Id,
      type: "booking_approved",
      booking_id: bookingIdByRef["RAC-2026-0101"],
      title: "Tempahan Diluluskan Sepenuhnya",
      body: "Tempahan RAC-2026-0101 (Bilik Mesyuarat 4 & Projector) telah diluluskan oleh Admin dan IT Admin RAC.",
      is_read: false,
    },
    {
      user_id: staff1Id,
      type: "waiting_list_slot",
      booking_id: null,
      title: "Slot Senarai Menunggu Dibuka (2 Jam)",
      body: "Slot untuk Bilik Mesyuarat 8 kini terbuka. Sila tuntut slot dalam tempoh 2 jam sebelum diserahkan kepada pemohon seterusnya.",
      is_read: false,
    },
    {
      user_id: staff1Id,
      type: "overdue_return",
      booking_id: bookingIdByRef["RAC-2026-0108"],
      title: "Peringatan Pemulangan Peralatan IT",
      body: "Peralatan Kamera & Laptop bagi tempahan RAC-2026-0108 perlu dipulangkan ke Kaunter IT Aras 1 untuk pengesahan IT Admin.",
      is_read: false,
    },
    {
      user_id: adminId,
      type: "booking_submitted",
      booking_id: bookingIdByRef["RAC-2026-0103"],
      title: "Permohonan Kelulusan Bilik Baharu",
      body: "Muhammad Amir (Staf) memohon Bilik Mesyuarat 2 bagi Sesi Rakaman Video Korporat RAC 2026 (RAC-2026-0103).",
      is_read: false,
    },
    {
      user_id: adminId,
      type: "booking_submitted",
      booking_id: bookingIdByRef["RAC-2026-0104"],
      title: "Permohonan Kelulusan Bilik Baharu",
      body: "Nurul Ain Binti Hassan memohon Bilik Mesyuarat 9 bagi Bengkel Audit Dalaman Suku 4 (RAC-2026-0104).",
      is_read: false,
    },
    {
      user_id: itAdminId,
      type: "booking_submitted",
      booking_id: bookingIdByRef["RAC-2026-0105"],
      title: "Kelulusan Peralatan IT Diperlukan",
      body: "Bahagian bilik bagi RAC-2026-0105 telah diluluskan. Menunggu kelulusan anda untuk 2x Laptop & 1x Projector.",
      is_read: false,
    },
  ]);

  console.log("Selesai memasukkan semua data dummy dengan jayanya!");
}

main().catch((err) => {
  console.error("Ralat seed dummy data:", err);
  process.exit(1);
});
