"use server";

/**
 * RAC Shared Resource Reservation System
 * Server Actions: Tempahan Sumber & Pengesanan Konflik (Bookings & Conflict Detection)
 * Mengikut spesifikasi ketat PRD Seksyen 7 (FR3, FR4, FR5, FR6) & API_CONTRACT.md
 */

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { processNextInWaitingList } from "@/actions/waiting-list";
import { z } from "zod";

export interface ActionResult<T = any> {
  success: boolean;
  data?: T;
  error?: string;
  code?: string;
}

const bookingSchema = z.object({
  title: z.string().min(3, "Tajuk mesyuarat sekurang-kurangnya 3 aksara"),
  purpose: z.string().optional().nullable(),
  startAt: z.string().refine((val) => !isNaN(Date.parse(val)), "Format masa mula tidak sah"),
  endAt: z.string().refine((val) => !isNaN(Date.parse(val)), "Format masa tamat tidak sah"),
  roomId: z.string().uuid().optional().nullable(),
  equipments: z.array(
    z.object({
      resourceId: z.string().uuid(),
      quantity: z.number().int().positive().default(1),
    })
  ).default([]),
});

export type CreateBookingInput = z.infer<typeof bookingSchema>;

/**
 * 1. Cipta Tempahan Baharu (createBooking)
 * FUNGSI TERAS PALING PENTING:
 * - Semakan akaun aktif
 * - Satu borang boleh campur bilik + banyak peralatan
 * - Pengesanan konflik bertindih (Conflict Detection) di database
 * - Jana kod rujukan RAC-YYYY-XXXX
 * - Dual parallel approvals (Admin untuk bilik, IT Admin untuk alatan)
 */
