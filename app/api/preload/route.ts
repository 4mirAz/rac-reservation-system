import { NextResponse } from "next/server";
import { getFastSessionUser } from "@/lib/supabase/server";
import { listResources } from "@/actions/resources";
import { listNotifications } from "@/actions/notifications";
import { getMyBookings, getPendingApprovals } from "@/actions/bookings";
import { getMyWaitingList } from "@/actions/waiting-list";
import { getUsersList } from "@/actions/auth";
import { getReport } from "@/actions/reports";
import { createAdminClient } from "@/lib/supabase/admin";

export const dynamic = "force-dynamic";

/**
 * Endpoint GET selari untuk memanaskan cache semua tab dashboard di latar belakang
 * tanpa sekatan giliran Server Action Next.js 14.
 */
export async function GET() {
  try {
    const user = await getFastSessionUser();
    if (!user) {
      return NextResponse.json({ ok: false }, { status: 401 });
    }

    const adminSupabase = createAdminClient();
    const { data: profile } = await adminSupabase
      .from("profiles")
      .select("role")
      .eq("id", user.id)
      .single();

    const role = profile?.role || "staff";

    if (role === "staff") {
      const [resources, notifications, bookings, waitingList] = await Promise.all([
        listResources(),
        listNotifications(),
        getMyBookings({ status: "all" }),
        getMyWaitingList(),
      ]);
      return NextResponse.json({
        ok: true,
        role,
        resources,
        notifications,
        bookings,
        waitingList,
      });
    }

    const [resources, notifications, approvals, users, reports] = await Promise.all([
      listResources(),
      listNotifications(),
      getPendingApprovals(),
      role === "admin" ? getUsersList() : Promise.resolve([]),
      getReport(),
    ]);

    return NextResponse.json({
      ok: true,
      role,
      resources,
      notifications,
      approvals,
      users,
      reports,
    });
  } catch {
    return NextResponse.json({ ok: false }, { status: 500 });
  }
}
