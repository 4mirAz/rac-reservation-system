import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

export default async function HomePage() {
  const supabase = createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  } else {
    const { data: profile } = await supabase
      .from("profiles")
      .select("role")
      .eq("id", user.id)
      .single();

    // Staf biasa ke Kalendar, Admin & IT Admin ke Kelulusan Tempahan
    if (profile?.role === "admin" || profile?.role === "it_admin") {
      redirect("/admin/approvals");
    } else {
      redirect("/calendar");
    }
  }
}