export async function createBooking(input: CreateBookingInput): Promise<ActionResult<{
  bookingId: string;
  referenceCode: string;
  status: string;
}>> {
  try {
    const supabase = createClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
      return { success: false, error: "Sila log masuk untuk membuat tempahan.", code: "UNAUTHORIZED" };
    }

    // Semak profil & status akaun
    const { data: profile } = await supabase
      .from("profiles")
      .select("status, role, full_name")
      .eq("id", user.id)
      .single();

    if (profile?.status !== "active") {
      return {
        success: false,
        error: "Akaun anda masih belum diaktifkan oleh Admin RAC. Sila tunggu pengesahan sebelum membuat tempahan.",
        code: "ACCOUNT_PENDING",
      };
    }

    // Peraturan Pemisahan Peranan: Hanya Staf RAC sahaja dibenarkan membuat tempahan
    if (profile?.role !== "staff") {
      return {
        success: false,
        error: "Akaun pentadbir tidak dibenarkan membuat tempahan.",
        code: "FORBIDDEN",
      };
    }

    // Validasi input zod
    const validated = bookingSchema.safeParse(input);
    if (!validated.success) {
      const err = validated.error.errors[0]?.message || "Maklumat borang tidak sah";
      return { success: false, error: err, code: "VALIDATION_ERROR" };
    }

    const { title, purpose, startAt, endAt, roomId, equipments } = validated.data;
    const start = new Date(startAt);
    const end = new Date(endAt);
    const now = new Date();

    // Semak tarikh lalu
    if (start < new Date(now.getTime() - 5 * 60 * 1000)) {
      return { success: false, error: "Masa tempahan tidak boleh pada waktu yang telah lepas.", code: "INVALID_TIME" };
    }

    // Semak masa tamat > masa mula
    const durationMs = end.getTime() - start.getTime();
    const durationMinutes = durationMs / (1000 * 60);

    if (durationMinutes < 30 || durationMinutes > 8 * 60) {
      return {
        success: false,
        error: "Tempoh tempahan mestilah di antara 30 minit sehingga 8 jam.",
        code: "INVALID_TIME",
      };
    }

    // Mesti pilih sekurang-kurangnya 1 bilik ATAU 1 peralatan
    if (!roomId && equipments.length === 0) {
      return {
        success: false,
        error: "Sila pilih sekurang-kurangnya 1 bilik mesyuarat ATAU 1 peralatan IT.",
        code: "VALIDATION_ERROR",
      };
    }

    // =========================================================================
    // CONFLICT DETECTION: Semak pertindihan masa untuk setiap sumber
    // =========================================================================

    // 1. Semak bilik jika dipilih
    if (roomId) {
      const { data: overlapData, error: overlapError } = await supabase.rpc(
        "check_overlap",
        {
          p_resource_id: roomId,
          p_start: start.toISOString(),
          p_end: end.toISOString(),
        }
      );

      if (overlapError) {
        console.error("Ralat semak overlap bilik:", overlapError);
      }

      if (overlapData === true) {
        return {
          success: false,
          error: "Bilik mesyuarat yang dipilih telah ditempah pada masa ini. Sila pilih masa atau bilik lain.",
          code: "RESOURCE_BUSY",
        };
      }
    }

    // 2. Semak baki peralatan jika dipilih
    for (const eq of equipments) {
      const { data: availQty, error: availError } = await supabase.rpc(
        "available_quantity",
        {
          p_resource_id: eq.resourceId,
          p_start: start.toISOString(),
          p_end: end.toISOString(),
        }
      );

      if (availError) {
        console.error("Ralat semak kuantiti alatan:", availError);
      }

      if (availQty !== null && availQty < eq.quantity) {
        return {
          success: false,
          error: "Peralatan yang dipilih tidak mencukupi untuk slot masa tersebut. Baki tersedia: " + (availQty || 0),
          code: "RESOURCE_BUSY",
        };
      }
    }

    // =========================================================================
    // JANA NOMBOR RUJUKAN: RAC-YYYY-XXXX
    // =========================================================================
    let referenceCode = "";
    const { data: refData } = await supabase.rpc("generate_reference_code");
    if (refData) {
      referenceCode = refData;
    } else {
      const yr = new Date().getFullYear();
      const rand = Math.floor(1000 + Math.random() * 9000);
      referenceCode = `RAC-${yr}-${rand}`;
    }

    // =========================================================================
    // SIMPAN REKOD TEMPAHAN DALAM PANGKALAN DATA
    // Menggunakan adminSupabase (Service Role) di Server Action untuk mengelakkan
    // ralat infinite recursion pada polisi RLS PostgreSQL
    // =========================================================================
    const adminSupabase = createAdminClient();

    // 1. Cipta tempahan induk
    const { data: newBooking, error: bookingErr } = await adminSupabase
      .from("bookings")
      .insert({
        reference_code: referenceCode,
        user_id: user.id,
        title: title.trim(),
        purpose: purpose?.trim() || null,
        start_at: start.toISOString(),
        end_at: end.toISOString(),
        status: "pending",
      })
      .select("id, reference_code, status")
      .single();

    if (bookingErr || !newBooking) {
      return { success: false, error: bookingErr?.message || "Gagal mencipta rekod tempahan.", code: "DB_ERROR" };
    }

    const bookingId = newBooking.id;

    // 2. Masukkan item tempahan (booking_items)
    const itemsToInsert: any[] = [];
    if (roomId) {
      itemsToInsert.push({
        booking_id: bookingId,
        resource_id: roomId,
        quantity: 1,
      });
    }

    for (const eq of equipments) {
      itemsToInsert.push({
        booking_id: bookingId,
        resource_id: eq.resourceId,
        quantity: eq.quantity || 1,
      });
    }

    if (itemsToInsert.length > 0) {
      const { error: itemsErr } = await adminSupabase.from("booking_items").insert(itemsToInsert);
      if (itemsErr) {
        console.error("Ralat booking_items:", itemsErr);
      }
    }

    // 3. Masukkan rekod kelulusan (approvals)
    // Sekiranya ada bilik -> cipta row approval untuk 'room'
    // Sekiranya ada peralatan -> cipta row approval untuk 'equipment'
    const approvalsToInsert: any[] = [];
    if (roomId) {
      approvalsToInsert.push({
        booking_id: bookingId,
        part: "room",
        decision: "pending",
      });
    }
    if (equipments.length > 0) {
      approvalsToInsert.push({
        booking_id: bookingId,
        part: "equipment",
        decision: "pending",
      });
    }

    if (approvalsToInsert.length > 0) {
      await adminSupabase.from("approvals").insert(approvalsToInsert);
    }

    // 4. Hantar notifikasi kepada Admin / IT Admin berkaitan
    if (roomId) {
      // Dapatkan senarai Admin untuk notifikasi
      const { data: admins } = await adminSupabase
        .from("profiles")
        .select("id")
        .eq("role", "admin");

      if (admins && admins.length > 0) {
        const notifs = admins.map((adm) => ({
          user_id: adm.id,
          type: "booking_submitted",
          booking_id: bookingId,
          title: "Permohonan Tempahan Bilik Baru",
          body: `${profile?.full_name || "Staf"} telah memohon tempahan ${referenceCode}: ${title}`,
        }));
        await adminSupabase.from("notifications").insert(notifs);
      }
    }

    if (equipments.length > 0) {
      // Dapatkan senarai IT Admin untuk notifikasi
      const { data: itAdmins } = await adminSupabase
        .from("profiles")
        .select("id")
        .eq("role", "it_admin");

      if (itAdmins && itAdmins.length > 0) {
        const notifs = itAdmins.map((ita) => ({
          user_id: ita.id,
          type: "booking_submitted",
          booking_id: bookingId,
          title: "Permohonan Tempahan Peralatan IT Baru",
          body: `${profile?.full_name || "Staf"} telah memohon peralatan dalam tempahan ${referenceCode}: ${title}`,
        }));
        await adminSupabase.from("notifications").insert(notifs);
      }
    }

    revalidatePath("/calendar");
    revalidatePath("/bookings");
    revalidatePath("/admin/approvals");

    return {
      success: true,
      data: {
        bookingId: newBooking.id,
        referenceCode: newBooking.reference_code,
        status: newBooking.status,
      },
    };
  } catch (err: any) {
    console.error("Ralat createBooking:", err);
    return { success: false, error: "Ralat pelayan semasa menghantar tempahan.", code: "SERVER_ERROR" };
  }
}

