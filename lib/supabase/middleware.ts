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
    data: { session },
  } = await supabase.auth.getSession();

  const isAuthRoute = path.startsWith("/login") || path.startsWith("/register");

  // Jika tiada session langsung dalam cookie -> tiada panggilan rangkaian diperlukan (0ms)
  if (!session?.user) {
    if (!isAuthRoute) {
      const url = request.nextUrl.clone();
      url.pathname = "/login";
      const redirectRes = NextResponse.redirect(url);
      redirectRes.cookies.delete("rac_auth_cache");
      return redirectRes;
    }
    return supabaseResponse;
  }

  let role = "staff";
  let status = "pending";
  let cacheValid = false;

  const rawCache = request.cookies.get("rac_auth_cache")?.value;
  if (rawCache) {
    const parts = rawCache.split(":");
    if (parts.length === 4) {
      const [cachedUserId, cachedRole, cachedStatus, cachedExp] = parts;
      if (
        cachedUserId === session.user.id &&
        Date.now() < Number(cachedExp) &&
        cachedStatus === "active"
      ) {
        role = cachedRole;
        status = cachedStatus;
        cacheValid = true;
      }
    }
  }

  if (!cacheValid) {
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      if (!isAuthRoute) {
        const url = request.nextUrl.clone();
        url.pathname = "/login";
        const redirectRes = NextResponse.redirect(url);
        redirectRes.cookies.delete("rac_auth_cache");
        return redirectRes;
      }
      return supabaseResponse;
    }

    const { data: profile } = await supabase
      .from("profiles")
      .select("role, status")
      .eq("id", user.id)
      .single();

    status = profile?.status || "pending";
    role = profile?.role || "staff";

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
        redirectRes.cookies.delete("rac_auth_cache");
        return redirectRes;
      }

      supabaseResponse.cookies.delete("rac_auth_cache");
      return supabaseResponse;
    }

    // Cache sesi sah selama 120 saat untuk mengelak ulangan rangkaian pada setiap tukar halaman
    const expiresAt = Date.now() + 120_000;
    supabaseResponse.cookies.set(
      "rac_auth_cache",
      `${user.id}:${role}:${status}:${expiresAt}`,
      {
        httpOnly: true,
        sameSite: "lax",
        path: "/",
        maxAge: 120,
      }
    );
  }

  // Jika akaun aktif dan cuba buka /login atau /register -> arahkan ikut peranan
  if (isAuthRoute) {
    const url = request.nextUrl.clone();
    url.pathname = role === "admin" || role === "it_admin" ? "/admin/approvals" : "/calendar";
    const redirectRes = NextResponse.redirect(url);
    supabaseResponse.cookies.getAll().forEach((cookie) => {
      redirectRes.cookies.set(cookie.name, cookie.value, cookie);
    });
    return redirectRes;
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

  return supabaseResponse;
}
