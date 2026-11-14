"use server";

/**
 * RAC Shared Resource Reservation System
 * Server Actions: Pengurusan Sumber (Resources) & Kalendar
 * Mengikut spesifikasi API_CONTRACT.md & PRD FR2 & FR10
 */

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { z } from "zod";

export interface ActionResult<T = any> {
  success: boolean;
  data?: T;
  error?: string;
  code?: string;
}

const resourceSchema = z.object({
  name: z.string().min(2, "Nama sumber diperlukan"),
  type: z.enum(["meeting_room", "equipment"]),
  capacity: z.number().int().positive().nullable().optional(),
  location: z.string().optional().nullable(),
  facilities: z.string().optional().nullable(),
  total_quantity: z.number().int().positive().default(1),
  status: z.enum(["active", "maintenance", "damaged", "inactive"]).default("active"),
});

export type ResourceInput = z.infer<typeof resourceSchema>;

/**
 * 1. Senarai Sumber (listResources)
 * Boleh diakses oleh semua pengguna yang telah log masuk
 */
export async function listResources(filter?: {
  type?: "meeting_room" | "equipment";
  search?: string;
  minCapacity?: number;
}) {
  const supabase = createClient();

  let query = supabase
    .from("resources")
    .select("*")
    .order("type", { ascending: true })
    .order("name", { ascending: true });

  if (filter?.type) {
    query = query.eq("type", filter.type);
  }

  if (filter?.search) {
    query = query.ilike("name", `%${filter.search}%`);
  }

  if (filter?.minCapacity && filter.minCapacity > 0) {
    query = query.gte("capacity", filter.minCapacity);
  }

  const { data: resources, error } = await query;

  if (error) {
    console.error("Ralat listResources:", error);
    return [];
  }

  return resources || [];
}

/**
 * 2. Cipta Sumber Baharu (createResource)
 * Peraturan: Admin untuk bilik, IT Admin untuk equipment
 */
export async function createResource(input: ResourceInput): Promise<ActionResult> {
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

    const role = profile?.role;

    if (input.type === "meeting_room" && role !== "admin") {
      return { success: false, error: "Hanya Admin RAC boleh menambah bilik mesyuarat.", code: "FORBIDDEN" };
    }

    if (input.type === "equipment" && role !== "it_admin") {
      return { success: false, error: "Hanya IT Admin RAC boleh menambah peralatan IT.", code: "FORBIDDEN" };
    }

    const validated = resourceSchema.safeParse(input);
    if (!validated.success) {
      return {
        success: false,
        error: validated.error.errors[0]?.message || "Input tidak sah",
        code: "VALIDATION_ERROR",
      };
    }

    const { error: insertError } = await supabase.from("resources").insert({
      name: validated.data.name.trim(),
      type: validated.data.type,
      capacity: validated.data.type === "meeting_room" ? validated.data.capacity || 1 : null,
      location: validated.data.location?.trim() || null,
      facilities: validated.data.facilities?.trim() || null,
      total_quantity: validated.data.type === "equipment" ? validated.data.total_quantity || 1 : 1,
      status: validated.data.status,
      created_by: user.id,
    });

    if (insertError) {
      return { success: false, error: insertError.message, code: "DB_ERROR" };
    }

    revalidatePath("/resources");
    revalidatePath("/admin/resources");
    revalidatePath("/calendar");

    return { success: true };
  } catch (err: any) {
    return { success: false, error: "Ralat pelayan.", code: "SERVER_ERROR" };
  }
}

/**
 * 3. Kemaskini Sumber (updateResource)
 */
export async function updateResource(id: string, input: Partial<ResourceInput>): Promise<ActionResult> {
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

    const role = profile?.role;

    // Semak jenis sumber sedia ada
    const { data: current } = await supabase
      .from("resources")
      .select("type")
      .eq("id", id)
      .single();

    if (!current) {
      return { success: false, error: "Sumber tidak dijumpai.", code: "NOT_FOUND" };
    }

    if (current.type === "meeting_room" && role !== "admin") {
      return { success: false, error: "Hanya Admin RAC boleh mengemaskini bilik mesyuarat.", code: "FORBIDDEN" };
    }

    if (current.type === "equipment" && role !== "it_admin") {
      return { success: false, error: "Hanya IT Admin RAC boleh mengemaskini peralatan IT.", code: "FORBIDDEN" };
    }

    const payload: any = {
      updated_at: new Date().toISOString(),
    };

    if (input.name) payload.name = input.name.trim();
    if (input.location !== undefined) payload.location = input.location?.trim() || null;
    if (input.facilities !== undefined) payload.facilities = input.facilities?.trim() || null;
    if (input.capacity !== undefined) payload.capacity = input.capacity;
    if (input.total_quantity !== undefined) payload.total_quantity = input.total_quantity;
    if (input.status) payload.status = input.status;

    const { error: updateError } = await supabase
      .from("resources")
      .update(payload)
      .eq("id", id);

    if (updateError) {
      return { success: false, error: updateError.message, code: "DB_ERROR" };
    }

    revalidatePath("/resources");
    revalidatePath("/admin/resources");
    revalidatePath("/calendar");

    return { success: true };
  } catch (err: any) {
    return { success: false, error: "Ralat pelayan.", code: "SERVER_ERROR" };
  }
}