/**
 * 2. Senarai Tempahan Saya (getMyBookings)
 */
export async function getMyBookings(filter?: { status?: string; search?: string }) {
  const supabase = createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) return [];

  const adminSupabase = createAdminClient();
  let query = adminSupabase
    .from("bookings")
    .select(`
      *,
      booking_items (
        id,
        quantity,
        returned_at,
        resources (
          id,
          name,
          type
        )
      ),
      approvals (
        id,
        part,
        decision,
        note,
        decided_at
      )
    `)
    .eq("user_id", user.id)
    .order("created_at", { ascending: false })
    .limit(20);

  if (filter?.status && filter.status !== "all") {
    query = query.eq("status", filter.status);
  }

  if (filter?.search) {
    query = query.or(`title.ilike.%${filter.search}%,reference_code.ilike.%${filter.search}%`);
  }

  const { data: bookings, error } = await query;

  if (error) {
    console.error("Ralat getMyBookings:", error);
    return [];
  }

  return bookings || [];
}

/**
 * 3. Dapatkan Butiran Tempahan (getBookingDetail)
 */
export async function getBookingDetail(bookingId: string) {
  const supabase = createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) return null;

  const adminSupabase = createAdminClient();
  const { data: booking, error } = await adminSupabase
    .from("bookings")
    .select(`
      *,
      profiles (
        id,
        full_name,
        email,
        department,
        phone
      ),
      booking_items (
        id,
        quantity,
        returned_at,
        return_confirmed_by,
        resources (
          id,
          name,
          type,
          capacity,
          location,
          facilities
        )
      ),
      approvals (
        id,
        part,
        decision,
        note,
        decided_at,
        decided_by,
        profiles:decided_by (
          full_name,
          role
        )
      )
    `)
    .eq("id", bookingId)
    .single();

  if (error || !booking) return null;

  // Semakan Akses Keselamatan
  const { data: myProfile } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", user.id)
    .single();

  const isOwner = booking.user_id === user.id;
  const isAdmin = myProfile?.role === "admin";
  const isItAdmin = myProfile?.role === "it_admin";

  if (!isOwner && !isAdmin && !isItAdmin) {
    return null; // Dihalang (FORBIDDEN)
  }

  return booking;
}

