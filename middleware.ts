/**
 * Next.js Edge Middleware
 * Memproses semakan session & kawalan akses (RBAC) pada setiap permintaan
 */
import { type NextRequest } from "next/server";
import { updateSession } from "@/lib/supabase/middleware";

export async function middleware(request: NextRequest) {
  return await updateSession(request);
}

export const config = {
  matcher: [
    /*
     * Padankan semua laluan kecuali fail statik, _next, imej dsb.
     */
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)",
  ],
};
