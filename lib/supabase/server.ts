/**
 * Supabase Server Client
 * Digunakan oleh Server Components, Server Actions dan Route Handlers
 */
import { createServerClient, type CookieOptions } from "@supabase/ssr";
import { cookies } from "next/headers";

interface CookieToSet {
  name: string;
  value: string;
  options?: CookieOptions;
}

export function createClient() {
  const cookieStore = cookies();

  return createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return cookieStore.getAll();
        },
        setAll(cookiesToSet: CookieToSet[]) {
          try {
            cookiesToSet.forEach(({ name, value, options }) =>
              cookieStore.set(name, value, options)
            );
          } catch {
            // Dipanggil dari Server Component - abaikan ralat set cookie jika dipanggil dari RSC baca sahaja
          }
        },
      },
    }
  );
}

/**
 * Pembacaan sesi tempatan pantas (<1ms) daripada cookie untuk pertanyaan bacaan (read-only).
 * Mutasi tulis tetap menggunakan auth.getUser() untuk pengesahan ketat dengan pelayan Auth.
 */
export async function getFastSessionUser() {
  const supabase = createClient();
  const {
    data: { session },
  } = await supabase.auth.getSession();

  return session?.user ?? null;
}