/**
 * 4. Pembatalan Tempahan (cancelBooking)
 * Peraturan PRD FR5:
 * - >2 jam sebelum masa mula: batal serta-merta tanpa perlu approval
 * - <2 jam sebelum masa mula: pemohon mohon batal + wajib nyatakan sebab
 */
export async function cancelBooking(bookingId: string, reason?: string): Promise<ActionResult> {
  try {
    const supabase = createClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
      return { success: false, error: "Sila log masuk.", code: "UNAUTHORIZED" };
    }

    const adminSupabase = createAdminClient();
    const { data: booking } = await adminSupabase
      .from("bookings")
      .select("*, booking_items(resource_id, resources(type))")
      .eq("id", bookingId)
      .single();

    if (!booking) {
      return { success: false, error: "Tempahan tidak dijumpai.", code: "NOT_FOUND" };
    }

    const { data: myProfile } = await supabase
      .from("profiles")
      .select("role")
      .eq("id", user.id)
      .single();

    const isOwner = booking.user_id === user.id;
    const isOfficer = myProfile?.role === "admin" || myProfile?.role === "it_admin";

    if (!isOwner && !isOfficer) {
      return { success: false, error: "Anda tiada kebenaran untuk membatalkan tempahan ini.", code: "FORBIDDEN" };
    }

    const startAt = new Date(booking.start_at).getTime();
    const now = Date.now();
    const hoursBeforeStart = (startAt - now) / (1000 * 60 * 60);

    // Sekiranya Admin/IT Admin membatalkan, atau pembatalan > 2 jam sebelum mula
    if (isOfficer || hoursBeforeStart > 2) {
      const { error: cancelErr } = await adminSupabase
        .from("bookings")
        .update({
          status: "cancelled",
          cancel_reason: reason || "Dibatalkan oleh pemohon",
          updated_at: new Date().toISOString(),
        })
        .eq("id", bookingId);

      if (cancelErr) {
        return { success: false, error: cancelErr.message, code: "DB_ERROR" };
      }

      // Hantar notifikasi pembatalan
      await adminSupabase.from("notifications").insert({
        user_id: booking.user_id,
        type: "booking_cancelled",
        booking_id: bookingId,
        title: "Tempahan Dibatalkan",
        body: `Tempahan ${booking.reference_code} telah berjaya dibatalkan.`,
      });

      // Proses senarai menunggu bagi setiap sumber yang dibatalkan (PRD FR5.4)
      if (booking.booking_items && booking.booking_items.length > 0) {
        for (const item of booking.booking_items) {
          if (item.resource_id) {
            await processNextInWaitingList(item.resource_id);
          }
        }
      }

      revalidatePath("/calendar");
      revalidatePath("/bookings");
      revalidatePath(`/bookings/${bookingId}`);

      return { success: true, data: { direct: true } };
    } else {
      // Kurang dari 2 jam: Mohon pembatalan dengan sebab wajib
      if (!reason || reason.trim().length === 0) {
        return {
          success: false,
          error: "Sebab pembatalan adalah wajib kerana tempahan bermula kurang dari 2 jam lagi.",
          code: "VALIDATION_ERROR",
        };
      }

      const { error: reqErr } = await adminSupabase
        .from("bookings")
        .update({
          cancel_requested_at: new Date().toISOString(),
          cancel_request_reason: reason.trim(),
          updated_at: new Date().toISOString(),
        })
        .eq("id", bookingId);

      if (reqErr) {
        return { success: false, error: reqErr.message, code: "DB_ERROR" };
      }

      // Periksa jenis sumber yang terlibat (bilik atau peralatan IT)
      const hasRoom = booking.booking_items?.some(
        (item: any) => item.resources?.type === "meeting_room"
      );
      const hasEquipment = booking.booking_items?.some(
        (item: any) => item.resources?.type === "equipment"
      );

      const notifs: any[] = [];

      // Hantar notifikasi cancel_request kepada Admin jika melibatkan bilik
      if (hasRoom || (!hasRoom && !hasEquipment)) {
        const { data: admins } = await adminSupabase
          .from("profiles")
          .select("id")
          .eq("role", "admin");
        if (admins) {
          for (const adm of admins) {
            notifs.push({
              user_id: adm.id,
              type: "cancel_request",
              booking_id: bookingId,
              title: "Permohonan Batal Tempahan Bilik (<2 Jam)",
              body: `Permohonan batal bilik untuk ${booking.reference_code}: "${reason.trim()}"`,
            });
          }
        }
      }

      // Hantar notifikasi cancel_request kepada IT Admin jika melibatkan alatan IT
      if (hasEquipment) {
        const { data: itAdmins } = await adminSupabase
          .from("profiles")
          .select("id")
          .eq("role", "it_admin");
        if (itAdmins) {
          for (const itAdm of itAdmins) {
            notifs.push({
              user_id: itAdm.id,
              type: "cancel_request",
              booking_id: bookingId,
              title: "Permohonan Batal Peralatan IT (<2 Jam)",
              body: `Permohonan batal alatan IT untuk ${booking.reference_code}: "${reason.trim()}"`,
            });
          }
        }
      }

      if (notifs.length > 0) {
        await adminSupabase.from("notifications").insert(notifs);
      }

      revalidatePath("/bookings");
      revalidatePath(`/bookings/${bookingId}`);

      return { success: true, data: { direct: false } };
    }
  } catch (err: any) {
    return { success: false, error: "Ralat pelayan.", code: "SERVER_ERROR" };
  }
}

