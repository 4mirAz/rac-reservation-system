"use server";

/**
 * RAC Shared Resource Reservation System
 * Server Actions: Senarai Menunggu (FIFO Waiting List)
 * Mengikut spesifikasi PRD FR7 & API_CONTRACT.md
 */

import { revalidatePath } from "next/cache";
import { createClient, getFastSessionUser } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";

export interface ActionResult<T = any> {
  success: boolean;
  data?: T;
  error?: string;
  code?: string;
}

/**
 * 1. Sertai Senarai Menunggu (joinWaitingList)
 * FIFO - Siapa masuk dulu, dia dulu (created_at berturutan)
 */
export async function joinWaitingList(input: {
  resourceId: string;
  desiredStart: string;
  desiredEnd: string;
}): Promise<ActionResult<{ waitingId: string; position: number }>> {
  try {
    const supabase = createClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
      return { success: false, error: "Sila log masuk.", code: "UNAUTHORIZED" };
    }

    const { data: profile } = await supabase
      .from("profiles")
      .select("status, role")
      .eq("id", user.id)
      .single();

    if (profile?.status !== "active") {
      return { success: false, error: "Akaun anda belum diaktifkan oleh Admin.", code: "ACCOUNT_PENDING" };
    }

    // Peraturan Pemisahan Peranan: Hanya Staf RAC sahaja boleh menyertai waiting list
    if (profile?.role !== "staff") {
      return {
        success: false,
        error: "Akaun pentadbir tidak dibenarkan menyertai senarai menunggu.",
        code: "FORBIDDEN",
      };
    }

    // Masukkan ke dalam waiting list
    const { data: entry, error: insertError } = await supabase
      .from("waiting_list")
      .insert({
        user_id: user.id,
        resource_id: input.resourceId,
        desired_start: input.desiredStart,
        desired_end: input.desiredEnd,
        status: "waiting",
      })
      .select("id, created_at")
      .single();

    if (insertError || !entry) {
      return { success: false, error: insertError?.message || "Gagal menyertai senarai", code: "DB_ERROR" };
    }

    // Kira kedudukan dalam barisan FIFO
    const { count } = await supabase
      .from("waiting_list")
      .select("id", { count: "exact", head: true })
      .eq("resource_id", input.resourceId)
      .eq("status", "waiting")
      .lte("created_at", entry.created_at);

    revalidatePath("/waiting-list");

    return {
      success: true,
      data: {
        waitingId: entry.id,
        position: count || 1,
      },
    };
  } catch (err: any) {
    return { success: false, error: "Ralat pelayan.", code: "SERVER_ERROR" };
  }
}

/**
 * 2. Keluar dari Senarai Menunggu (leaveWaitingList)
 */
export async function leaveWaitingList(waitingId: string): Promise<ActionResult> {
  try {
    const supabase = createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return { success: false, error: "Sila log masuk.", code: "UNAUTHORIZED" };

    const { error } = await supabase
      .from("waiting_list")
      .update({ status: "left" })
      .eq("id", waitingId)
      .eq("user_id", user.id);

    if (error) return { success: false, error: error.message, code: "DB_ERROR" };

    revalidatePath("/waiting-list");
    return { success: true };
  } catch (err: any) {
    return { success: false, error: "Ralat pelayan.", code: "SERVER_ERROR" };
  }
}

/**
 * 3. Tuntut Slot Masa dari Waiting List (claimWaitingList)
 * Sahkan dalam tempoh 2 jam selepas notifikasi
 */
export async function claimWaitingList(waitingId: string): Promise<ActionResult<{ resourceId: string; desiredStart: string; desiredEnd: string }>> {
  try {
    const supabase = createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return { success: false, error: "Sila log masuk.", code: "UNAUTHORIZED" };

    const { data: item } = await supabase
      .from("waiting_list")
      .select("*")
      .eq("id", waitingId)
      .eq("user_id", user.id)
      .single();

    if (!item) return { success: false, error: "Rekod tidak dijumpai.", code: "NOT_FOUND" };

    // Semak sama ada tempoh 2 jam telah tamat
    if (item.expires_at && new Date(item.expires_at) < new Date()) {
      await supabase.from("waiting_list").update({ status: "expired" }).eq("id", waitingId);
      // Proses pemohon seterusnya dalam barisan
      await processNextInWaitingList(item.resource_id);
      return { success: false, error: "Tempoh 2 jam tuntutan telah tamat.", code: "WAITING_EXPIRED" };
    }

    // Tandakan sebagai claimed
    await supabase.from("waiting_list").update({ status: "claimed" }).eq("id", waitingId);

    revalidatePath("/waiting-list");
    return {
      success: true,
      data: {
        resourceId: item.resource_id,
        desiredStart: item.desired_start,
        desiredEnd: item.desired_end,
      },
    };
  } catch (err: any) {
    return { success: false, error: "Ralat pelayan.", code: "SERVER_ERROR" };
  }
}

/**
 * 4. Helper Pemprosesan Barisan Seterusnya (processNextInWaitingList)
 */
export async function processNextInWaitingList(resourceId: string) {
  const adminSupabase = createAdminClient();

  const { data: nextInLine } = await adminSupabase
    .from("waiting_list")
    .select("id, user_id, resources(name)")
    .eq("resource_id", resourceId)
    .eq("status", "waiting")
    .order("created_at", { ascending: true })
    .limit(1)
    .maybeSingle();

  if (nextInLine) {
    const expiresAt = new Date(Date.now() + 2 * 60 * 60 * 1000).toISOString();
    await adminSupabase
      .from("waiting_list")
      .update({
        status: "notified",
        notified_at: new Date().toISOString(),
        expires_at: expiresAt,
      })
      .eq("id", nextInLine.id);

    // Hantar notifikasi kepada orang pertama dalam queue
    const resName = (nextInLine.resources as any)?.name || "Sumber";
    await adminSupabase.from("notifications").insert({
      user_id: nextInLine.user_id,
      type: "waiting_list_available",
      title: "Slot Sumber Kini Kosong!",
      body: `Slot bagi ${resName} telah dibuka. Anda mempunyai tempoh 2 jam untuk menuntut dan membuat tempahan.`,
    });
  }
}

/**
 * 5. Senarai Waiting List Saya (getMyWaitingList)
 */
export async function getMyWaitingList() {
  const user = await getFastSessionUser();
  if (!user) return [];

  const adminSupabase = createAdminClient();
  const { data, error } = await adminSupabase
    .from("waiting_list")
    .select("*, resources(*)")
    .eq("user_id", user.id)
    .in("status", ["waiting", "notified", "claimed"])
    .order("created_at", { ascending: false });

  if (error) {
    console.error("Ralat getMyWaitingList:", error);
    return [];
  }

  return data || [];
}