/**
 * 4. Padam / Nyahaktifkan Sumber (deleteResource)
 */
export async function deleteResource(id: string): Promise<ActionResult> {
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

    const role = profile?.role;
    if (role !== "admin" && role !== "it_admin") {
      return { success: false, error: "Tiada kebenaran untuk memadam sumber.", code: "FORBIDDEN" };
    }

    // Tukar status kepada inactive sebagai langkah keselamatan data
    const { error } = await supabase
      .from("resources")
      .update({ status: "inactive", updated_at: new Date().toISOString() })
      .eq("id", id);

    if (error) {
      return { success: false, error: error.message, code: "DB_ERROR" };
    }

    revalidatePath("/resources");
    revalidatePath("/admin/resources");
    revalidatePath("/calendar");

    return { success: true };
  } catch (err: any) {
    return { success: false, error: "Ralat pelayan.", code: "SERVER_ERROR" };
  }
}

/**
 * 5. Kalendar Mingguan (getCalendarWeek)
 * Peraturan PRD Seksyen 4 & FR2.3:
 * - Staff TIDAK nampak detail tempahan orang lain. Staff hanya nampak status isBusy: true.
 * - Admin nampak detail penuh bagi bilik mesyuarat.
 * - IT Admin nampak detail penuh bagi peralatan IT.
 */
export async function getCalendarWeek(startDate: string, endDate: string, resourceId?: string) {
  const supabase = createClient();
  const { data: { user } } = await supabase.auth.getUser();

  let userRole = "staff";
  let currentUserId = user?.id || null;

  if (user) {
    const { data: profile } = await supabase
      .from("profiles")
      .select("role")
      .eq("id", user.id)
      .single();
    if (profile?.role) userRole = profile.role;
  }

  // Dapatkan tempahan dalam julat tarikh minggu tersebut
  const adminSupabase = createAdminClient();
  let query = adminSupabase
    .from("booking_items")
    .select(`
      id,
      quantity,
      resource_id,
      resources!inner (
        id,
        name,
        type
      ),
      bookings!inner (
        id,
        reference_code,
        title,
        user_id,
        start_at,
        end_at,
        status,
        profiles (
          full_name,
          department
        )
      )
    `)
    .in("bookings.status", ["pending", "partially_approved", "approved"])
    .gte("bookings.end_at", startDate)
    .lte("bookings.start_at", endDate);

  if (resourceId && resourceId !== "all") {
    query = query.eq("resource_id", resourceId);
  }

  const { data: items, error } = await query;

  if (error) {
    console.error("Ralat getCalendarWeek:", error);
    return [];
  }

  // Petakan slot masa mengikut privasi peranan pengguna
  return (items || []).map((item: any) => {
    const isOwner = item.bookings.user_id === currentUserId;
    const canSeeDetail =
      isOwner ||
      (userRole === "admin" && item.resources.type === "meeting_room") ||
      (userRole === "it_admin" && item.resources.type === "equipment");

    return {
      itemId: item.id,
      bookingId: item.bookings.id,
      resourceId: item.resource_id,
      resourceName: item.resources.name,
      resourceType: item.resources.type,
      startAt: item.bookings.start_at,
      endAt: item.bookings.end_at,
      status: item.bookings.status,
      isOwner,
      isBusy: true,
      // Privasi terjamin: Disembunyikan untuk staf biasa jika bukan miliknya
      title: canSeeDetail ? item.bookings.title : "Sibuk",
      bookerName: canSeeDetail ? item.bookings.profiles?.full_name : null,
      department: canSeeDetail ? item.bookings.profiles?.department : null,
      referenceCode: canSeeDetail ? item.bookings.reference_code : null,
    };
  });
}