/**
 * 5. Kelulusan Sebahagian (approveBookingPart)
 * Aliran Kelulusan Selari (PRD FR4 & API_CONTRACT.md):
 * - Admin untuk bahagian 'room'
 * - IT Admin untuk bahagian 'equipment'
 * - Kira status keseluruhan booking secara automatik
 */
export async function approveBookingPart(input: {
  bookingId: string;
  part: "room" | "equipment";
  decision: "approved" | "rejected";
  note?: string;
}): Promise<ActionResult> {
  try {
    const supabase = createClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
      return { success: false, error: "Sila log masuk.", code: "UNAUTHORIZED" };
    }

    const { data: profile } = await supabase
      .from("profiles")
      .select("role, full_name")
      .eq("id", user.id)
      .single();

    const role = profile?.role;

    // Semakan peranan ketat
    if (input.part === "room" && role !== "admin") {
      return { success: false, error: "Hanya Admin RAC dibenarkan meluluskan bahagian bilik mesyuarat.", code: "FORBIDDEN" };
    }

    if (input.part === "equipment" && role !== "it_admin") {
      return { success: false, error: "Hanya IT Admin RAC dibenarkan meluluskan bahagian peralatan IT.", code: "FORBIDDEN" };
    }

    // Nota penolakan wajib jika tolak
    if (input.decision === "rejected" && (!input.note || input.note.trim().length === 0)) {
      return { success: false, error: "Sebab penolakan adalah wajib diisi.", code: "VALIDATION_ERROR" };
    }

    const adminSupabase = createAdminClient();

    // Kemaskini rekod approval
    const { error: appErr } = await adminSupabase
      .from("approvals")
      .update({
        decision: input.decision,
        decided_by: user.id,
        note: input.note?.trim() || null,
        decided_at: new Date().toISOString(),
      })
      .eq("booking_id", input.bookingId)
      .eq("part", input.part);

    if (appErr) {
      return { success: false, error: appErr.message, code: "DB_ERROR" };
    }

    // =========================================================================
    // KIRA STATUS KESELURUHAN TEMPAHAN
    // =========================================================================
    const { data: allApprovals } = await adminSupabase
      .from("approvals")
      .select("decision, part")
      .eq("booking_id", input.bookingId);

    const { data: booking } = await adminSupabase
      .from("bookings")
      .select("user_id, reference_code, title")
      .eq("id", input.bookingId)
      .single();

    if (allApprovals && allApprovals.length > 0) {
      const anyRejected = allApprovals.some((a) => a.decision === "rejected");
      const allApproved = allApprovals.every((a) => a.decision === "approved");
      const someApproved = allApprovals.some((a) => a.decision === "approved");

      let newStatus: string = "pending";

      if (anyRejected) {
        newStatus = "rejected";
      } else if (allApproved) {
        newStatus = "approved";
      } else if (someApproved) {
        newStatus = "partially_approved";
      }

      await adminSupabase
        .from("bookings")
        .update({
          status: newStatus,
          updated_at: new Date().toISOString(),
        })
        .eq("id", input.bookingId);

      // Hantar notifikasi kepada pemohon
      if (booking) {
        let notifTitle = "Status Tempahan Dikemaskini";
        let notifBody = "";

        if (input.decision === "approved") {
          notifTitle = `Bahagian ${input.part === "room" ? "Bilik" : "Peralatan"} Diluluskan`;
          notifBody = `Bahagian ${input.part === "room" ? "Bilik" : "Peralatan"} bagi tempahan ${booking.reference_code} telah diluluskan.`;
        } else {
          notifTitle = `Bahagian ${input.part === "room" ? "Bilik" : "Peralatan"} Ditolak`;
          notifBody = `Bahagian ${input.part === "room" ? "Bilik" : "Peralatan"} bagi tempahan ${booking.reference_code} telah ditolak. Sebab: ${input.note}`;
        }

        await adminSupabase.from("notifications").insert({
          user_id: booking.user_id,
          type: input.decision === "approved" ? "booking_approved" : "booking_rejected",
          booking_id: input.bookingId,
          title: notifTitle,
          body: notifBody,
        });
      }
    }

    revalidatePath("/admin/approvals");
    revalidatePath("/bookings");
    revalidatePath(`/bookings/${input.bookingId}`);
    revalidatePath("/calendar");

    return { success: true };
  } catch (err: any) {
    return { success: false, error: "Ralat pelayan.", code: "SERVER_ERROR" };
  }
}

