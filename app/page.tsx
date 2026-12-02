import { redirect } from "next/navigation";
import { createClient, getFastSessionUser } from "@/lib/supabase/server";

export default async function HomePage() {
  const user = await getFastSessionUser();

  if (!user) {
    redirect("/login");
  } else {
    const supabase = createClient();
    const { data: profile } = await supabase
      .from("profiles")
      .select("role, status")
      .eq("id", user.id)
      .single();

    if (!profile || profile.status !== "active") {
      const errCode = profile?.status === "suspended" ? "account_suspended" : "account_pending";
      redirect(`/login?error=${errCode}`);
    }

    // Staf biasa ke Kalendar, Admin & IT Admin ke Kelulusan Tempahan
    if (profile.role === "admin" || profile.role === "it_admin") {
      redirect("/admin/approvals");
    } else {
      redirect("/calendar");
    }
  }
}
