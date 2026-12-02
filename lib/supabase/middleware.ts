/**
 * Middleware Helper untuk Supabase Auth & Role-Based Access Control (RBAC)
 * Menyemak session, melindungi laluan /admin dan /reports, serta mengurus redirect
 */
import { createServerClient, type CookieOptions } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

interface CookieToSet {
  name: string;
  value: string;
  options?: CookieOptions;
}

export async function updateSession(request: NextRequest) {
  let supabaseResponse = NextResponse.next({
    request,
  });

  const path = request.nextUrl.pathname;

  // 1. Lepaskan serta-merta sebarang fail statik, aset Next.js, font, atau imej
  if (
    path.startsWith("/_next") ||
    path.startsWith("/api") ||
    path.includes(".") ||
    path === "/rac-logo.svg" ||
    path === "/favicon.ico"
  ) {
    return supabaseResponse;
  }

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet: CookieToSet[]) {
          cookiesToSet.forEach(({ name, value }) =>
            request.cookies.set(name, value)
          );
          supabaseResponse = NextResponse.next({
            request,
          });
          cookiesToSet.forEach(({ name, value, options }) =>
            supabaseResponse.cookies.set(name, value, options)
          );
        },
      },
    }
  );

  const {
    data: { user },
  } = await supabase.auth.getUser();

  const isAuthRoute = path.startsWith("/login") || path.startsWith("/register");

  // Jika belum login dan cuba akses dashboard/laluan terlindung
  if (!user && !isAuthRoute) {
    const url = request.nextUrl.clone();
    url.pathname = "/login";
    return NextResponse.redirect(url);
  }

  // Jika sudah login, semak status pengaktifan akaun pada setiap laluan
  if (user) {
    const { data: profile } = await supabase
      .from("profiles")
      .select("role, status")
      .eq("id", user.id)
      .single();

    const status = profile?.status || "pending";
    const role = profile?.role || "staff";

    // Sekat mana-mana akaun yang belum diluluskan ('pending') atau digantung ('suspended')
    if (status !== "active") {
      await supabase.auth.signOut();

      if (!isAuthRoute) {
        const url = request.nextUrl.clone();
        url.pathname = "/login";
        url.searchParams.set(
          "error",
          status === "suspended" ? "account_suspended" : "account_pending"
        );
        const redirectRes = NextResponse.redirect(url);
        supabaseResponse.cookies.getAll().forEach((cookie) => {
          redirectRes.cookies.set(cookie.name, cookie.value, cookie);
        });
        return redirectRes;
      }

      return supabaseResponse;
    }

    // Jika akaun aktif dan cuba buka /login atau /register -> arahkan ikut peranan
    if (isAuthRoute) {
      const url = request.nextUrl.clone();
      url.pathname = role === "admin" || role === "it_admin" ? "/admin/approvals" : "/calendar";
      return NextResponse.redirect(url);
    }

    // Semakan RBAC: laluan /admin dan /reports hanya untuk Admin / IT Admin
    if (path.startsWith("/admin") || path.startsWith("/reports")) {
      // Staff dilarang akses /admin atau /reports sama sekali
      if (role === "staff") {
        const url = request.nextUrl.clone();
        url.pathname = "/calendar";
        url.searchParams.set("error", "unauthorized_role");
        return NextResponse.redirect(url);
      }

      // Untuk /admin/users: hanya Admin sahaja
      if (path.startsWith("/admin/users") && role !== "admin") {
        const url = request.nextUrl.clone();
        url.pathname = "/calendar";
        url.searchParams.set("error", "admin_only");
        return NextResponse.redirect(url);
      }
    }
  }

  return supabaseResponse;
}