/**
 * 6. Sahkan Pemulangan Peralatan (confirmReturn)
 * Peraturan PRD FR6:
 * - Hanya IT Admin boleh sahkan pemulangan
 */
export async function confirmReturn(bookingItemId: string): Promise<ActionResult> {
  try {
    const supabase = createClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
      return { success: false, error: "Sila log masuk.", code: "UNAUTHORIZED" };
    }

    const { data: profile } = await supabase
      .from("profiles")
      .select("role")
      .eq("id", user.id)
      .single();

    if (profile?.role !== "it_admin") {
      return { success: false, error: "Hanya IT Admin RAC dibenarkan mengesahkan pemulangan peralatan.", code: "FORBIDDEN" };
    }

    const adminSupabase = createAdminClient();
    const { data: item, error: itemErr } = await adminSupabase
      .from("booking_items")
      .update({
        returned_at: new Date().toISOString(),
        return_confirmed_by: user.id,
      })
      .eq("id", bookingItemId)
      .select("booking_id, resource_id")
      .single();

    if (itemErr || !item) {
      return { success: false, error: itemErr?.message || "Gagal mengemaskini pemulangan", code: "DB_ERROR" };
    }

    // Semak sama ada semua alatan untuk tempahan ini telah dipulangkan
    const { data: pendingItems } = await adminSupabase
      .from("booking_items")
      .select("id")
      .eq("booking_id", item.booking_id)
      .is("returned_at", null);

    if (!pendingItems || pendingItems.length === 0) {
      // Jika semua sudah dipulangkan, tanda booking sebagai 'completed'
      await adminSupabase
        .from("bookings")
        .update({ status: "completed", updated_at: new Date().toISOString() })
        .eq("id", item.booking_id);
    }

    // Proses waiting list untuk peralatan yang telah dipulangkan (PRD FR6 / API_CONTRACT.md)
    if (item.resource_id) {
      await processNextInWaitingList(item.resource_id);
    }

    revalidatePath("/bookings");
    revalidatePath(`/bookings/${item.booking_id}`);

    return { success: true };
  } catch (err: any) {
    return { success: false, error: "Ralat pelayan.", code: "SERVER_ERROR" };
  }
}

