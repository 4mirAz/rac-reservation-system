/**
 * Supabase Admin Client (Service Role)
 * HANYA DIGUNAKAN DI SERVER ACTIONS YANG MEMPUNYAI SEMAKAN ROLE ADMIN SAHAJA!
 * JANGAN PERNAH DEDAHKAN DI CLIENT COMPONENT.
 */
import { createClient as createSupabaseClient } from "@supabase/supabase-js";

export function createAdminClient() {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!supabaseUrl || !serviceRoleKey) {
    throw new Error("SUPABASE_SERVICE_ROLE_KEY atau NEXT_PUBLIC_SUPABASE_URL tidak ditetapkan.");
  }

  return createSupabaseClient(supabaseUrl, serviceRoleKey, {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
  });
}