/**
 * 7. Sahkan Pembatalan oleh Admin (confirmCancelRequest)
 */
export async function confirmCancelRequest(bookingId: string): Promise<ActionResult> {
  try {
    const supabase = createClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) return { success: false, error: "Tidak dibenarkan.", code: "UNAUTHORIZED" };

    const { data: profile } = await supabase.from("profiles").select("role").eq("id", user.id).single();
    if (profile?.role !== "admin" && profile?.role !== "it_admin") {
      return { success: false, error: "Hanya pentadbir boleh mengesahkan permohonan pembatalan.", code: "FORBIDDEN" };
    }

    const adminSupabase = createAdminClient();
    const { data: booking } = await adminSupabase.from("bookings").select("reference_code, user_id").eq("id", bookingId).single();

    await adminSupabase
      .from("bookings")
      .update({
        status: "cancelled",
        cancel_reason: "Permohonan pembatalan disahkan oleh Pentadbir",
        updated_at: new Date().toISOString(),
      })
      .eq("id", bookingId);

    if (booking) {
      await adminSupabase.from("notifications").insert({
        user_id: booking.user_id,
        type: "booking_cancelled",
        booking_id: bookingId,
        title: "Permohonan Batal Diluluskan",
        body: `Permohonan pembatalan untuk ${booking.reference_code} telah diluluskan.`,
      });
    }

    // Dapatkan item sumber tempahan dan proses waiting list (PRD FR5.4)
    const { data: bItems } = await adminSupabase
      .from("booking_items")
      .select("resource_id")
      .eq("booking_id", bookingId);

    if (bItems && bItems.length > 0) {
      for (const item of bItems) {
        if (item.resource_id) {
          await processNextInWaitingList(item.resource_id);
        }
      }
    }

    revalidatePath("/bookings");
    revalidatePath(`/bookings/${bookingId}`);
    revalidatePath("/admin/approvals");

    return { success: true };
  } catch (err: any) {
    return { success: false, error: "Ralat pelayan.", code: "SERVER_ERROR" };
  }
}

/**
 * 8. Dapatkan Senarai Menunggu Kelulusan untuk Halaman Pentadbir (getPendingApprovals)
 */
export async function getPendingApprovals() {
  const supabase = createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) return [];

  const { data: profile } = await supabase.from("profiles").select("role").eq("id", user.id).single();
  const role = profile?.role;

  if (role !== "admin" && role !== "it_admin") return [];

  const adminSupabase = createAdminClient();
  let query = adminSupabase
    .from("approvals")
    .select(`
      id,
      part,
      decision,
      note,
      created_at,
      bookings (
        id,
        reference_code,
        title,
        purpose,
        start_at,
        end_at,
        status,
        profiles (
          full_name,
          email,
          department
        ),
        booking_items (
          id,
          quantity,
          resources (
            id,
            name,
            type,
            capacity
          )
        )
      )
    `)
    .eq("decision", "pending")
    .order("created_at", { ascending: false });

  if (role === "admin") {
    query = query.eq("part", "room");
  } else if (role === "it_admin") {
    query = query.eq("part", "equipment");
  }

  const { data, error } = await query;
  if (error) {
    console.error("Ralat getPendingApprovals:", error);
    return [];
  }

  return data || [];
}
